"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";

type ActionResult = { ok: boolean; error?: string };

/**
 * Supprime un projet en draft depuis la liste du compte.
 */
export async function deleteDraftFromAccount(id: string): Promise<ActionResult> {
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
 * Met à jour le profil client.
 */
export async function updateProfile(data: {
  display_name?: string;
  phone?: string | null;
  locale?: string;
  avatar_url?: string | null;
}): Promise<ActionResult> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Non authentifié." };

  const payload: Record<string, unknown> = { id: user.id };
  if (typeof data.display_name === "string" && data.display_name.trim().length >= 2) {
    payload.display_name = data.display_name.trim();
  }
  if (data.phone !== undefined) {
    payload.phone = data.phone?.trim() || null;
  }
  if (typeof data.locale === "string" && data.locale.trim().length > 0) {
    payload.locale = data.locale.trim();
  }
  if (data.avatar_url !== undefined) {
    payload.avatar_url = data.avatar_url?.trim() || null;
  }

  if (Object.keys(payload).length <= 1) {
    return { ok: false, error: "Aucune modification." };
  }

  const { error } = await supabase
    .from("profiles")
    .upsert(payload, { onConflict: "id" });
  if (error) return { ok: false, error: error.message };

  revalidatePath("/compte");
  revalidatePath("/compte/settings");
  return { ok: true };
}

/**
 * Supprime définitivement le compte — supprime la ligne profiles et projects en draft.
 * NOTE : la suppression du user Supabase Auth nécessite un service_role key, donc on
 * se contente de supprimer les données métier côté public. Le user auth peut être
 * purgé par un admin / un cron.
 */
export async function deleteAccount(): Promise<ActionResult> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Non authentifié." };

  // Supprime les projets en draft (les autres devraient être gardés pour historique/compta)
  await supabase
    .from("projects")
    .delete()
    .eq("client_id", user.id)
    .eq("status", "draft");

  // Supprime le profil
  const { error: profileErr } = await supabase
    .from("profiles")
    .delete()
    .eq("id", user.id);
  if (profileErr) return { ok: false, error: profileErr.message };

  // Signout côté serveur
  await supabase.auth.signOut();

  return { ok: true };
}
