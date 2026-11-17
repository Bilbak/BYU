import Link from "next/link";
import { PROJECT_STATUS_UI } from "@/lib/admin";
import { formatEUR, formatRelativeFR } from "@/lib/constants";
import type { Project } from "@/types/db";

export default function ProjectTable({ projects }: { projects: (Project & { client?: { display_name: string } | null })[] }) {
  if (!projects.length) return <div className="card p-6 text-[14px] text-fg-3">Aucun projet.</div>;
  return (
    <div className="card overflow-x-auto">
      <table className="w-full text-[13px]">
        <thead>
          <tr className="text-left mono-label border-b border-border">
            <th className="p-4 font-normal">Projet</th>
            <th className="p-4 font-normal">Statut</th>
            <th className="p-4 font-normal text-right">Montant</th>
            <th className="p-4 font-normal text-right">Créé</th>
          </tr>
        </thead>
        <tbody>
          {projects.map((p) => {
            const s = PROJECT_STATUS_UI[p.status];
            return (
              <tr key={p.id} className="border-b border-border last:border-0 hover:bg-elevated/60">
                <td className="p-4">
                  <Link href={`/admin/projets/${p.id}`} className="text-fg hover:text-violet font-medium">{p.title}</Link>
                  <div className="font-mono text-[11px] text-fg-4">
                    {p.client?.display_name ? `${p.client.display_name} · ` : ""}
                    {p.is_custom ? "sur mesure" : (p.detected_kinds ?? []).join(", ")}
                    {p.rush && " · ⚡"}
                  </div>
                </td>
                <td className="p-4"><span className={`badge ${s.cls}`}>{s.label}</span></td>
                <td className="p-4 text-right font-mono text-fg">{p.total_price != null ? formatEUR(Number(p.total_price)) : "—"}</td>
                <td className="p-4 text-right font-mono text-fg-4 whitespace-nowrap">{formatRelativeFR(p.created_at)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
