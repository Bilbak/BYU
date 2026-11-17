import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { connectStatus, releasePendingFor } from "@/lib/payouts";
import { formatDateFR, formatEUR } from "@/lib/constants";
import ConnectButton from "./ConnectButtons";

export const metadata: Metadata = { title: "Mes versements" };

const PAYOUT_UI: Record<string, { label: string; cls: string }> = {
  pending: { label: "En attente", cls: "badge-building" },
  paid:    { label: "Versé",      cls: "badge-paid" },
  failed:  { label: "Échec — nouvel essai auto", cls: "badge-cancelled" },
};

export default async function DevPayoutsPage({ searchParams }: { searchParams: Promise<{ retour?: string; refresh?: string }> }) {
  const sp = await searchParams;
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/connexion?redirect=/dev/versements");

  const db = createSupabaseAdminClient();
  const { data: dev } = await db.from("dev_profiles").select("stripe_account_id").eq("profile_id", user.id).maybeSingle();
  if (!dev) redirect("/dev/profil");
  const status = await connectStatus(dev.stripe_account_id);

  // Retour de l'onboarding Stripe : on verse aussitôt ce qui attendait.
  if (sp.retour && status === "active") await releasePendingFor(user.id);

  const { data: payouts } = await supabase.from("payouts")
    .select("id, amount, status, created_at, module:modules!payouts_module_id_fkey(code, title)")
    .eq("dev_id", user.id).order("created_at", { ascending: false });
  const rows = (payouts ?? []) as unknown as { id: string; amount: number; status: string; created_at: string; module: { code: string; title: string } | null }[];
  const total = (s: string) => rows.filter((r) => r.status === s).reduce((a, r) => a + Number(r.amount), 0);

  return (
    <section className="min-h-screen pt-24 pb-24 relative">
      <div className="absolute inset-0 grid-bg opacity-10 pointer-events-none" />
      <div className="container-xl relative max-w-4xl">
        <Link href="/dev" className="font-mono text-[12px] text-fg-4 hover:text-fg-2">← tableau de bord</Link>
        <p className="eyebrow mb-4 mt-4">// dev · versements</p>
        <h1 className="font-display font-black text-[clamp(32px,5vw,52px)] text-fg tracking-[-0.02em] leading-none mb-8">Mes versements</h1>

        <div className="card p-6 mb-8 flex flex-col md:flex-row md:items-center gap-5 justify-between">
          <div>
            {status === "active" ? (
              <>
                <div className="chip-teal inline-flex mb-2">✓ versements actifs</div>
                <p className="text-[14px] text-fg-3">Chaque module validé par un client vous est versé automatiquement sur votre compte bancaire via Stripe.</p>
              </>
            ) : status === "incomplete" ? (
              <>
                <div className="chip inline-flex mb-2 text-amber">configuration incomplète</div>
                <p className="text-[14px] text-fg-3">Stripe a encore besoin d'informations (identité ou IBAN) avant de pouvoir vous payer.</p>
              </>
            ) : (
              <>
                <div className="chip inline-flex mb-2">non configuré</div>
                <p className="text-[14px] text-fg-3">Renseignez votre identité et votre IBAN auprès de Stripe (5 min) pour recevoir vos paiements. Vos gains restent en attente en attendant.</p>
              </>
            )}
          </div>
          <div className="shrink-0">
            <ConnectButton mode={status === "active" ? "dashboard" : status === "incomplete" ? "resume" : "onboard"} />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-8">
          <div className="card p-5"><div className="mono-label">versé</div><div className="mt-2 font-display font-black text-[26px] text-teal leading-none">{formatEUR(total("paid"))}</div></div>
          <div className="card p-5"><div className="mono-label">en attente</div><div className="mt-2 font-display font-black text-[26px] text-amber leading-none">{formatEUR(total("pending") + total("failed"))}</div></div>
        </div>

        {rows.length === 0 ? (
          <div className="card p-6 text-[14px] text-fg-3">Aucun versement pour l'instant : ils apparaissent quand un client valide l'un de vos modules.</div>
        ) : (
          <div className="card overflow-x-auto">
            <table className="w-full text-[13px]">
              <thead><tr className="text-left mono-label border-b border-border">
                <th className="p-4 font-normal">Module</th><th className="p-4 font-normal">Statut</th>
                <th className="p-4 font-normal text-right">Montant</th><th className="p-4 font-normal text-right">Date</th>
              </tr></thead>
              <tbody>
                {rows.map((r) => {
                  const ui = PAYOUT_UI[r.status] ?? PAYOUT_UI.pending;
                  return (
                    <tr key={r.id} className="border-b border-border last:border-0">
                      <td className="p-4 text-fg">{r.module ? `${r.module.code} · ${r.module.title}` : "—"}</td>
                      <td className="p-4"><span className={`badge ${ui.cls}`}>{ui.label}</span></td>
                      <td className="p-4 text-right font-mono text-fg">{formatEUR(Number(r.amount))}</td>
                      <td className="p-4 text-right font-mono text-fg-4">{formatDateFR(r.created_at)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
