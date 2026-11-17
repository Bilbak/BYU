"use server";

import { revalidatePath } from "next/cache";
import { assertAdmin } from "@/lib/admin";
import { SERVICE_FEE_RATE } from "@/lib/catalog";
import { releasePayout } from "@/lib/payouts";
import type { ModuleKind, ProjectStatus, UserRole } from "@/types/db";
import { sendToAdmin, sendToUser } from "@/lib/email";

type Result = { ok: true } | { ok: false; error: string };
const DENIED: Result = { ok: false, error: "Accès refusé." };

const KINDS: ModuleKind[] = ["site", "app", "landing", "shop", "dash", "ai", "brand", "api"];

export type QuoteModuleInput = {
  kind: ModuleKind;
  title: string;
  description: string;
  price: number;
  duration_days: number;
};

/**
 * Enregistre le devis d'un projet (sur mesure ou ajustement d'un devis catalogue) :
 * remplace les modules, recalcule total + frais + délai, passe le projet en « quoted »
 * pour que le client puisse payer.
 */
export async function saveQuote(projectId: string, modules: QuoteModuleInput[], note: string): Promise<Result> {
  const ctx = await assertAdmin();
  if (!ctx) return DENIED;
  const { db } = ctx;

  if (!Array.isArray(modules) || modules.length === 0) return { ok: false, error: "Ajoutez au moins un module." };
  if (modules.length > 20) return { ok: false, error: "20 modules maximum." };
  const clean = [];
  for (const [i, m] of modules.entries()) {
    const price = Math.round(Number(m.price));
    const days = Math.round(Number(m.duration_days));
    const title = String(m.title ?? "").trim().slice(0, 120);
    if (!KINDS.includes(m.kind)) return { ok: false, error: `Module ${i + 1} : type invalide.` };
    if (!title) return { ok: false, error: `Module ${i + 1} : titre manquant.` };
    if (!(price > 0 && price <= 500_000)) return { ok: false, error: `Module ${i + 1} : prix invalide.` };
    if (!(days >= 1 && days <= 365)) return { ok: false, error: `Module ${i + 1} : délai invalide (1–365 j).` };
    clean.push({
      project_id: projectId,
      code: `M${String(i + 1).padStart(2, "0")}`,
      kind: m.kind,
      title,
      description: String(m.description ?? "").trim().slice(0, 1000) || null,
      price,
      duration_days: days,
      order_index: i,
    });
  }

  const { data: project } = await db.from("projects").select("id, status, options, client_id, title").eq("id", projectId).maybeSingle();
  if (!project) return { ok: false, error: "Projet introuvable." };
  if (!["draft", "quoting", "quoted"].includes(project.status)) {
    return { ok: false, error: "Projet déjà payé : le devis ne peut plus être modifié." };
  }

  const subtotal = clean.reduce((s, m) => s + m.price, 0);
  const fee = Math.round(subtotal * SERVICE_FEE_RATE);

  const { error: delErr } = await db.from("modules").delete().eq("project_id", projectId);
  if (delErr) return { ok: false, error: delErr.message };
  const { error: insErr } = await db.from("modules").insert(clean);
  if (insErr) return { ok: false, error: insErr.message };

  const { error } = await db.from("projects").update({
    status: "quoted",
    total_price: subtotal + fee,
    service_fee: fee,
    eta_days: Math.max(...clean.map((m) => m.duration_days)),
    detected_kinds: [...new Set(clean.map((m) => m.kind))],
    // Conserve la sélection d'origine du client, ajoute/remplace la note de l'équipe.
    options: { ...(project.options ?? {}), admin_note: note.trim().slice(0, 2000) || undefined },
  }).eq("id", projectId);
  if (error) return { ok: false, error: error.message };

  sendToUser(project.client_id, {
    subject: `Votre devis BYU est prêt — ${project.title}`,
    title: "Votre devis est prêt.",
    body: [
      `Projet « ${project.title} » : ${clean.length} module(s), ${subtotal + fee} € TTC, livraison en ${Math.max(...clean.map((m) => m.duration_days))} jours.`,
      "Prix fixe. Le paiement est conservé en escrow et n'est versé aux développeurs qu'à votre validation.",
    ],
    cta: { label: "Voir le devis et payer", path: `/projets/${projectId}` },
  });

  revalidatePath(`/admin/projets/${projectId}`);
  revalidatePath(`/projets/${projectId}`);
  revalidatePath("/admin");
  return { ok: true };
}

