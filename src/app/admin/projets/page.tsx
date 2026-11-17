import Link from "next/link";
import clsx from "clsx";
import { requireAdmin, PROJECT_STATUS_UI } from "@/lib/admin";
import type { Project, ProjectStatus } from "@/types/db";
import ProjectTable from "../ProjectTable";

const PAGE_SIZE = 50;

export default async function AdminProjects({
  searchParams,
}: { searchParams: Promise<{ statut?: string; q?: string; page?: string }> }) {
  const { db } = await requireAdmin({ redirectTo: "/admin/projets" });
  const sp = await searchParams;
  const statut = sp.statut && sp.statut in PROJECT_STATUS_UI ? (sp.statut as ProjectStatus) : undefined;
  const q = (sp.q ?? "").trim().slice(0, 80);
  const page = Math.max(1, Number(sp.page) || 1);

  let query = db.from("projects")
    .select("*, client:profiles!projects_client_id_fkey(display_name)", { count: "exact" })
    .order("created_at", { ascending: false })
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);
  if (statut) query = query.eq("status", statut);
  // Échappe les jokers LIKE et les séparateurs de filtre PostgREST.
  if (q) query = query.ilike("title", `%${q.replace(/[%_,()\\]/g, " ")}%`);
  const { data, count } = await query;
  const pages = Math.max(1, Math.ceil((count ?? 0) / PAGE_SIZE));

  const href = (patch: Record<string, string | undefined>) => {
    const p = new URLSearchParams();
    const merged = { statut, q: q || undefined, ...patch };
    Object.entries(merged).forEach(([k, v]) => v && p.set(k, v));
    const s = p.toString();
    return `/admin/projets${s ? `?${s}` : ""}`;
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-center gap-3 justify-between">
        <div className="flex gap-1.5 flex-wrap">
          <Link href={href({ statut: undefined, page: undefined })}
            className={clsx("chip text-[11px]", !statut && "chip-violet")}>Tous</Link>
          {(Object.keys(PROJECT_STATUS_UI) as ProjectStatus[]).map((s) => (
            <Link key={s} href={href({ statut: s, page: undefined })}
              className={clsx("chip text-[11px]", statut === s && "chip-violet")}>{PROJECT_STATUS_UI[s].label}</Link>
          ))}
        </div>
        <form className="flex gap-2" action="/admin/projets">
          {statut && <input type="hidden" name="statut" value={statut} />}
          <input name="q" defaultValue={q} placeholder="Rechercher un projet…" className="input py-2 text-[13px] w-56" aria-label="Rechercher" />
          <button className="btn-outline text-[13px] py-2 px-4">OK</button>
        </form>
      </div>

      <p className="font-mono text-[12px] text-fg-4">{count ?? 0} projet(s)</p>
      <ProjectTable projects={(data ?? []) as Project[]} />

      {pages > 1 && (
        <div className="flex items-center justify-center gap-3 font-mono text-[12px]">
          {page > 1 && <Link className="btn-ghost" href={href({ page: String(page - 1) })}>← préc.</Link>}
          <span className="text-fg-4">{page} / {pages}</span>
          {page < pages && <Link className="btn-ghost" href={href({ page: String(page + 1) })}>suiv. →</Link>}
        </div>
      )}
    </div>
  );
}
