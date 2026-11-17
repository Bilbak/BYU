import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { stripeConfigured, stripeGet, stripePost } from "@/lib/stripe";

export type ConnectStatus = "none" | "incomplete" | "active";

/** État du compte Stripe Connect d'un dev (transferts activés ou non). */
export async function connectStatus(accountId: string | null): Promise<ConnectStatus> {
  if (!accountId || !stripeConfigured()) return "none";
  try {
    const acc = await stripeGet<{ capabilities?: { transfers?: string }; payouts_enabled?: boolean }>(`accounts/${accountId}`);
    return acc.capabilities?.transfers === "active" ? "active" : "incomplete";
  } catch {
    return "incomplete";
  }
}

type ReleaseResult = { ok: true; transferId: string } | { ok: false; error: string; retryable: boolean };

/**
 * Verse un payout « pending » au dev via un transfert Stripe Connect.
 * Idempotent : chaque transfert porte transfer_group = payout_<id>, vérifié avant
 * tout nouvel envoi ; le statut ne passe à « paid » qu'après succès. Sans compte Connect actif, le payout reste en attente
 * et sera versé dès que le dev aura terminé son onboarding.
 */
export async function releasePayout(payoutId: string): Promise<ReleaseResult> {
  const db = createSupabaseAdminClient();
  const { data: p } = await db.from("payouts")
    .select("id, amount, status, dev_id, module:modules!payouts_module_id_fkey(id, code, title, project_id)")
    .eq("id", payoutId).maybeSingle();
  if (!p) return { ok: false, error: "Versement introuvable.", retryable: false };
  if (p.status === "paid") return { ok: false, error: "Déjà versé.", retryable: false };
  if (!stripeConfigured()) return { ok: false, error: "Stripe non configuré.", retryable: true };

  const { data: dev } = await db.from("dev_profiles").select("stripe_account_id").eq("profile_id", p.dev_id).maybeSingle();
  if (!dev?.stripe_account_id || (await connectStatus(dev.stripe_account_id)) !== "active") {
    return { ok: false, error: "Le dev n'a pas encore activé ses versements.", retryable: true };
  }

  const mod = p.module as unknown as { id: string; code: string; title: string; project_id: string } | null;

  // Rattache le transfert au paiement client (fonds en escrow) quand c'est possible.
  let sourceCharge: string | undefined;
  if (mod) {
    const { data: pay } = await db.from("payments").select("stripe_payment_intent")
      .eq("project_id", mod.project_id).in("status", ["held", "released"]).not("stripe_payment_intent", "is", null)
      .limit(1).maybeSingle();
    if (pay?.stripe_payment_intent) {
      try {
        const pi = await stripeGet<{ latest_charge: string | null }>(`payment_intents/${pay.stripe_payment_intent}`);
        sourceCharge = pi.latest_charge ?? undefined;
      } catch {}
    }
  }

  const group = `payout_${p.id}`;
  try {
    // Anti double-versement : si un transfert existe déjà pour ce payout (ex. la
    // mise à jour en base avait échoué), on le réutilise au lieu d'en refaire un.
    const existing = await stripeGet<{ data: { id: string }[] }>(`transfers?transfer_group=${group}&limit=1`);
    const tr = existing.data[0] ?? await stripePost<{ id: string }>("transfers", {
      transfer_group: group,
      amount: Math.round(Number(p.amount) * 100),
      currency: "eur",
      destination: dev.stripe_account_id,
      source_transaction: sourceCharge,
      description: mod ? `BYU — ${mod.code} ${mod.title}` : "BYU — module",
      metadata: { payout_id: p.id, module_id: mod?.id ?? "" },
    }, `${group}_${Date.now()}`);
    await db.from("payouts").update({ status: "paid", stripe_transfer_id: tr.id }).eq("id", p.id);
    if (mod) {
      // Plus aucun versement en attente sur le projet → l'escrow est entièrement libéré.
      const { data: left } = await db.from("modules").select("id").eq("project_id", mod.project_id).neq("status", "accepted").neq("status", "cancelled");
      const { data: pending } = await db.from("payouts").select("id, module:modules!payouts_module_id_fkey!inner(project_id)")
        .eq("status", "pending").eq("module.project_id", mod.project_id);
      if (!left?.length && !pending?.length) {
        await db.from("payments").update({ status: "released" }).eq("project_id", mod.project_id).eq("status", "held");
      }
    }
    return { ok: true, transferId: tr.id };
  } catch (e) {
    await db.from("payouts").update({ status: "failed" }).eq("id", p.id);
    return { ok: false, error: (e as Error).message, retryable: true };
  }
}

/** Verse tous les payouts en attente d'un dev (appelé quand son compte Connect devient actif). */
export async function releasePendingFor(devId: string) {
  const db = createSupabaseAdminClient();
  const { data } = await db.from("payouts").select("id").eq("dev_id", devId).in("status", ["pending", "failed"]);
  for (const p of data ?? []) await releasePayout(p.id);
}
