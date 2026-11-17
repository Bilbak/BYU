import { NextResponse } from "next/server";
import { verifyStripeSignature } from "@/lib/stripe";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { sendToUser } from "@/lib/email";

export const runtime = "nodejs";

type CheckoutSession = {
  id: string;
  payment_status: string;
  payment_intent: string | null;
  amount_total: number | null;
  metadata?: { project_id?: string };
};

export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) return NextResponse.json({ error: "webhook not configured" }, { status: 500 });

  const payload = await req.text();
  if (!verifyStripeSignature(payload, req.headers.get("stripe-signature"), secret)) {
    return NextResponse.json({ error: "bad signature" }, { status: 400 });
  }

  const event = JSON.parse(payload) as { type: string; data: { object: CheckoutSession } };
  if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
    const s = event.data.object;
    const projectId = s.metadata?.project_id;
    if (projectId && s.payment_status === "paid") {
      const db = createSupabaseAdminClient();
      const { data: before } = await db.from("projects").select("status, title, client_id").eq("id", projectId).maybeSingle();
      const { error } = await db.rpc("mark_project_paid", {
        p_project_id: projectId,
        p_session: s.id,
        p_intent: s.payment_intent,
        p_amount: (s.amount_total ?? 0) / 100,
      });
      // 500 → Stripe réessaiera automatiquement.
      if (error) return NextResponse.json({ error: error.message }, { status: 500 });

      // Emails uniquement au premier traitement (Stripe peut rejouer l'événement).
      if (before && before.status === "quoted") {
        sendToUser(before.client_id, {
          subject: `Paiement confirmé — ${before.title}`,
          title: "C'est parti !",
          body: [
            `Votre paiement de ${((s.amount_total ?? 0) / 100).toFixed(2).replace(".", ",")} € est sécurisé en escrow.`,
            "Nos développeurs vérifiés reçoivent maintenant vos modules. Vous serez prévenu à chaque étape.",
          ],
          cta: { label: "Suivre mon projet", path: `/projets/${projectId}` },
        });
        const { data: missions } = await db.from("missions")
          .select("dev_id, module:modules!missions_module_id_fkey!inner(title, price, project_id)")
          .eq("module.project_id", projectId).eq("status", "pending");
        const byDev = new Map<string, { title: string; price: number | null }[]>();
        for (const m of (missions ?? []) as unknown as { dev_id: string; module: { title: string; price: number | null } }[]) {
          byDev.set(m.dev_id, [...(byDev.get(m.dev_id) ?? []), m.module]);
        }
        for (const [devId, mods] of byDev) {
          sendToUser(devId, {
            subject: `Nouvelle mission BYU : ${mods[0].title}${mods.length > 1 ? ` (+${mods.length - 1})` : ""}`,
            title: "Une mission vous attend.",
            body: [
              ...mods.map((m) => `• ${m.title}${m.price != null ? ` — ${m.price} €` : ""}`),
              "Premier arrivé, premier servi : acceptez vite si elle vous intéresse.",
            ],
            cta: { label: "Voir la mission", path: "/dev" },
          });
        }
      }
    }
  }
  return NextResponse.json({ received: true });
}
