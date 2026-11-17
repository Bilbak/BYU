import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import clsx from "clsx";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Module, ModuleStatus, Project, ProjectStatus } from "@/types/db";
import { KIND_LABELS, formatDateFR, formatEUR } from "@/lib/constants";
import { CancelButton, PayButton } from "./ProjectActions";
import ReviewDelivery from "./ReviewDelivery";
import { MAX_REVISIONS } from "@/lib/catalog";

export const metadata: Metadata = { title: "Mon projet" };

const TIMELINE: { status: ProjectStatus[]; label: string }[] = [
  { status: ["draft", "quoting", "quoted"], label: "Devis" },
  { status: ["paid"],                        label: "Paiement" },
  { status: ["building"],                    label: "Réalisation" },
  { status: ["delivered"],                   label: "Livré" },
];

const MODULE_STATUS: Record<ModuleStatus, string> = {
  pending: "En attente du paiement",
  offered: "Recherche du dev",
  assigned: "Dev assigné",
  in_progress: "En cours",
  submitted: "À valider",
  revision: "En révision",
  accepted: "Validé",
  cancelled: "Annulé",
};

export default async function ProjectPage({
  params, searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ created?: string; paid?: string; cancelled?: string }>;
}) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(`/connexion?redirect=/projets/${id}`);

  const [{ data: project }, { data: modules }] = await Promise.all([
    supabase.from("projects").select("*").eq("id", id).maybeSingle<Project>(),
    supabase.from("modules").select("*").eq("project_id", id).order("order_index"),
  ]);
  if (!project) notFound();

  const mods = (modules ?? []) as Module[];
  const isOwner = project.client_id === user.id;
  const step = TIMELINE.findIndex((t) => t.status.includes(project.status));
  const awaitingWebhook = sp.paid && project.status === "quoted";
  const done = mods.filter((m) => m.status === "accepted").length;

  return (
    <section className="min-h-screen pt-24 pb-24 relative">
      <div className="absolute inset-0 grid-bg opacity-10 pointer-events-none" />
      <div className="container-xl relative">
        <Link href="/compte" className="font-mono text-[12px] text-fg-4 hover:text-fg-2">← mes projets</Link>

        {sp.created && (
          <Banner tone="teal">
            {project.is_custom
              ? "Demande reçue ! Notre équipe vous envoie votre devis sous 24 h."
              : "Commande créée. Réglez-la pour lancer la recherche de développeurs."}
          </Banner>
        )}
        {awaitingWebhook && <Banner tone="teal">Paiement reçu — confirmation en cours, rafraîchissez dans quelques secondes.</Banner>}
        {sp.cancelled && project.status === "quoted" && <Banner tone="amber">Paiement interrompu. Vous pouvez réessayer quand vous voulez.</Banner>}

        <header className="mt-6 flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-border pb-8 mb-8">
          <div className="min-w-0">
            <p className="eyebrow mb-3">// projet · {project.id.slice(0, 8)}</p>
            <h1 className="font-display font-black text-[clamp(30px,4.5vw,52px)] text-fg tracking-[-0.02em] leading-none break-words">{project.title}</h1>
            <p className="mt-3 font-mono text-[12px] text-fg-4">
              créé le {formatDateFR(project.created_at)}
              {project.delivery_date && <> · livraison prévue le {formatDateFR(project.delivery_date)}</>}
              {project.rush && <span className="text-amber"> · ⚡ express</span>}
            </p>
          </div>
          {project.status === "cancelled" && <span className="badge badge-cancelled">ANNULÉ</span>}
        </header>

        {project.status !== "cancelled" && (
          <ol className="grid grid-cols-4 gap-2 mb-10" aria-label="Avancement">
            {TIMELINE.map((t, i) => (
              <li key={t.label}>
                <div className={clsx("h-1.5 rounded-full", i < step ? "bg-teal" : i === step ? "bg-violet" : "bg-border")} />
                <div className={clsx("mt-2 text-[12px] font-mono", i <= step ? "text-fg-2" : "text-fg-4")}>{t.label}</div>
              </li>
            ))}
          </ol>
        )}

        <div className="grid lg:grid-cols-[1fr_340px] gap-8 items-start">
          <div className="space-y-8 min-w-0">
            <div>
              <h2 className="font-display font-bold text-[20px] text-fg mb-4">
                Modules {mods.length > 0 && <span className="font-mono text-fg-4 text-base">({done}/{mods.length} validés)</span>}
              </h2>
              {mods.length === 0 ? (
                <div className="card p-6 text-[14px] text-fg-3">
                  {project.status === "quoting"
                    ? "Notre équipe découpe votre projet en modules et calcule le prix. Vous serez notifié dès que le devis est prêt."
                    : "Aucun module."}
                </div>
              ) : (
                <ul className="space-y-3">
                  {mods.map((m) => (
                    <li key={m.id} className="card p-5 flex gap-4 items-start">
                      <span className="text-2xl" aria-hidden>{KIND_LABELS[m.kind].emoji}</span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-mono text-[11px] text-fg-4">{m.code}</span>
                          <span className="font-display font-bold text-fg">{m.title}</span>
                          <span className={clsx("chip text-[10px]", m.status === "accepted" ? "chip-teal" : m.status === "submitted" ? "chip-violet" : "")}>
                            {MODULE_STATUS[m.status]}
                          </span>
                        </div>
                        {m.description && <p className="text-[13px] text-fg-3 mt-1">{m.description}</p>}
                        {isOwner && m.status === "submitted" && (
                          <ReviewDelivery moduleId={m.id} url={m.delivery_url} note={m.delivery_note}
                            revisionsLeft={Math.max(0, MAX_REVISIONS - m.revision_count)} />
                        )}
                        {m.status === "revision" && m.revision_note && (
                          <p className="mt-3 text-[12px] text-fg-3 border-l-2 border-rose/50 pl-3">
                            <span className="text-rose font-mono">révision demandée :</span> {m.revision_note}
                          </p>
                        )}
                        {m.status === "accepted" && m.delivery_url && (
                          <a href={m.delivery_url} target="_blank" rel="noreferrer" className="mt-2 inline-block font-mono text-[12px] text-teal hover:underline break-all">livrable ↗</a>
                        )}
                      </div>
                      <div className="text-right font-mono text-[12px] shrink-0">
                        {m.price != null && <div className="text-fg">{formatEUR(Number(m.price))}</div>}
                        {m.duration_days != null && <div className="text-fg-4">{m.duration_days} j</div>}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {typeof project.options?.admin_note === "string" && project.options.admin_note && (
              <div>
                <h2 className="font-display font-bold text-[20px] text-fg mb-4">Note de l'équipe BYU</h2>
                <div className="card p-6 text-[14px] text-fg-2 whitespace-pre-line leading-relaxed border-violet/30">{project.options.admin_note}</div>
              </div>
            )}

            {project.brief && (
              <div>
                <h2 className="font-display font-bold text-[20px] text-fg mb-4">Brief</h2>
                <div className="card p-6 text-[14px] text-fg-2 whitespace-pre-line leading-relaxed">{project.brief}</div>
              </div>
            )}
          </div>

          <aside className="card p-6 lg:sticky lg:top-24 space-y-5">
            {project.total_price != null ? (
              <div>
                <div className="mono-label">total ttc</div>
                <div className="font-display font-black text-[36px] gradient-text leading-none mt-1">{formatEUR(Number(project.total_price))}</div>
                {project.service_fee != null && (
                  <div className="mt-2 font-mono text-[11px] text-fg-4">dont frais de service {formatEUR(Number(project.service_fee))}</div>
                )}
                {project.eta_days != null && <div className="mt-1 font-mono text-[11px] text-fg-4">délai : {project.eta_days} jours</div>}
              </div>
            ) : (
              <div>
                <div className="mono-label">devis</div>
                <div className="font-display font-bold text-[20px] text-fg mt-1">En préparation</div>
                <p className="text-[13px] text-fg-3 mt-2">Réponse sous 24 h ouvrées.</p>
              </div>
            )}

            {isOwner && project.status === "quoted" && !awaitingWebhook && (
              <PayButton projectId={project.id} label={sp.cancelled ? "Réessayer le paiement →" : "Payer et lancer le projet →"} />
            )}
            {["paid", "building", "delivered"].includes(project.status) && (
              <div className="rounded-byuS border border-teal/30 bg-teal/5 p-3 text-[13px] text-teal">
                🔒 Payé — fonds sécurisés en escrow, libérés à la validation de chaque module.
              </div>
            )}

            <ul className="text-[12px] text-fg-3 space-y-1.5">
              <li>🔒 Paiement sécurisé par Stripe</li>
              <li>🔁 Révisions incluses</li>
              <li>💬 Support humain en moins de 2 h</li>
            </ul>

            {isOwner && ["draft", "quoting", "quoted"].includes(project.status) && (
              <div className="pt-4 border-t border-border"><CancelButton projectId={project.id} /></div>
            )}
          </aside>
        </div>
      </div>
    </section>
  );
}

function Banner({ tone, children }: { tone: "teal" | "amber"; children: React.ReactNode }) {
  return (
    <div role="status" className={clsx("mt-4 rounded-byu border p-4 font-mono text-[13px] flex items-center gap-3",
      tone === "teal" ? "border-teal/30 bg-teal/8 text-teal" : "border-amber/30 bg-amber/5 text-amber")}>
      <span className="live-dot" />{children}
    </div>
  );
}
