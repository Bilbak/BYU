"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { computeQuote, describeLine, RUSH, type OrderInput } from "@/lib/catalog";
import { stripeConfigured, stripePost } from "@/lib/stripe";
import { sendToAdmin, sendToUser } from "@/lib/email";

type Result = { ok: false; error: string };

/** Crée la commande : le devis est recalculé ici, côté serveur. */
export async function createOrder(input: OrderInput): Promise<Result> {
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Connectez-vous pour valider la commande." };

  const title = String(input.title ?? "").trim().slice(0, 120);
  const brief = String(input.brief ?? "").trim().slice(0, 5000);
  if (title.length < 3) return { ok: false, error: "Donnez un nom à votre projet (3 caractères min.)." };

  const custom = Boolean(input.custom);
  const rush = !custom && Boolean(input.rush);
  const items = Array.isArray(input.items) ? input.items.slice(0, 8) : [];
  const quote = computeQuote(items, rush);

  if (custom && brief.length < 30) return { ok: false, error: "Décrivez votre projet en quelques phrases (30 caractères min.)." };
  if (!custom && quote.lines.length === 0) return { ok: false, error: "Choisissez au moins une prestation." };

  const admin = createSupabaseAdminClient();
  const { data: project, error } = await admin
    .from("projects")
    .insert({
      client_id: user.id,
      title,
      brief: brief || null,
      detected_kinds: quote.lines.map((l) => l.kind),
      status: custom ? "quoting" : "quoted",
      is_custom: custom,
      rush,
      options: { items, rush, custom },
      eta_days: custom ? null : quote.days,
      total_price: custom ? null : quote.total,
      service_fee: custom ? null : quote.serviceFee,
      currency: "EUR",
    })
    .select("id")
    .single();
  if (error || !project) return { ok: false, error: error?.message ?? "Création impossible." };

  if (quote.lines.length) {
    const factor = rush ? 1 + RUSH.rate : 1;
    const { error: modErr } = await admin.from("modules").insert(
      quote.lines.map((l, i) => ({
        project_id: project.id,
        code: `M${String(i + 1).padStart(2, "0")}`,
        kind: l.kind,
        title: l.title,
        description: describeLine(l),
        price: Math.round(l.price * factor),
        duration_days: rush ? Math.max(1, Math.ceil(l.days * RUSH.speedup)) : l.days,
        order_index: i,
      })),
    );
    if (modErr) {
      await admin.from("projects").delete().eq("id", project.id);
      return { ok: false, error: modErr.message };
    }
  }

  if (custom) {
    sendToUser(user.id, {
      subject: "Demande reçue — votre devis arrive",
      title: `Merci, « ${title} » est entre nos mains.`,
      body: ["Notre équipe étudie votre brief et vous envoie un devis détaillé sous 24 h ouvrées.", "Vous serez prévenu par email dès qu'il est prêt."],
      cta: { label: "Suivre ma demande", path: `/projets/${project.id}` },
    });
    sendToAdmin({
      subject: `[BYU] Nouvelle demande sur mesure : ${title}`,
      title: `Nouvelle demande : ${title}`,
      body: [brief.slice(0, 800)],
      cta: { label: "Chiffrer le projet", path: `/admin/projets/${project.id}` },
    });
  }

  revalidatePath("/compte");
  redirect(`/projets/${project.id}?created=1`);
}

/** Démarre un paiement Stripe Checkout pour un projet chiffré. */
export async function startCheckout(projectId: string): Promise<Result> {
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Session expirée, reconnectez-vous." };

  // Lecture via la session utilisateur : la RLS garantit que le projet lui appartient.
  const { data: p } = await supabase
    .from("projects")
    .select("id, title, status, total_price, currency")
    .eq("id", projectId)
    .eq("client_id", user.id)
    .maybeSingle();
  if (!p) return { ok: false, error: "Projet introuvable." };
  if (p.status !== "quoted" || !p.total_price) return { ok: false, error: "Ce projet n'est pas payable en l'état." };
  if (!stripeConfigured()) return { ok: false, error: "Paiement en ligne pas encore activé (STRIPE_SECRET_KEY manquante)." };

  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3100";
  const session = await stripePost<{ id: string; url: string }>("checkout/sessions", {
    mode: "payment",
    customer_email: user.email,
    client_reference_id: p.id,
    metadata: { project_id: p.id },
    payment_intent_data: { metadata: { project_id: p.id } },
    line_items: {
      0: {
        quantity: 1,
        price_data: {
          currency: (p.currency ?? "EUR").toLowerCase(),
          unit_amount: Math.round(Number(p.total_price) * 100),
          product_data: { name: `BYU — ${p.title}`, description: "Paiement sécurisé en escrow, libéré à la validation de chaque module." },
        },
      },
    },
    success_url: `${site}/projets/${p.id}?paid=1`,
    cancel_url: `${site}/projets/${p.id}?cancelled=1`,
  }).catch((e: Error) => e);
  if (session instanceof Error) return { ok: false, error: session.message };

  await createSupabaseAdminClient().from("projects").update({ stripe_session_id: session.id }).eq("id", p.id);
  redirect(session.url);
}

/** Annule un projet non payé. */
export async function cancelProject(projectId: string): Promise<Result | { ok: true }> {
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Session expirée." };
  const { data: p } = await supabase.from("projects").select("id, status")
    .eq("id", projectId).eq("client_id", user.id).maybeSingle();
  if (!p) return { ok: false, error: "Projet introuvable." };
  if (!["draft", "quoting", "quoted"].includes(p.status)) return { ok: false, error: "Un projet payé ne peut pas être annulé ici — contactez le support." };
  const { error } = await createSupabaseAdminClient().from("projects")
    .update({ status: "cancelled", cancelled_at: new Date().toISOString() }).eq("id", p.id);
  if (error) return { ok: false, error: error.message };
  revalidatePath(`/projets/${p.id}`);
  revalidatePath("/compte");
  return { ok: true };
}