const ALLOWED_TRANSITIONS: Partial<Record<ProjectStatus, ProjectStatus[]>> = {
  draft:    ["quoting", "cancelled"],
  quoting:  ["cancelled"],
  quoted:   ["quoting", "cancelled"],
  paid:     ["building"],
  building: ["delivered"],
};

/** Changement de statut manuel, limité aux transitions sûres (pas de « payé » sans Stripe). */
export async function setProjectStatus(projectId: string, status: ProjectStatus): Promise<Result> {
  const ctx = await assertAdmin();
  if (!ctx) return DENIED;
  const { data: p } = await ctx.db.from("projects").select("status").eq("id", projectId).maybeSingle();
  if (!p) return { ok: false, error: "Projet introuvable." };
  if (!ALLOWED_TRANSITIONS[p.status as ProjectStatus]?.includes(status)) {
    return { ok: false, error: `Transition ${p.status} → ${status} non autorisée.` };
  }
  const now = new Date().toISOString();
  const { error } = await ctx.db.from("projects").update({
    status,
    ...(status === "cancelled" && { cancelled_at: now }),
    ...(status === "delivered" && { delivered_at: now }),
  }).eq("id", projectId);
  if (error) return { ok: false, error: error.message };
  revalidatePath(`/admin/projets/${projectId}`);
  revalidatePath(`/projets/${projectId}`);
  revalidatePath("/admin");
  return { ok: true };
}

/** Vérifie (ou retire la vérification d') un développeur : seuls les devs vérifiés reçoivent des missions. */
export async function setDevVerified(profileId: string, verified: boolean): Promise<Result> {
  const ctx = await assertAdmin();
  if (!ctx) return DENIED;
  const { error } = await ctx.db.from("dev_profiles")
    .update({ verified_at: verified ? new Date().toISOString() : null })
    .eq("profile_id", profileId);
  if (error) return { ok: false, error: error.message };

  // Un dev fraîchement vérifié reçoit aussi les modules payés encore sans preneur.
  if (verified) {
    sendToUser(profileId, {
      subject: "Votre profil BYU est vérifié 🎉",
      title: "Bienvenue dans le réseau BYU.",
      body: ["Votre profil a été validé : vous recevrez désormais les missions correspondant à vos spécialités.", "Pensez à activer vos versements pour être payé automatiquement."],
      cta: { label: "Voir mes missions", path: "/dev" },
    });
    const { data: dev } = await ctx.db.from("dev_profiles").select("kinds, accepts_missions").eq("profile_id", profileId).maybeSingle();
    if (dev?.accepts_missions && dev.kinds?.length) {
      const { data: open } = await ctx.db.from("modules").select("id").eq("status", "offered").in("kind", dev.kinds);
      if (open?.length) {
        await ctx.db.from("missions").upsert(
          open.map((m) => ({ module_id: m.id, dev_id: profileId })),
          { onConflict: "module_id,dev_id", ignoreDuplicates: true },
        );
      }
    }
  }

  revalidatePath("/admin/utilisateurs");
  revalidatePath("/admin");
  return { ok: true };
}

export async function setUserRole(profileId: string, role: UserRole): Promise<Result> {
  const ctx = await assertAdmin();
  if (!ctx) return DENIED;
  if (!["client", "dev", "admin"].includes(role)) return { ok: false, error: "Rôle invalide." };
  if (profileId === ctx.user.id && role !== "admin") {
    return { ok: false, error: "Vous ne pouvez pas retirer votre propre accès admin." };
  }
  const { error } = await ctx.db.from("profiles").update({ role }).eq("id", profileId);
  if (error) return { ok: false, error: error.message };
  if (role === "dev") await ctx.db.from("dev_profiles").upsert({ profile_id: profileId }, { onConflict: "profile_id", ignoreDuplicates: true });
  revalidatePath("/admin/utilisateurs");
  return { ok: true };
}

/** Relance manuelle d'un versement dev (après échec ou onboarding tardif). */
export async function retryPayout(payoutId: string): Promise<Result> {
  const ctx = await assertAdmin();
  if (!ctx) return DENIED;
  const r = await releasePayout(payoutId);
  revalidatePath("/admin/versements");
  return r.ok ? { ok: true } : { ok: false, error: r.error };
}
