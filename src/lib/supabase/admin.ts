import { createClient } from "@supabase/supabase-js";

/** Client service-role : contourne la RLS. Uniquement côté serveur, après vérification de l'utilisateur. */
export function createSupabaseAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("SUPABASE_SERVICE_ROLE_KEY manquante (voir .env.example).");
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}
