"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { stripeConfigured, stripePost } from "@/lib/stripe";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { ModuleKind } from "@/types/db";
import { sendToAdmin, sendToUser } from "@/lib/email";

type Result = { ok: true } | { ok: false; error: string };
const KINDS: ModuleKind[] = ["site", "app", "landing", "shop", "dash", "ai", "brand", "api"];

async function currentDev() {
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (profile?.role !== "dev" && profile?.role !== "admin") return null;
  return { user, supabase };
}

export type DevProfileInput = {
  bio: string;
  kinds: ModuleKind[];
  stack: string[];
  hourly_rate: number | null;
  accepts_missions: boolean;
  portfolio: string;
};

export async function saveDevProfile(input: DevProfileInput): Promise<Result> {
  const ctx = await currentDev();
  if (!ctx) return { ok: false, error: "Réservé aux développeurs." };

  const kinds = [...new Set((input.kinds ?? []).filter((k) => KINDS.includes(k)))];
  if (!kinds.length) return { ok: false, error: "Choisissez au moins une spécialité." };
  const stack = [...new Set((input.stack ?? []).map((s) => String(s).trim().slice(0, 30)).filter(Boolean))].slice(0, 25);
  const rate = input.hourly_rate == null || Number.isNaN(Number(input.hourly_rate)) ? null : Math.round(Number(input.hourly_rate));
  if (rate != null && (rate < 10 || rate > 1000)) return { ok: false, error: "Taux horaire entre 10 et 1000 €." };
  const portfolio = String(input.portfolio ?? "").trim().slice(0, 300);
  if (portfolio && !/^https?:\/\//i.test(portfolio)) return { ok: false, error: "Le lien portfolio doit commencer par http(s)://" };
  const bio = String(input.bio ?? "").trim().slice(0, 1500);

  // upsert via service role : la ligne peut manquer si le compte a changé de rôle.
  const { error } = await createSupabaseAdminClient().from("dev_profiles").upsert({
    profile_id: ctx.user.id,
    bio: bio || null,
    portfolio_url: portfolio || null,
    kinds,
    stack,
    hourly_rate: rate,
    accepts_missions: Boolean(input.accepts_missions),
  }, { onConflict: "profile_id" });
  if (error) return { ok: false, error: error.message };

  revalidatePath("/dev");
  revalidatePath("/dev/profil");
  return { ok: true };
}

export async function respondToMission(missionId: string, accept: boolean): Promise<Result> {
  const ctx = await currentDev();
  if (!ctx) return { ok: false, error: "Réservé aux développeurs." };
  // RPC security definer : vérifie que la mission est bien à ce dev et que le module est libre.
  const { error } = await ctx.supabase.rpc("respond_mission", { p_mission_id: missionId, p_accept: accept });
  if (error) return { ok: false, error: error.message.includes("déjà attribué") ? "Trop tard : un autre dev a pris ce module." : error.message };
  if (accept) {
    const { data: mi } = await createSupabaseAdminClient().from("missions")
      .select("module:modules!missions_module_id_fkey(code, title, project:projects!modules_project_id_fkey(id, title, client_id))")
      .eq("id", missionId).maybeSingle();
    const mod = mi?.module as unknown as { code: string; title: string; project: { id: string; title: string; client_id: string } } | null;
    if (mod) sendToUser(mod.project.client_id, {
      subject: `Un développeur a pris en charge « ${mod.title} »`,
      title: "Votre projet avance.",
      body: [`Le module ${mod.code} · ${mod.title} du projet « ${mod.project.title} » vient d'être attribué à un développeur vérifié.`],
      cta: { label: "Suivre le projet", path: `/projets/${mod.project.id}` },
    });
  }
  revalidatePath("/dev");
  return { ok: true };
}

async function ownedModule(moduleId: string, devId: string) {
  const db = createSupabaseAdminClient();
  const { data } = await db.from("modules").select("id, project_id, status, assigned_dev_id, code, title").eq("id", moduleId).maybeSingle();
  if (!data || data.assigned_dev_id !== devId) return { db, mod: null };
  return { db, mod: data };
}

export async function startModule(moduleId: string): Promise<Result> {
  const ctx = await currentDev();
  if (!ctx) return { ok: false, error: "Réservé aux développeurs." };
  const { db, mod } = await ownedModule(moduleId, ctx.user.id);
  if (!mod) return { ok: false, error: "Module introuvable." };
  if (mod.status !== "assigned") return { ok: false, error: "Ce module est déjà démarré." };
  const { error } = await db.from("modules").update({ status: "in_progress" }).eq("id", moduleId).eq("status", "assigned");
  if (error) return { ok: false, error: error.message };
  revalidatePath(`/dev/modules/${moduleId}`);
  revalidatePath(`/projets/${mod.project_id}`);
  revalidatePath("/dev");
  return { ok: true };
}

export async function deliverModule(moduleId: string, url: string, note: string): Promise<Result> {
  const ctx = await currentDev();
  if (!ctx) return { ok: false, error: "Réservé aux développeurs." };
  const deliveryUrl = String(url ?? "").trim().slice(0, 500);
  const deliveryNote = String(note ?? "").trim().slice(0, 3000);
  if (!/^https?:\/\/\S+$/i.test(deliveryUrl)) return { ok: false, error: "Ajoutez un lien valide (préprod, dépôt Git, Figma, Drive…)." };
  if (deliveryNote.length < 10) return { ok: false, error: "Expliquez ce qui est livré et comment tester (10 caractères min.)." };

  const { db, mod } = await ownedModule(moduleId, ctx.user.id);
  if (!mod) return { ok: false, error: "Module introuvable." };
  if (!["assigned", "in_progress", "revision"].includes(mod.status)) return { ok: false, error: "Ce module ne peut pas être livré dans son état actuel." };

  const { error } = await db.from("modules").update({
    status: "submitted",
    delivery_url: deliveryUrl,
    delivery_note: deliveryNote,
    delivered_at: new Date().toISOString(),
  }).eq("id", moduleId);
  if (error) return { ok: false, error: error.message };
  const { data: proj } = await db.from("projects").select("client_id, title").eq("id", mod.project_id).maybeSingle();
  sendToUser(proj?.client_id, {
    subject: `Module livré : ${mod.code} · ${mod.title}`,
    title: "Une livraison vous attend.",
    body: [
      `Le module « ${mod.title} » du projet « ${proj?.title ?? ""} » a été livré.`,
      "Vérifiez-le puis validez-le, ou demandez une révision si quelque chose ne va pas.",
    ],
    cta: { label: "Voir la livraison", path: `/projets/${mod.project_id}` },
  });
  revalidatePath(`/dev/modules/${moduleId}`);
  revalidatePath(`/projets/${mod.project_id}`);
  revalidatePath("/dev");
  return { ok: true };
}

/**
 * Onboarding Stripe Connect Express : crée le compte du dev si besoin,
 * puis redirige vers le formulaire hébergé par Stripe (KYC + IBAN).
 */
export async function startConnectOnboarding(): Promise<Result> {
  const ctx = await currentDev();
  if (!ctx) return { ok: false, error: "Réservé aux développeurs." };
  if (!stripeConfigured()) return { ok: false, error: "Versements pas encore activés sur la plateforme (STRIPE_SECRET_KEY manquante)." };

  const db = createSupabaseAdminClient();
  const { data: dev } = await db.from("dev_profiles").select("stripe_account_id").eq("profile_id", ctx.user.id).maybeSingle();
  let accountId = dev?.stripe_account_id ?? null;

  let url: string;
  try {
    if (!accountId) {
      const acc = await stripePost<{ id: string }>("accounts", {
        type: "express",
        country: "FR",
        email: ctx.user.email,
        capabilities: { transfers: { requested: true } },
        business_type: "individual",
        metadata: { byu_profile_id: ctx.user.id },
      }, `connect_${ctx.user.id}`);
      accountId = acc.id;
      await db.from("dev_profiles").update({ stripe_account_id: accountId }).eq("profile_id", ctx.user.id);
    }
    const site = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3100";
    const link = await stripePost<{ url: string }>("account_links", {
      account: accountId,
      type: "account_onboarding",
      refresh_url: `${site}/dev/versements?refresh=1`,
      return_url: `${site}/dev/versements?retour=1`,
    });
    url = link.url;
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
  redirect(url);
}

/** Lien vers le tableau de bord Stripe Express du dev (IBAN, historique). */
export async function openStripeDashboard(): Promise<Result> {
  const ctx = await currentDev();
  if (!ctx) return { ok: false, error: "Réservé aux développeurs." };
  const { data: dev } = await createSupabaseAdminClient().from("dev_profiles").select("stripe_account_id").eq("profile_id", ctx.user.id).maybeSingle();
  if (!dev?.stripe_account_id) return { ok: false, error: "Aucun compte de versement." };
  let url: string;
  try {
    url = (await stripePost<{ url: string }>(`accounts/${dev.stripe_account_id}/login_links`, {})).url;
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
  redirect(url);
}
