import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const MIN_MSG_LEN = 10;
const MAX_NAME_LEN = 120;
const MAX_EMAIL_LEN = 160;
const MAX_SUBJECT_LEN = 160;
const MAX_MESSAGE_LEN = 4000;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }

  const name = String(body.name ?? "").trim();
  const email = String(body.email ?? "").trim();
  const subject = String(body.subject ?? "").trim();
  const message = String(body.message ?? "").trim();

  if (!name || name.length > MAX_NAME_LEN) {
    return NextResponse.json({ ok: false, error: "Nom invalide." }, { status: 400 });
  }
  if (!email || email.length > MAX_EMAIL_LEN || !EMAIL_RE.test(email)) {
    return NextResponse.json({ ok: false, error: "Email invalide." }, { status: 400 });
  }
  if (subject.length > MAX_SUBJECT_LEN) {
    return NextResponse.json({ ok: false, error: "Sujet trop long." }, { status: 400 });
  }
  if (message.length < MIN_MSG_LEN || message.length > MAX_MESSAGE_LEN) {
    return NextResponse.json(
      { ok: false, error: `Message entre ${MIN_MSG_LEN} et ${MAX_MESSAGE_LEN} caractères.` },
      { status: 400 },
    );
  }

  // Log server-side — visible dans Vercel / terminal.
  console.log("[byu:contact]", {
    at: new Date().toISOString(),
    name,
    email,
    subject,
    length: message.length,
  });

  // Best-effort insert dans une table optionnelle contact_messages (si elle existe).
  try {
    const supabase = await createSupabaseServerClient();
    await supabase.from("contact_messages").insert({
      name,
      email,
      subject: subject || null,
      message,
    });
  } catch {
    // table inexistante ou RLS refuse — OK, le log serveur suffit pour l'MVP.
  }

  return NextResponse.json({ ok: true });
}
