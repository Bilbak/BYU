"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { MAX_REVISIONS } from "@/lib/catalog";
import { releasePayout } from "@/lib/payouts";
import { sendToUser } from "@/lib/email";

type Result = { ok: true } | { ok: false; error: string };

/** Le client valide un module livré (+ note facultative du dev). */
export async function acceptModule(moduleId: string, rating: number | null, comment: string): Promise<Result> {
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Session expirée." };
  const r = rating == null ? null : Math.round(Number(rating));
  // RPC security definer : vérifie propriétaire + statut, crée le versement et l'avis atomiquement.
  const { error } = await supabase.rpc("accept_module", {
    p_module_id: moduleId,
    p_rating: r,
    p_comment: String(comment ?? "").slice(0, 1000),
  });
  if (error) return { ok: false, error: error.message };

  // Versement immédiat au dev si son compte Stripe Connect est actif ;
  // sinon le payout reste « en attente » et partira à la fin de son onboarding.
  const { data: payout } = await createSupabaseAdminClient().from("payouts").select("id").eq("module_id", moduleId).eq("status", "pending").maybeSingle();
  if (payout) await releasePayout(payout.id).catch(() => null);

  const { data: acc } = await createSupabaseAdminClient().from("modules")
    .select("assigned_dev_id, code, title, price").eq("id", moduleId).maybeSingle();
  sendToUser(acc?.assigned_dev_id, {
    subject: `Module validé : ${acc?.code} · ${acc?.title}`,
    title: "Bravo, le client a validé votre livraison ✓",
    body: [
      `Le module « ${acc?.title} » est validé${r ? ` avec la note ${r}/5` : ""}.`,
      `Votre versement de ${acc?.price ?? 0} € est déclenché (ou en attente si vos versements ne sont pas encore activés).`,
    ],
    cta: { label: "Voir mes versements", path: "/dev/versements" },
  });

  const { data: m } = await supabase.from("modules").select("project_id").eq("id", moduleId).maybeSingle();
  if (m) revalidatePath(`/projets/${m.project_id}`);
  revalidatePath("/dev");
  return { ok: true };
}

/** Le client demande une révision avec un motif précis. */
export async function requestRevision(moduleId: string, reason: string): Promise<Result> {
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Session expirée." };
  const note = String(reason ?? "").trim().slice(0, 3000);
  if (note.length < 15) return { ok: false, error: "Décrivez précisément ce qui doit être corrigé (15 caractères min.)." };

  const { data: m } = await supabase.from("modules")
    .select("id, project_id, status, revision_count, assigned_dev_id, code, title, projects!inner(client_id)")
    .eq("id", moduleId).maybeSingle<{ id: string; project_id: string; status: string; revision_count: number; assigned_dev_id: string | null; code: string; title: string; projects: { client_id: string } }>();
  if (!m || m.projects.client_id !== user.id) return { ok: false, error: "Module introuvable." };
  if (m.status !== "submitted") return { ok: false, error: "Ce module n'attend pas de validation." };
  if (m.revision_count >= MAX_REVISIONS) {
    return { ok: false, error: `Limite de ${MAX_REVISIONS} révisions atteinte — contactez le support pour un arbitrage.` };
  }

  const { error } = await createSupabaseAdminClient().from("modules")
    .update({ status: "revision", revision_note: note, revision_count: m.revision_count + 1 })
    .eq("id", m.id).eq("status", "submitted");
  if (error) return { ok: false, error: error.message };
  sendToUser(m.assigned_dev_id, {
    subject: `Révision demandée : ${m.code} · ${m.title}`,
    title: "Le client demande une révision.",
    body: [note, `Révision ${m.revision_count + 1}/${MAX_REVISIONS}.`],
    cta: { label: "Voir le module", path: `/dev/modules/${m.id}` },
  });
  revalidatePath(`/projets/${m.project_id}`);
  revalidatePath("/dev");
  return { ok: true };
}
