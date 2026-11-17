import { NextResponse } from "next/server";
import { verifyStripeSignature } from "@/lib/stripe";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";

type CheckoutSession = {
  id: string;
  payment_status: string;
  payment_intent: string | null;
  amount_total: number | null;
  metadata?: { project_id?: string };
};

export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) return NextResponse.json({ error: "webhook not configured" }, { status: 500 });

  const payload = await req.text();
  if (!verifyStripeSignature(payload, req.headers.get("stripe-signature"), secret)) {
    return NextResponse.json({ error: "bad signature" }, { status: 400 });
  }

  const event = JSON.parse(payload) as { type: string; data: { object: CheckoutSession } };
  if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
    const s = event.data.object;
    const projectId = s.metadata?.project_id;
    if (projectId && s.payment_status === "paid") {
      const { error } = await createSupabaseAdminClient().rpc("mark_project_paid", {
        p_project_id: projectId,
        p_session: s.id,
        p_intent: s.payment_intent,
        p_amount: (s.amount_total ?? 0) / 100,
      });
      // 500 → Stripe réessaiera automatiquement.
      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    }
  }
  return NextResponse.json({ received: true });
}
