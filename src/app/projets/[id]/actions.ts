"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";

type ActionResult = { ok: boolean; error?: string };

/**
 * Supprime un projet (seulement si status='draft' et appartient au user).
 */
export async function deleteDraftProject(id: string): Promise<ActionResult> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Non authentifié." };

  const { data: project, error: fetchErr } = await supabase
    .from("projects")
    .select("id, client_id, status")
    .eq("id", id)
    .maybeSingle();

  if (fetchErr) return { ok: false, error: fetchErr.message };
  if (!project) return { ok: false, error: "Projet introuvable." };
  if (project.client_id !== user.id) return { ok: false, error: "Accès refusé." };
  if (project.status !== "draft") {
    return { ok: false, error: "Seuls les projets en brouillon peuvent être supprimés." };
  }

  const { error } = await supabase.from("projects").delete().eq("id", id);
  if (error) return { ok: false, error: error.message };

  revalidatePath("/compte");
  return { ok: true };
}

/**
 * Simulation Stripe : update project.status='paid' + insert dans payments.
 */
export async function payProject(id: string): Promise<ActionResult> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Non authentifié." };

  const { data: project, error: fetchErr } = await supabase
    .from("projects")
    .select("id, client_id, status, total_price, currency")
    .eq("id", id)
    .maybeSingle();

  if (fetchErr) return { ok: false, error: fetchErr.message };
  if (!project) return { ok: false, error: "Projet introuvable." };
  if (project.client_id !== user.id) return { ok: false, error: "Accès refusé." };
  if (project.status !== "quoted" && project.status !== "draft") {
    return { ok: false, error: "Ce projet ne peut pas être payé dans son état actuel." };
  }

  // Simulation d'un Stripe PaymentIntent
  const simId = `sim_${crypto.randomUUID()}`;

  const { error: payErr } = await supabase.from("payments").insert({
    project_id: id,
    client_id: user.id,
    stripe_payment_intent: simId,
    status: "held",
    amount: project.total_price ?? 0,
    currency: project.currency ?? "EUR",
  });
  if (payErr) return { ok: false, error: payErr.message };

  const { error: projErr } = await supabase
    .from("projects")
    .update({ status: "paid", started_at: new Date().toISOString() })
    .eq("id", id);
  if (projErr) return { ok: false, error: projErr.message };

  revalidatePath(`/projets/${id}`);
  revalidatePath("/compte");
  return { ok: true };
}

/**
 * Met à jour le brief et le titre d'un projet (seulement si status='draft').
 */
export async function updateBrief(
  id: string,
  data: { title?: string; brief?: string },
): Promise<ActionResult> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Non authentifié." };

  const { data: project, error: fetchErr } = await supabase
    .from("projects")
    .select("id, client_id, status")
    .eq("id", id)
    .maybeSingle();

  if (fetchErr) return { ok: false, error: fetchErr.message };
  if (!project) return { ok: false, error: "Projet introuvable." };
  if (project.client_id !== user.id) return { ok: false, error: "Accès refusé." };
  if (project.status !== "draft") {
    return { ok: false, error: "Le brief ne peut être modifié qu'en brouillon." };
  }

  const payload: Record<string, string> = {};
  if (typeof data.title === "string" && data.title.trim().length > 0) {
    payload.title = data.title.trim();
  }
  if (typeof data.brief === "string") {
    payload.brief = data.brief.trim();
  }
  if (Object.keys(payload).length === 0) {
    return { ok: false, error: "Aucune modification." };
  }

  const { error } = await supabase.from("projects").update(payload).eq("id", id);
  if (error) return { ok: false, error: error.message };

  revalidatePath(`/projets/${id}`);
  revalidatePath("/compte");
  return { ok: true };
}

/**
 * Valide une livraison : module.status='accepted' + accepted_at=now.
 */
export async function validateDelivery(moduleId: string): Promise<ActionResult> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Non authentifié." };

  const { data: mod, error: fetchErr } = await supabase
    .from("modules")
    .select("id, project_id, status, projects!inner(client_id)")
    .eq("id", moduleId)
    .maybeSingle<{
      id: string;
      project_id: string;
      status: string;
      projects: { client_id: string };
    }>();

  if (fetchErr) return { ok: false, error: fetchErr.message };
  if (!mod) return { ok: false, error: "Module introuvable." };
  if (mod.projects?.client_id !== user.id) return { ok: false, error: "Accès refusé." };
  if (mod.status !== "submitted") {
    return { ok: false, error: "Ce module n'est pas en attente de validation." };
  }

  const { error } = await supabase
    .from("modules")
    .update({
      status: "accepted",
      accepted_at: new Date().toISOString(),
    })
    .eq("id", moduleId);
  if (error) return { ok: false, error: error.message };

  revalidatePath(`/projets/${mod.project_id}`);
  return { ok: true };
}

/**
 * Demande de révision : module.status='revision' + revision_count+1.
 * (reason pourrait être injectée dans un message de conversation — stub pour l'instant.)
 */
export async function requestRevision(
  moduleId: string,
  reason: string,
): Promise<ActionResult> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Non authentifié." };

  if (!reason || reason.trim().length < 3) {
    return { ok: false, error: "Veuillez préciser la raison de la révision." };
  }

  const { data: mod, error: fetchErr } = await supabase
    .from("modules")
    .select("id, project_id, status, revision_count, projects!inner(client_id)")
    .eq("id", moduleId)
    .maybeSingle<{
      id: string;
      project_id: string;
      status: string;
      revision_count: number;
      projects: { client_id: string };
    }>();

  if (fetchErr) return { ok: false, error: fetchErr.message };
  if (!mod) return { ok: false, error: "Module introuvable." };
  if (mod.projects?.client_id !== user.id) return { ok: false, error: "Accès refusé." };
  if (mod.status !== "submitted") {
    return { ok: false, error: "Ce module n'est pas en attente de validation." };
  }

  const { error } = await supabase
    .from("modules")
    .update({
      status: "revision",
      revision_count: (mod.revision_count ?? 0) + 1,
    })
    .eq("id", moduleId);
  if (error) return { ok: false, error: error.message };

  revalidatePath(`/projets/${mod.project_id}`);
  return { ok: true };
}
