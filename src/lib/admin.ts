import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { ProjectStatus } from "@/types/db";

/**
 * Garde d'accès back-office : à appeler en tête de chaque page ET de chaque
 * server action admin. Le rôle est relu en base à chaque fois (jamais depuis
 * le JWT ou le client). Retourne un client service-role.
 */
export async function requireAdmin(opts: { redirectTo?: string } = {}) {
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(`/connexion?redirect=${encodeURIComponent(opts.redirectTo ?? "/admin")}`);
  const { data: profile } = await supabase.from("profiles").select("role, display_name").eq("id", user.id).maybeSingle();
  if (profile?.role !== "admin") redirect("/compte");
  return { user, profile, db: createSupabaseAdminClient() };
}

/** Variante pour server actions : renvoie une erreur au lieu de rediriger. */
export async function assertAdmin() {
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (profile?.role !== "admin") return null;
  return { user, db: createSupabaseAdminClient() };
}

export const PROJECT_STATUS_UI: Record<ProjectStatus, { label: string; cls: string }> = {
  draft:     { label: "Brouillon",    cls: "badge-draft" },
  quoting:   { label: "À chiffrer",   cls: "badge-quoting" },
  quoted:    { label: "Devis envoyé", cls: "badge-quoted" },
  paid:      { label: "Payé",         cls: "badge-paid" },
  building:  { label: "En cours",     cls: "badge-building" },
  delivered: { label: "Livré",        cls: "badge-delivered" },
  cancelled: { label: "Annulé",       cls: "badge-cancelled" },
};
