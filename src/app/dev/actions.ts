"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { ModuleKind } from "@/types/db";

export type ActionResult = { ok: boolean; error?: string };

/**
 * Accepter une mission : dev doit être le destinataire de la mission.
 * On UPDATE missions.status='accepted' et on met le module en 'assigned'.
 */
export async function acceptMission(missionId: string): Promise<ActionResult> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Non authentifié." };

  const { data: mission, error: mErr } = await supabase
    .from("missions")
    .select("id, dev_id, module_id, status")
    .eq("id", missionId)
    .maybeSingle();

  if (mErr) return { ok: false, error: mErr.message };
  if (!mission) return { ok: false, error: "Mission introuvable." };
  if (mission.dev_id !== user.id)
    return { ok: false, error: "Mission non attribuée à ce compte." };
  if (mission.status !== "pending")
    return { ok: false, error: "Mission déjà traitée." };

  const { error: updErr } = await supabase
    .from("missions")
    .update({ status: "accepted" })
    .eq("id", missionId);

  if (updErr) return { ok: false, error: updErr.message };

  // Meilleur effort : on tente aussi d'assigner le module côté RLS.
  if (mission.module_id) {
    await supabase
      .from("modules")
      .update({
        status: "assigned",
        assigned_dev_id: user.id,
        assigned_at: new Date().toISOString(),
      })
      .eq("id", mission.module_id);
  }

  revalidatePath("/dev");
  revalidatePath("/dev/missions");
  return { ok: true };
}

/**
 * Refuser une mission.
 */
export async function rejectMission(missionId: string): Promise<ActionResult> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Non authentifié." };

  const { data: mission, error: mErr } = await supabase
    .from("missions")
    .select("id, dev_id, status")
    .eq("id", missionId)
    .maybeSingle();

  if (mErr) return { ok: false, error: mErr.message };
  if (!mission) return { ok: false, error: "Mission introuvable." };
  if (mission.dev_id !== user.id)
    return { ok: false, error: "Mission non attribuée à ce compte." };
  if (mission.status !== "pending")
    return { ok: false, error: "Mission déjà traitée." };

  const { error: updErr } = await supabase
    .from("missions")
    .update({ status: "rejected" })
    .eq("id", missionId);

  if (updErr) return { ok: false, error: updErr.message };

  revalidatePath("/dev");
  revalidatePath("/dev/missions");
  return { ok: true };
}

export type DeliveryInput = {
  repo_url: string;
  preview_url: string;
  notes: string;
};

/**
 * Soumettre une livraison pour un module assigné au dev courant.
 * Insert dans module_deliveries + passe modules.status='submitted'.
 */
export async function submitDelivery(
  moduleId: string,
  data: DeliveryInput,
): Promise<ActionResult> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Non authentifié." };

  const { data: mod, error: mErr } = await supabase
    .from("modules")
    .select("id, assigned_dev_id, status")
    .eq("id", moduleId)
    .maybeSingle();

  if (mErr) return { ok: false, error: mErr.message };
  if (!mod) return { ok: false, error: "Module introuvable." };
  if (mod.assigned_dev_id !== user.id)
    return { ok: false, error: "Module non assigné à ce compte." };

  const { error: insErr } = await supabase.from("module_deliveries").insert({
    module_id: moduleId,
    dev_id: user.id,
    repo_url: data.repo_url.trim() || null,
    preview_url: data.preview_url.trim() || null,
    notes: data.notes.trim() || null,
    attachments: [],
  });

  if (insErr) return { ok: false, error: insErr.message };

  // On tente aussi de passer le module en 'submitted'.
  await supabase
    .from("modules")
    .update({ status: "submitted", delivered_at: new Date().toISOString() })
    .eq("id", moduleId);

  revalidatePath("/dev");
  revalidatePath(`/dev/modules/${moduleId}`);
  return { ok: true };
}

export type DevProfileInput = {
  display_name?: string;
  bio?: string | null;
  stack?: string[];
  kinds?: ModuleKind[];
  hourly_rate?: number | null;
  accepts_missions?: boolean;
};

/**
 * Update combiné profiles + dev_profiles pour le user courant.
 */
export async function updateDevProfile(
  data: DevProfileInput,
): Promise<ActionResult> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Non authentifié." };

  if (typeof data.display_name === "string" && data.display_name.trim()) {
    const { error } = await supabase
      .from("profiles")
      .update({ display_name: data.display_name.trim() })
      .eq("id", user.id);
    if (error) return { ok: false, error: error.message };
  }

  const devPayload: Record<string, unknown> = { profile_id: user.id };
  if (data.bio !== undefined) devPayload.bio = data.bio;
  if (data.stack !== undefined) devPayload.stack = data.stack;
  if (data.kinds !== undefined) devPayload.kinds = data.kinds;
  if (data.hourly_rate !== undefined) devPayload.hourly_rate = data.hourly_rate;
  if (data.accepts_missions !== undefined)
    devPayload.accepts_missions = data.accepts_missions;

  const { error: upErr } = await supabase
    .from("dev_profiles")
    .upsert(devPayload, { onConflict: "profile_id" });

  if (upErr) return { ok: false, error: upErr.message };

  revalidatePath("/dev");
  revalidatePath("/dev/profile");
  revalidatePath("/dev/onboarding");
  return { ok: true };
}
