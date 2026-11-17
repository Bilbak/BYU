import Link from "next/link";
import clsx from "clsx";
import { requireAdmin } from "@/lib/admin";
import { formatDateFR } from "@/lib/constants";
import type { DevProfile, Profile } from "@/types/db";
import { RoleSelect, VerifyToggle } from "./UserActions";

const FILTERS = [
  { id: "",            label: "Tous" },
  { id: "clients",     label: "Clients" },
  { id: "devs",        label: "Développeurs" },
  { id: "a-verifier",  label: "Devs à vérifier" },
  { id: "admins",      label: "Admins" },
] as const;

type Row = Profile & { dev: Pick<DevProfile, "kinds" | "stack" | "verified_at" | "rating" | "jobs_done"> | null };

export default async function AdminUsers({ searchParams }: { searchParams: Promise<{ filtre?: string; q?: string }> }) {
  const { db, user } = await requireAdmin({ redirectTo: "/admin/utilisateurs" });
  const sp = await searchParams;
  const filtre = FILTERS.some((f) => f.id === sp.filtre) ? sp.filtre! : "";
  const q = (sp.q ?? "").trim().slice(0, 80);

  let query = db.from("profiles")
    .select("*, dev:dev_profiles(kinds, stack, verified_at, rating, jobs_done)")
    .order("created_at", { ascending: false })
    .limit(200);
  if (filtre === "clients") query = query.eq("role", "client");
  if (filtre === "devs" || filtre === "a-verifier") query = query.eq("role", "dev");
  if (filtre === "admins") query = query.eq("role", "admin");
  if (q) query = query.ilike("display_name", `%${q.replace(/[%_,()\\]/g, " ")}%`);
  const { data } = await query;

  let rows = (data ?? []) as unknown as Row[];
  if (filtre === "a-verifier") rows = rows.filter((r) => !r.dev?.verified_at);

  // E-mails : stockés dans auth.users, accessibles uniquement via l'API admin.
  const { data: authList } = await db.auth.admin.listUsers({ perPage: 1000 });
  const emails = new Map((authList?.users ?? []).map((u) => [u.id, u.email]));

  return (
    <div className="space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-center gap-3 justify-between">
        <div className="flex gap-1.5 flex-wrap">
          {FILTERS.map((f) => (
            <Link key={f.id} href={`/admin/utilisateurs${f.id ? `?filtre=${f.id}` : ""}`}
              className={clsx("chip text-[11px]", filtre === f.id && "chip-violet")}>{f.label}</Link>
          ))}
        </div>
        <form className="flex gap-2" action="/admin/utilisateurs">
          {filtre && <input type="hidden" name="filtre" value={filtre} />}
          <input name="q" defaultValue={q} placeholder="Rechercher un nom…" className="input py-2 text-[13px] w-56" aria-label="Rechercher" />
          <button className="btn-outline text-[13px] py-2 px-4">OK</button>
        </form>
      </div>

      <p className="font-mono text-[12px] text-fg-4">{rows.length} utilisateur(s){rows.length === 200 && " — 200 premiers affichés"}</p>

      {rows.length === 0 ? (
        <div className="card p-6 text-[14px] text-fg-3">Aucun utilisateur.</div>
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full text-[13px]">
            <thead>
              <tr className="text-left mono-label border-b border-border">
                <th className="p-4 font-normal">Utilisateur</th>
                <th className="p-4 font-normal">Rôle</th>
                <th className="p-4 font-normal">Profil dev</th>
                <th className="p-4 font-normal text-right">Inscrit</th>
                <th className="p-4 font-normal text-right">Vérification</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const email = emails.get(r.id);
                return (
                  <tr key={r.id} className="border-b border-border last:border-0 align-top">
                    <td className="p-4">
                      <div className="text-fg font-medium">{r.display_name || "—"}{r.id === user.id && <span className="text-fg-4"> (vous)</span>}</div>
                      {email && <a href={`mailto:${email}`} className="font-mono text-[11px] text-fg-3 hover:text-violet break-all">{email}</a>}
                    </td>
                    <td className="p-4"><RoleSelect profileId={r.id} role={r.role} self={r.id === user.id} /></td>
                    <td className="p-4 text-fg-3">
                      {r.role === "dev" && r.dev ? (
                        <>
                          <div className="flex flex-wrap gap-1">{r.dev.kinds.map((k) => <span key={k} className="chip text-[10px]">/{k}</span>)}</div>
                          {r.dev.stack.length > 0 && <div className="font-mono text-[11px] text-fg-4 mt-1">{r.dev.stack.slice(0, 6).join(" · ")}</div>}
                          <div className="font-mono text-[11px] text-fg-4 mt-1">★ {Number(r.dev.rating).toFixed(1)} · {r.dev.jobs_done} missions</div>
                        </>
                      ) : <span className="text-fg-4">—</span>}
                    </td>
                    <td className="p-4 text-right font-mono text-fg-4 whitespace-nowrap">{formatDateFR(r.created_at)}</td>
                    <td className="p-4 text-right">
                      {r.role === "dev" && r.dev
                        ? <VerifyToggle profileId={r.id} verified={Boolean(r.dev.verified_at)} />
                        : <span className="text-fg-4">—</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
