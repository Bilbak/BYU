import Link from "next/link";
import clsx from "clsx";
import { requireAdmin } from "@/lib/admin";
import { formatDateFR, formatEUR } from "@/lib/constants";
import RetryButton from "./RetryButton";

const FILTERS = [
  { id: "a-verser", label: "À verser", statuses: ["pending", "failed"] },
  { id: "verses",   label: "Versés",   statuses: ["paid"] },
  { id: "tous",     label: "Tous",     statuses: ["pending", "failed", "paid"] },
] as const;

type Row = {
  id: string; amount: number; status: string; created_at: string; stripe_transfer_id: string | null;
  dev: { display_name: string } | null;
  module: { code: string; title: string; project: { id: string; title: string } | null } | null;
};

export default async function AdminPayouts({ searchParams }: { searchParams: Promise<{ filtre?: string }> }) {
  const { db } = await requireAdmin({ redirectTo: "/admin/versements" });
  const sp = await searchParams;
  const filter = FILTERS.find((f) => f.id === sp.filtre) ?? FILTERS[0];

  const { data } = await db.from("payouts")
    .select("id, amount, status, created_at, stripe_transfer_id, dev:profiles!payouts_dev_id_fkey(display_name), module:modules!payouts_module_id_fkey(code, title, project:projects!modules_project_id_fkey(id, title))")
    .in("status", [...filter.statuses])
    .order("created_at", { ascending: false })
    .limit(200);
  const rows = (data ?? []) as unknown as Row[];
  const total = rows.reduce((a, r) => a + Number(r.amount), 0);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex gap-1.5">
          {FILTERS.map((f) => (
            <Link key={f.id} href={`/admin/versements?filtre=${f.id}`} className={clsx("chip text-[11px]", filter.id === f.id && "chip-violet")}>{f.label}</Link>
          ))}
        </div>
        <p className="font-mono text-[12px] text-fg-3">{rows.length} versement(s) · {formatEUR(total)}</p>
      </div>
      <p className="text-[13px] text-fg-4">
        Les versements partent automatiquement à la validation client si le dev a activé Stripe Connect. Ceux qui restent ici attendent son onboarding ou ont échoué.
      </p>

      {rows.length === 0 ? (
        <div className="card p-6 text-[14px] text-fg-3">Rien à afficher.</div>
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full text-[13px]">
            <thead><tr className="text-left mono-label border-b border-border">
              <th className="p-4 font-normal">Dev</th><th className="p-4 font-normal">Module</th>
              <th className="p-4 font-normal text-right">Montant</th><th className="p-4 font-normal text-right">Date</th>
              <th className="p-4 font-normal text-right">Action</th>
            </tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-b border-border last:border-0 align-top">
                  <td className="p-4 text-fg">{r.dev?.display_name ?? "—"}</td>
                  <td className="p-4">
                    <div className="text-fg">{r.module ? `${r.module.code} · ${r.module.title}` : "—"}</div>
                    {r.module?.project && <Link href={`/admin/projets/${r.module.project.id}`} className="font-mono text-[11px] text-fg-4 hover:text-violet">{r.module.project.title}</Link>}
                  </td>
                  <td className="p-4 text-right font-mono text-fg">{formatEUR(Number(r.amount))}</td>
                  <td className="p-4 text-right font-mono text-fg-4 whitespace-nowrap">{formatDateFR(r.created_at)}</td>
                  <td className="p-4 text-right">
                    {r.status === "paid" ? (
                      r.stripe_transfer_id
                        ? <a href={`https://dashboard.stripe.com/connect/transfers/${r.stripe_transfer_id}`} target="_blank" rel="noreferrer" className="font-mono text-[11px] text-teal hover:underline">versé ↗</a>
                        : <span className="font-mono text-[11px] text-teal">versé</span>
                    ) : (
                      <div className="flex flex-col items-end gap-1">
                        {r.status === "failed" && <span className="badge badge-cancelled">échec</span>}
                        <RetryButton payoutId={r.id} />
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
