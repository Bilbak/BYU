"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { sendToAdmin } from "@/lib/email";

export type ContactState = { ok: boolean; error?: string } | null;

const TOPICS = ["projet", "devis", "dev", "support", "presse", "autre"];

export async function sendContact(_: ContactState, form: FormData): Promise<ContactState> {
  // Pot de miel : champ invisible rempli uniquement par les bots.
  if (String(form.get("website") ?? "")) return { ok: true };

  const name = String(form.get("name") ?? "").trim().slice(0, 100);
  const email = String(form.get("email") ?? "").trim().slice(0, 200);
  const topic = TOPICS.includes(String(form.get("topic"))) ? String(form.get("topic")) : "autre";
  const message = String(form.get("message") ?? "").trim().slice(0, 5000);

  if (name.length < 2) return { ok: false, error: "Indiquez votre nom." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, error: "Adresse email invalide." };
  if (message.length < 20) return { ok: false, error: "Votre message est un peu court (20 caractères min.)." };

  let userId: string | null = null;
  try {
    const { data: { user } } = await (await createSupabaseServerClient()).auth.getUser();
    userId = user?.id ?? null;
  } catch {}

  try {
    const db = createSupabaseAdminClient();
    // Anti-spam simple : 3 messages max par email et par heure.
    const since = new Date(Date.now() - 3600_000).toISOString();
    const { count } = await db.from("contact_messages").select("id", { count: "exact", head: true }).eq("email", email).gte("created_at", since);
    if ((count ?? 0) >= 3) return { ok: false, error: "Vous nous avez déjà écrit récemment — nous revenons vers vous très vite." };
    const { error } = await db.from("contact_messages").insert({ name, email, topic, message, user_id: userId });
    if (error) throw error;
  } catch {
    return { ok: false, error: "Envoi impossible pour le moment. Réessayez dans quelques minutes." };
  }

  sendToAdmin({
    subject: `[BYU contact · ${topic}] ${name}`,
    title: `Message de ${name} (${email})`,
    body: [message],
  });
  return { ok: true };
}
