import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { formatEUR, formatRelativeFR } from "@/lib/constants";
import type { Project } from "@/types/db";
import ProjectTable from "./ProjectTable";

export default async function AdminHome() {
  const { db } = await requireAdmin();

  const since30 = new Date(Date.now() - 30 * 86400_000).toISOString();
  const [toQuote, active, payments, payments30, devsPending, clients, recent] = await Promise.all([
    db.from("projects").select("id, title, created_at, client:profiles!projects_client_id_fkey(display_name)")
      .eq("status", "quoting").order("created_at"),
    db.from("projects").select("id", { count: "exact", head: true }).in("status", ["paid", "building"]),
    db.from("payments").select("amount").in("status", ["held", "released"]),
    db.from("payments").select("amount").in("status", ["held", "released"]).gte("created_at", since30),
    db.from("dev_profiles").select("profile_id", { count: "exact", head: true }).is("verified_at", null),
    db.from("profiles").select("id", { count: "exact", head: true }).eq("role", "client"),
    db.from("projects").select("*, client:profiles!projects_client_id_fkey(display_name)").order("created_at", { ascending: false }).limit(8),
  ]);

  const sum = (rows: { amount: number }[] | null) => (rows ?? []).reduce((s, r) => s + Number(r.amount), 0);
  const gmv = sum(payments.data);
  const quoteList = (toQuote.data ?? []) as unknown as { id: string; title: string; created_at: string; client: { display_name: string } | null }[];

  const kpis = [
    { label: "CA encaissé (total)", value: formatEUR(gmv) },
    { label: "CA 30 derniers jours", value: formatEUR(sum(payments30.data)) },
    { label: "Commission BYU (≈5 %)", value: formatEUR(Math.round(gmv - gmv / 1.05)) },
    { label: "Projets en cours", value: String(active.count ?? 0) },
    { label: "Clients", value: String(clients.count ?? 0) },
    { label: "Devs à vérifier", value: String(devsPending.count ?? 0), href: "/admin/utilisateurs?filtre=a-verifier" },
  ];

  return (
    <div className="space-y-10">
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {kpis.map((k) => {
          const inner = (
            <>
              <div className="mono-label">{k.label}</div>
              <div className="mt-2 font-display font-black text-[24px] text-fg leading-none">{k.value}</div>
            </>
          );
          return k.href
            ? <Link key={k.label} href={k.href} className="card card-hover p-4">{inner}</Link>
            : <div key={k.label} className="card p-4">{inner}</div>;
        })}
      </div>

      <div>
        <h2 className="font-display font-bold text-[20px] text-fg mb-4 flex items-center gap-3">
          Devis à préparer
          <span className={quoteList.length ? "chip-violet text-[11px]" : "chip text-[11px]"}>{quoteList.length}</span>
        </h2>
        {quoteList.length === 0 ? (
          <div className="card p-6 text-[14px] text-fg-3">Aucune demande sur mesure en attente. 🎉</div>
        ) : (
          <ul className="space-y-2">
            {quoteList.map((p) => (
              <li key={p.id}>
                <Link href={`/admin/projets/${p.id}`} className="card card-hover p-4 flex items-center gap-4">
                  <span className="live-dot" />
                  <span className="flex-1 min-w-0">
                    <span className="block text-fg font-medium truncate">{p.title}</span>
                    <span className="block font-mono text-[11px] text-fg-4">{p.client?.display_name ?? "—"} · {formatRelativeFR(p.created_at)}</span>
                  </span>
                  <span className="btn-outline text-[12px] py-1.5 px-3">Chiffrer →</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display font-bold text-[20px] text-fg">Dernières commandes</h2>
          <Link href="/admin/projets" className="font-mono text-[12px] text-fg-3 hover:text-fg">tout voir →</Link>
        </div>
        <ProjectTable projects={(recent.data ?? []) as Project[]} />
      </div>
    </div>
  );
}
