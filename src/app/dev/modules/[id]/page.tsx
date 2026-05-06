import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Module, ModuleStatus } from "@/types/db";
import { formatEUR } from "@/lib/constants";
import DeliveryForm from "./DeliveryForm";

export const metadata: Metadata = {
  title: "Détail module",
  description: "Livraison, suivi et historique d'un module assigné.",
};

type ModuleWithProject = Module & {
  project: { id: string; title: string; brief: string | null } | null;
};

type Delivery = {
  id: string;
  created_at: string;
  repo_url: string | null;
  preview_url: string | null;
  notes: string | null;
  status: string | null;
};

const MODULE_STATUS_CLS: Record<ModuleStatus, string> = {
  pending: "bg-fg4/15 text-fg3 border-fg4/30",
  offered: "bg-violet/10 text-violet border-violet/30",
  assigned: "bg-violet/10 text-violet border-violet/30",
  in_progress: "bg-amber/10 text-amber border-amber/30",
  submitted: "bg-cyan/10 text-cyan border-cyan/30",
  revision: "bg-rose/10 text-rose border-rose/30",
  accepted: "bg-teal/10 text-teal border-teal/30",
  cancelled: "bg-rose/10 text-rose border-rose/30",
};

export default async function DevModulePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect(`/connexion?redirect=/dev/modules/${id}`);

  const { data: mod, error } = await supabase
    .from("modules")
    .select(
      "*, project:projects!modules_project_id_fkey(id, title, brief)",
    )
    .eq("id", id)
    .maybeSingle();

  if (error) {
    return (
      <section className="container-xl pt-14 pb-20">
        <div className="breadcrumb">
          <Link href="/dev">Dev</Link>
          <span className="sep">/</span>
          <Link href="/dev/missions">missions</Link>
          <span className="sep">/</span>
          <span className="text-fg2">{id.slice(0, 8)}</span>
        </div>
        <div className="mt-8 rounded-byuS bg-rose/10 border border-rose/30 text-rose text-[13px] px-4 py-3 font-mono">
          ✗ Impossible de charger ce module : {error.message}
        </div>
      </section>
    );
  }

  if (!mod) notFound();

  const m = mod as unknown as ModuleWithProject;

  if (m.assigned_dev_id !== user.id) {
    return (
      <section className="container-xl pt-14 pb-20">
        <div className="breadcrumb">
          <Link href="/dev">Dev</Link>
          <span className="sep">/</span>
          <Link href="/dev/missions">missions</Link>
        </div>
        <div className="mt-8 card p-8 text-center max-w-xl mx-auto">
          <p className="mono-label">// access.denied</p>
          <h2 className="mt-2 text-2xl font-display font-bold text-fg">
            Module non accessible
          </h2>
          <p className="mt-2 text-fg3 text-[14px]">
            Ce module n'est pas assigné à votre compte.
          </p>
          <Link href="/dev/missions" className="btn-primary mt-5 inline-flex">
            Retour aux missions
          </Link>
        </div>
      </section>
    );
  }

  const { data: deliveries } = await supabase
    .from("module_deliveries")
    .select("id, created_at, repo_url, preview_url, notes, status")
    .eq("module_id", id)
    .order("created_at", { ascending: false });

  const list = (deliveries ?? []) as Delivery[];
  const hasDelivery = list.length > 0;
  const statusCls = MODULE_STATUS_CLS[m.status];

  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 grid-bg opacity-30 mask-fade-b pointer-events-none" />

      <div className="container-xl relative pt-14 md:pt-16 pb-20">
        <div className="breadcrumb">
          <Link href="/dev">Dev</Link>
          <span className="sep">/</span>
          <Link href="/dev/missions">missions</Link>
          <span className="sep">/</span>
          <span className="text-fg2 font-mono">{m.code || m.id.slice(0, 8)}</span>
        </div>

        <header className="mt-5 border-b border-border pb-8">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-violet/10 border border-violet/30 text-violet uppercase tracking-wider">
              /{m.kind}
            </span>
            <span
              className={`inline-flex rounded border px-2 py-0.5 text-[10px] font-mono font-bold tracking-[0.15em] ${statusCls}`}
            >
              {m.status.toUpperCase()}
            </span>
            <span className="font-mono text-[11.5px] text-fg4">
              {m.project?.title ?? "Projet"}
            </span>
          </div>
          <h1 className="mt-3 text-[32px] md:text-[44px] font-display font-bold text-fg leading-tight">
            {m.title}
          </h1>
          {m.description && (
            <p className="mt-3 text-fg2 text-[15px] max-w-3xl leading-relaxed">
              {m.description}
            </p>
          )}
        </header>

        <div className="mt-8 grid lg:grid-cols-[1fr_320px] gap-6">
          <div className="space-y-6">
            {/* Brief du projet */}
            {m.project?.brief && (
              <div className="card p-5">
                <div className="flex items-center gap-2 pb-2 border-b border-border">
                  <span className="live-dot" />
                  <span className="mono-label">project.brief</span>
                </div>
                <p className="mt-3 text-[13.5px] text-fg2 font-mono leading-relaxed whitespace-pre-wrap">
                  {m.project.brief}
                </p>
              </div>
            )}

            {/* Timeline livraisons */}
            <div className="card p-5">
              <div className="flex items-center justify-between pb-2 border-b border-border">
                <div className="flex items-center gap-2">
                  <span className="mono-label">deliveries.timeline</span>
                </div>
                <span className="font-mono text-[11px] text-fg4">
                  {list.length} livraison(s)
                </span>
              </div>

              {list.length === 0 ? (
                <div className="mt-5 text-center py-4">
                  <p className="text-fg3 text-[13px] font-mono">
                    // aucune livraison pour l'instant
                  </p>
                </div>
              ) : (
                <ul className="mt-4 space-y-4">
                  {list.map((d, i) => (
                    <li
                      key={d.id}
                      className="relative pl-5 border-l-2 border-violet/30"
                    >
                      <div className="absolute -left-[7px] top-1 h-3 w-3 rounded-full bg-violet border-2 border-bg" />
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-mono text-[12px] text-fg">
                          #{String(list.length - i).padStart(2, "0")} ·{" "}
                          {new Date(d.created_at).toLocaleString("fr-FR", {
                            day: "2-digit",
                            month: "short",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                        {d.status && (
                          <span className="chip">{d.status}</span>
                        )}
                      </div>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {d.repo_url && (
                          <a
                            href={d.repo_url}
                            target="_blank"
                            rel="noreferrer"
                            className="chip hover:text-violet hover:border-violet/40"
                          >
                            repo ↗
                          </a>
                        )}
                        {d.preview_url && (
                          <a
                            href={d.preview_url}
                            target="_blank"
                            rel="noreferrer"
                            className="chip-teal hover:opacity-80"
                          >
                            preview ↗
                          </a>
                        )}
                      </div>
                      {d.notes && (
                        <p className="mt-2 text-[13px] text-fg3 whitespace-pre-wrap">
                          {d.notes}
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Bouton de livraison */}
            {!hasDelivery && (
              <div className="card p-6 border-violet/30 bg-violet/5">
                <div className="flex items-center gap-2">
                  <span className="live-dot" />
                  <span className="mono-label text-violet">
                    // ready.to_deliver
                  </span>
                </div>
                <h3 className="mt-3 text-xl font-display font-bold text-fg">
                  Soumettre la livraison
                </h3>
                <p className="mt-1 text-[13px] text-fg3">
                  Fournissez le repo, la preview et vos notes.
                </p>
                <DeliveryForm moduleId={m.id} />
              </div>
            )}

            {hasDelivery && (
              <div className="card p-5">
                <p className="mono-label">// delivery.submitted</p>
                <p className="mt-2 text-[13.5px] text-fg2">
                  Votre livraison est en cours de revue par le client. Vous
                  pouvez en soumettre une nouvelle si révision demandée.
                </p>
                <details className="mt-4">
                  <summary className="cursor-pointer font-mono text-[12px] text-violet hover:underline">
                    soumettre une nouvelle livraison →
                  </summary>
                  <div className="mt-3">
                    <DeliveryForm moduleId={m.id} />
                  </div>
                </details>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <aside className="card p-5 h-fit lg:sticky lg:top-24 space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-border">
              <span className="live-dot" />
              <span className="mono-label">module.meta</span>
            </div>
            <ul className="space-y-3 font-mono text-[12.5px]">
              <li className="flex items-center justify-between">
                <span className="text-fg4">price</span>
                <span className="text-fg font-bold">
                  {m.price ? formatEUR(Number(m.price)) : "—"}
                </span>
              </li>
              <li className="flex items-center justify-between">
                <span className="text-fg4">duration</span>
                <span className="text-fg font-bold">
                  {m.duration_days ?? "—"} j
                </span>
              </li>
              <li className="flex items-center justify-between">
                <span className="text-fg4">code</span>
                <span className="text-fg2">{m.code ?? "—"}</span>
              </li>
              <li className="flex items-center justify-between">
                <span className="text-fg4">assigned_at</span>
                <span className="text-fg2">
                  {m.assigned_at
                    ? new Date(m.assigned_at).toLocaleDateString("fr-FR")
                    : "—"}
                </span>
              </li>
              <li className="flex items-center justify-between">
                <span className="text-fg4">revisions</span>
                <span className="text-fg2">{m.revision_count ?? 0}</span>
              </li>
            </ul>
          </aside>
        </div>
      </div>
    </section>
  );
}
