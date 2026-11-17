import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { Module } from "@/types/db";
import { KIND_LABELS, formatDateFR, formatEUR } from "@/lib/constants";
import { DeliverForm, StartButton } from "../../DevButtons";
import { DEV_MODULE_STATUS } from "../../status";

export const metadata: Metadata = { title: "Module" };

type Row = Module & { project: { id: string; title: string; brief: string | null; delivery_date: string | null; rush: boolean } | null };

export default async function DevModulePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(`/connexion?redirect=/dev/modules/${id}`);

  // RLS : un dev ne lit que les modules qui lui sont attribués (ou proposés).
  const { data } = await supabase.from("modules")
    .select("*, project:projects!modules_project_id_fkey(id, title, brief, delivery_date, rush)")
    .eq("id", id).eq("assigned_dev_id", user.id).maybeSingle();
  if (!data) notFound();
  const m = data as Row;
  const st = DEV_MODULE_STATUS[m.status];

  // La RLS masque les modules des autres devs : lecture limitée (code/titre) via service role.
  const { data: siblings } = await createSupabaseAdminClient().from("modules").select("code, title, kind")
    .eq("project_id", m.project_id).neq("id", m.id).order("order_index");

  return (
    <section className="min-h-screen pt-24 pb-24 relative">
      <div className="absolute inset-0 grid-bg opacity-10 pointer-events-none" />
      <div className="container-xl relative">
        <Link href="/dev" className="font-mono text-[12px] text-fg-4 hover:text-fg-2">← tableau de bord</Link>

        <header className="mt-6 border-b border-border pb-6 mb-8">
          <div className="flex items-center gap-2 flex-wrap mb-3">
            {st && <span className={`badge ${st.cls}`}>{st.label}</span>}
            <span className="chip text-[10px]">{KIND_LABELS[m.kind].emoji} /{m.kind}</span>
            {m.project?.rush && <span className="chip text-[10px] text-amber">⚡ express</span>}
          </div>
          <h1 className="font-display font-black text-[clamp(28px,4.5vw,48px)] text-fg tracking-[-0.02em] leading-none">{m.code} · {m.title}</h1>
          <p className="mt-2 font-mono text-[12px] text-fg-4">
            projet « {m.project?.title} »
            {m.project?.delivery_date && <> · livraison projet le {formatDateFR(m.project.delivery_date)}</>}
          </p>
        </header>

        <div className="grid lg:grid-cols-[1fr_360px] gap-8 items-start">
          <div className="space-y-6 min-w-0">
            {m.status === "revision" && m.revision_note && (
              <div className="rounded-byu border border-rose/40 bg-rose/5 p-5">
                <div className="mono-label text-rose mb-2">révision demandée par le client (#{m.revision_count})</div>
                <p className="text-[14px] text-fg whitespace-pre-line">{m.revision_note}</p>
              </div>
            )}

            <div className="card p-6">
              <h2 className="mono-label mb-3">périmètre du module</h2>
              <p className="text-[14px] text-fg-2 whitespace-pre-line">{m.description || "—"}</p>
            </div>

            <div className="card p-6">
              <h2 className="mono-label mb-3">brief du client</h2>
              <p className="text-[14px] text-fg-2 whitespace-pre-line leading-relaxed">{m.project?.brief || "—"}</p>
            </div>

            {(siblings ?? []).length > 0 && (
              <div className="card p-6">
                <h2 className="mono-label mb-3">autres modules du projet</h2>
                <p className="text-[12px] text-fg-4 mb-3">D'autres devs travaillent en parallèle sur :</p>
                <ul className="space-y-1 text-[13px] text-fg-3">
                  {siblings!.map((s) => <li key={s.code}>{KIND_LABELS[s.kind as Module["kind"]].emoji} {s.code} · {s.title}</li>)}
                </ul>
              </div>
            )}

            {m.delivery_url && (
              <div className="card p-6">
                <h2 className="mono-label mb-3">dernière livraison {m.delivered_at && `· ${formatDateFR(m.delivered_at)}`}</h2>
                <a href={m.delivery_url} target="_blank" rel="noreferrer" className="text-violet hover:underline break-all text-[14px]">{m.delivery_url} ↗</a>
                {m.delivery_note && <p className="text-[13px] text-fg-3 mt-2 whitespace-pre-line">{m.delivery_note}</p>}
              </div>
            )}
          </div>

          <aside className="card p-6 space-y-5 lg:sticky lg:top-24">
            <div className="flex justify-between items-end">
              <div>
                <div className="mono-label">rémunération</div>
                <div className="font-display font-black text-[30px] gradient-text leading-none mt-1">{m.price != null ? formatEUR(Number(m.price)) : "—"}</div>
              </div>
              <div className="text-right">
                <div className="mono-label">délai</div>
                <div className="font-display font-bold text-[20px] text-fg leading-none mt-1">{m.duration_days} j</div>
              </div>
            </div>

            {m.status === "assigned" && (
              <>
                <p className="text-[13px] text-fg-3">Démarrez quand vous commencez à travailler : le client voit l'avancement en direct.</p>
                <StartButton moduleId={m.id} />
              </>
            )}
            {["assigned", "in_progress", "revision"].includes(m.status) && (
              <div className={m.status === "assigned" ? "pt-5 border-t border-border" : ""}>
                <DeliverForm moduleId={m.id} isRevision={m.status === "revision"} defaultUrl={m.delivery_url ?? ""} />
              </div>
            )}
            {m.status === "submitted" && (
              <p className="rounded-byuS border border-teal/30 bg-teal/5 p-3 text-[13px] text-teal">
                Livré — en attente de validation par le client. Vous serez payé dès qu'il valide.
              </p>
            )}
            {m.status === "accepted" && (
              <p className="rounded-byuS border border-teal/30 bg-teal/5 p-3 text-[13px] text-teal">
                ✓ Validé par le client{m.accepted_at && ` le ${formatDateFR(m.accepted_at)}`}. Versement en cours.
              </p>
            )}
          </aside>
        </div>
      </div>
    </section>
  );
}
