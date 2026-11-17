import { after } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

/**
 * Emails transactionnels via l'API Resend (REST, sans dépendance).
 * - Sans RESEND_API_KEY : no-op (log console), le site fonctionne normalement.
 * - Envoi planifié avec after() : n'allonge jamais la réponse et une erreur
 *   d'envoi ne casse jamais l'action métier.
 */

const SITE = () => process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3100";

type Mail = { to: string | null | undefined; subject: string; title: string; body: string[]; cta?: { label: string; path: string } };

function esc(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
}

function render(m: Mail) {
  const paras = m.body.map((p) => `<p style="margin:0 0 14px;color:#A8B0D0;font-size:15px;line-height:1.6">${esc(p)}</p>`).join("");
  const cta = m.cta
    ? `<a href="${SITE()}${m.cta.path}" style="display:inline-block;margin-top:8px;background:#7C5CFF;color:#fff;text-decoration:none;font-weight:600;padding:12px 22px;border-radius:10px;font-size:14px">${esc(m.cta.label)}</a>`
    : "";
  return `<!doctype html><html><body style="margin:0;background:#050507;font-family:Inter,Arial,sans-serif">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#050507;padding:32px 16px"><tr><td align="center">
<table width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#0E1020;border:1px solid #1C2040;border-radius:16px;padding:32px">
<tr><td>
<div style="font-weight:900;font-size:18px;color:#F0F2FF;margin-bottom:24px">BYU <span style="color:#7C5CFF">·</span> <span style="color:#6070A0;font-weight:400;font-size:12px;letter-spacing:2px">BY YOU</span></div>
<h1 style="margin:0 0 16px;color:#F0F2FF;font-size:22px;line-height:1.3">${esc(m.title)}</h1>
${paras}${cta}
<p style="margin:28px 0 0;color:#3A4060;font-size:12px">Vous recevez cet email car vous avez un compte BYU.</p>
</td></tr></table></td></tr></table></body></html>`;
}

async function deliver(m: Mail) {
  if (!m.to) return;
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.info(`[email:off] ${m.to} — ${m.subject}`);
    return;
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM ?? "BYU <onboarding@resend.dev>",
        to: [m.to],
        subject: m.subject,
        html: render(m),
        text: [m.title, ...m.body, m.cta ? `${m.cta.label} : ${SITE()}${m.cta.path}` : ""].join("\n\n"),
      }),
    });
    if (!res.ok) console.error(`[email] ${res.status} ${await res.text()}`);
  } catch (e) {
    console.error("[email]", e);
  }
}

/** Planifie un envoi après la réponse HTTP. */
export function sendEmail(m: Mail) {
  try {
    after(() => deliver(m));
  } catch {
    // Hors contexte de requête (scripts) : envoi direct.
    void deliver(m);
  }
}

/** Envoi à un utilisateur par son id (email lu dans auth.users). */
export function sendToUser(userId: string | null | undefined, m: Omit<Mail, "to">) {
  if (!userId) return;
  try {
    after(async () => {
      const { data } = await createSupabaseAdminClient().auth.admin.getUserById(userId);
      await deliver({ ...m, to: data.user?.email });
    });
  } catch {}
}

export function sendToAdmin(m: Omit<Mail, "to">) {
  const to = process.env.ADMIN_EMAIL;
  if (to) sendEmail({ ...m, to });
}
