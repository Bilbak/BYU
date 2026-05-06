import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { PayoutStatus } from "@/types/db";
import { formatEUR } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Mes revenus",
  description: "Payouts, en attente et historique.",
};

type PayoutRow = {
  id: string;
  amount: number | null;
  currency: string | null;
  status: PayoutStatus;
  created_at: string;
  paid_at: string | null;
  module: { id: string; title: string; kind: string } | null;
};

const STATUS_CLS: Record<PayoutStatus, string> = {
  pending: "bg-amber/10 text-amber border-amber/30",
  paid: "bg-teal/10 text-teal border-teal/30",
  failed: "bg-rose/10 text-rose border-rose/30",
};

export default async function DevEarningsPage() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/connexion?redirect=/dev/earnings");

  const { data, error } = await supabase
    .from("payouts")
    .select(
      "id, amount, currency, status, created_at, paid_at, module:modules!payouts_module_id_fkey(id, title, kind)",
    )
    .eq("dev_id", user.id)
    .order("created_at", { ascending: false });

  const rows = (data ?? []) as unknown as PayoutRow[];

  const total = rows.reduce(
    (acc, r) => acc + (Number(r.amount) || 0),
    0,
  );
  const pending = rows
    .filter((r) => r.status === "pending")
    .reduce((acc, r) => acc + (Number(r.amount) || 0), 0);
  const paid = rows
    .filter((r) => r.status === "paid")
    .reduce((acc, r) => acc + (Number(r.amount) || 0), 0);

  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 grid-bg opacity-30 mask-fade-b pointer-events-none" />

      <div className="container-xl relative pt-14 md:pt-16 pb-20">
        <div className="breadcrumb">
          <Link href="/dev">Dev</Link>
          <span className="sep">/</span>
          <span className="text-fg2">earnings</span>
        </div>

        <header className="mt-5 border-b border-border pb-8">
          <p className="eyebrow">// dev · earnings</p>
          <h1 className="h1 mt-4 text-[40px] md:text-[56px]">
            Mes <span className="gradient-text">revenus</span>
          </h1>
          <p className="mt-3 text-fg3 font-mono text-[12.5px]">
            {rows.length} payout(s) · historique complet
          </p>
        </header>

        {error && (
          <div className="mt-6 rounded-byuS bg-rose/10 border border-rose/30 text-rose text-[13px] px-3 py-2 font-mono">
            ✗ Impossible de charger vos payouts : {error.message}
          </div>
        )}

        <div className="mt-8 grid gap-4 md:grid-cols-3">
          <div className="card p-5">
            <div className="mono-label">earnings.total</div>
            <div className="mt-2 text-[28px] font-display font-black gradient-text leading-none">
              {formatEUR(total)}
            </div>
          </div>
          <div className="card p-5">
            <div className="mono-label">earnings.paid</div>
            <div className="mt-2 text-[28px] font-display font-black text-teal leading-none">
              {formatEUR(paid)}
            </div>
          </div>
          <div className="card p-5">
            <div className="mono-label">earnings.pending</div>
            <div className="mt-2 text-[28px] font-display font-black text-amber leading-none">
              {formatEUR(pending)}
            </div>
          </div>
        </div>

        {rows.length === 0 ? (
          <div className="mt-10 card p-14 text-center relative overflow-hidden">
            <div className="absolute inset-0 dots-bg opacity-40 pointer-events-none" />
            <div className="relative">
              <div className="h-16 w-16 mx-auto rounded-byu border border-border bg-elev flex items-center justify-center text-3xl">
                💸
              </div>
              <p className="mt-5 text-fg text-lg">Aucun payout pour l'instant.</p>
              <p className="text-fg3 mt-1 text-[14px]">
                Livrez votre premier module pour générer vos premiers revenus.
              </p>
              <Link href="/dev/missions" className="btn-primary mt-7 inline-flex">
                Voir mes missions →
              </Link>
            </div>
          </div>
        ) : (
          <div className="mt-10 card overflow-hidden">
            <div className="hidden md:grid grid-cols-[80px_1.6fr_100px_140px_160px_110px] items-center gap-3 px-5 py-2.5 border-b border-border bg-elev/60 font-mono text-[10.5px] uppercase tracking-[0.2em] text-fg4">
              <span>#</span>
              <span>Module</span>
              <span>Kind</span>
              <span>Date</span>
              <span className="text-right">Montant</span>
              <span className="text-right">Status</span>
            </div>
            {rows.map((r, i) => {
              const cls = STATUS_CLS[r.status];
              const d = new Date(r.paid_at ?? r.created_at);
              return (
                <div
                  key={r.id}
                  className="grid md:grid-cols-[80px_1.6fr_100px_140px_160px_110px] grid-cols-[1fr_auto] items-center gap-3 px-5 py-3 border-b border-border last:border-b-0 hover:bg-elev/40 transition-colors text-[13px]"
                >
                  <span className="font-mono text-[11px] text-fg4 hidden md:block">
                    #{String(rows.length - i).padStart(3, "0")}
                  </span>
                  <div className="min-w-0">
                    <div className="font-semibold text-fg truncate">
                      {r.module?.title ?? "Module supprimé"}
                    </div>
                    <div className="md:hidden text-[10.5px] font-mono text-fg4">
                      {d.toLocaleDateString("fr-FR", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </div>
                  </div>
                  <div className="hidden md:block">
                    {r.module?.kind && (
                      <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-violet/10 border border-violet/30 text-violet uppercase tracking-wider">
                        /{r.module.kind}
                      </span>
                    )}
                  </div>
                  <div className="hidden md:block font-mono text-[12px] text-fg3">
                    {d.toLocaleDateString("fr-FR", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}
                  </div>
                  <div className="text-right font-mono text-[13.5px] text-fg font-bold">
                    {r.amount != null ? formatEUR(Number(r.amount)) : "—"}
                  </div>
                  <div className="text-right">
                    <span
                      className={`inline-flex rounded border px-2 py-0.5 text-[10px] font-mono font-bold tracking-[0.15em] ${cls}`}
                    >
                      {r.status.toUpperCase()}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <p className="mt-6 font-mono text-[11px] text-fg4">
          // payouts via Stripe Connect · délai bancaire 2-5 jours ouvrés.
        </p>
      </div>
    </section>
  );
}
