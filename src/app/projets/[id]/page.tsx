import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Module, Project, ProjectStatus } from "@/types/db";
import { formatEUR } from "@/lib/constants";
import BriefEditor from "./BriefEditor";
import DeleteProjectButton from "./DeleteProjectButton";
import ModuleRow from "./ModuleRow";
import PayButton from "./PayButton";

export const metadata: Metadata = {
  title: "Détail du projet",
  description: "Suivi de votre projet BYU.",
};

const STATUS_LABEL: Record<ProjectStatus, { label: string; cls: string }> = {
  draft: { label: "DRAFT", cls: "bg-fg4/20 text-fg2 border-fg4/30" },
  quoting: { label: "QUOTING", cls: "bg-violet/10 text-violet border-violet/30" },
  quoted: { label: "QUOTED", cls: "bg-violet/10 text-violet border-violet/30" },
  paid: { label: "PAID", cls: "bg-teal/10 text-teal border-teal/30" },
  building: { label: "BUILDING", cls: "bg-amber/10 text-amber border-amber/30" },
  delivered: { label: "DELIVERED", cls: "bg-teal/10 text-teal border-teal/30" },
  cancelled: { label: "CANCELLED", cls: "bg-rose/10 text-rose border-rose/30" },
};

const PAYMENT_STATUS_CLS: Record<string, string> = {
  pending: "bg-fg4/20 text-fg2 border-fg4/30",
  held: "bg-amber/10 text-amber border-amber/30",
  released: "bg-teal/10 text-teal border-teal/30",
  refunded: "bg-rose/10 text-rose border-rose/30",
  failed: "bg-rose/10 text-rose border-rose/30",
};

type Payment = {
  id: string;
  stripe_payment_intent: string | null;
  status: string;
  amount: number | null;
  currency: string | null;
  created_at: string;
};

type Conversation = {
  id: string;
  title: string | null;
  created_at: string;
  updated_at?: string | null;
};

type Message = {
  id: string;
  conversation_id: string;
  sender_id: string;
  body: string;
  created_at: string;
};

type DevRow = { id: string; display_name: string | null };

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect(`/connexion?redirect=/projets/${id}`);

  // Fetch project
  const { data: project } = await supabase
    .from("projects")
    .select("*")
    .eq("id", id)
    .maybeSingle<Project>();

  if (!project || project.client_id !== user.id) {
    notFound();
  }

  // Fetch modules
  const { data: modulesData } = await supabase
    .from("modules")
    .select("*")
    .eq("project_id", id)
    .order("order_index", { ascending: true });
  const modules = (modulesData ?? []) as Module[];

  // Fetch assigned devs
  const devIds = Array.from(
    new Set(modules.map((m) => m.assigned_dev_id).filter((x): x is string => !!x)),
  );
  let devMap = new Map<string, DevRow>();
  if (devIds.length > 0) {
    const { data: devs } = await supabase
      .from("profiles")
      .select("id, display_name")
      .in("id", devIds);
    devMap = new Map(((devs ?? []) as DevRow[]).map((d) => [d.id, d]));
  }

  // Fetch conversations (may be empty if RLS restricts)
  const { data: convsData } = await supabase
    .from("conversations")
    .select("id, title, created_at")
    .eq("project_id", id)
    .order("created_at", { ascending: false });
  const conversations = (convsData ?? []) as Conversation[];

  // Fetch recent messages (top 20) across these conversations
  let messages: Message[] = [];
  if (conversations.length > 0) {
    const convIds = conversations.map((c) => c.id);
    const { data: msgsData } = await supabase
      .from("messages")
      .select("id, conversation_id, sender_id, body, created_at")
      .in("conversation_id", convIds)
      .order("created_at", { ascending: false })
      .limit(20);
    messages = (msgsData ?? []) as Message[];
  }

  // Fetch payments
  const { data: paymentsData } = await supabase
    .from("payments")
    .select("id, stripe_payment_intent, status, amount, currency, created_at")
    .eq("project_id", id)
    .order("created_at", { ascending: false });
  const payments = (paymentsData ?? []) as Payment[];
  const payment = payments[0] ?? null;

  const s = STATUS_LABEL[project.status];
  const isDraft = project.status === "draft";
  const canPay = project.status === "quoted" || project.status === "draft";

  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 grid-bg opacity-30 mask-fade-b pointer-events-none" />

      <div className="container-xl relative pt-10 md:pt-12 pb-20">
        {/* Breadcrumb */}
        <div className="breadcrumb">
          <Link href="/compte">Mes projets</Link>
          <span className="sep">/</span>
          <span className="text-fg2 truncate max-w-[40ch]">{project.title}</span>
        </div>

        {/* Header */}
        <header className="mt-5 border-b border-border pb-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="min-w-0">
            <p className="eyebrow">// project · detail</p>
            <h1 className="h2 mt-3 text-balance break-words">{project.title}</h1>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <span
                className={`inline-flex rounded border px-2 py-0.5 text-[10px] font-mono font-bold tracking-[0.15em] ${s.cls}`}
              >
                {s.label}
              </span>
              <span className="font-mono text-[12px] text-fg3">
                créé le{" "}
                {new Date(project.created_at).toLocaleDateString("fr-FR", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })}
              </span>
              {(project.detected_kinds ?? []).map((k) => (
                <span key={k} className="chip-glow">
                  /{k}
                </span>
              ))}
            </div>
          </div>

          <div className="shrink-0 rounded-byu border border-border bg-elev/40 p-5 font-mono text-[12.5px] min-w-[260px]">
            <div className="flex justify-between">
              <span className="text-fg3">total</span>
              <span className="text-fg font-bold">
                {project.total_price != null
                  ? formatEUR(Number(project.total_price))
                  : "—"}
              </span>
            </div>
            <div className="mt-1 flex justify-between">
              <span className="text-fg3">fee 5%</span>
              <span className="text-fg">
                {project.service_fee != null
                  ? formatEUR(Number(project.service_fee))
                  : "—"}
              </span>
            </div>
            <div className="mt-1 flex justify-between">
              <span className="text-fg3">currency</span>
              <span className="text-fg">{project.currency}</span>
            </div>
          </div>
        </header>

        <div className="mt-8 grid lg:grid-cols-[1fr_340px] gap-6">
          {/* Left column : Brief + Modules + Messages */}
          <div className="space-y-6">
            {/* Brief */}
            <section className="panel p-6">
              <div className="flex items-center justify-between pb-3 border-b border-border">
                <span className="mono-label">project.brief</span>
                {isDraft && (
                  <span className="chip text-amber border-amber/30 bg-amber/10">
                    editable
                  </span>
                )}
              </div>
              <div className="mt-4">
                {isDraft ? (
                  <BriefEditor
                    projectId={project.id}
                    initialTitle={project.title}
                    initialBrief={project.brief ?? ""}
                  />
                ) : (
                  <div className="whitespace-pre-wrap font-mono text-[13px] leading-relaxed text-fg2">
                    {project.brief || (
                      <span className="text-fg4">// brief vide</span>
                    )}
                  </div>
                )}
              </div>
            </section>

            {/* Modules */}
            <section className="panel p-6">
              <div className="flex items-center justify-between pb-3 border-b border-border">
                <span className="mono-label">project.modules</span>
                <span className="font-mono text-[11px] text-fg4">
                  {modules.length} module{modules.length > 1 ? "s" : ""}
                </span>
              </div>

              {modules.length === 0 ? (
                <div className="mt-4 rounded-byuS border border-dashed border-border bg-bg/40 p-8 text-center">
                  <p className="font-mono text-[13px] text-fg3">
                    // aucun module pour l'instant
                  </p>
                  <p className="mt-2 text-[12.5px] text-fg4">
                    La décomposition IA n'a pas encore généré les modules.
                  </p>
                </div>
              ) : (
                <div className="mt-4 space-y-3">
                  {modules.map((m) => (
                    <ModuleRow
                      key={m.id}
                      module={m}
                      dev={
                        m.assigned_dev_id
                          ? devMap.get(m.assigned_dev_id) ?? null
                          : null
                      }
                    />
                  ))}
                </div>
              )}
            </section>

            {/* Messages */}
            <section className="panel p-6">
              <div className="flex items-center justify-between pb-3 border-b border-border">
                <span className="mono-label">project.messages</span>
                <span className="font-mono text-[11px] text-fg4">
                  {conversations.length} conversation
                  {conversations.length > 1 ? "s" : ""}
                </span>
              </div>

              {conversations.length === 0 ? (
                <div className="mt-4 rounded-byuS border border-dashed border-border bg-bg/40 p-8 text-center">
                  <p className="font-mono text-[13px] text-fg3">
                    // aucune conversation
                  </p>
                  <p className="mt-2 text-[12.5px] text-fg4">
                    Les conversations apparaîtront ici dès que le projet sera
                    assigné.
                  </p>
                </div>
              ) : (
                <ul className="mt-4 space-y-2">
                  {conversations.map((c) => {
                    const preview = messages.find(
                      (m) => m.conversation_id === c.id,
                    );
                    return (
                      <li key={c.id}>
                        <Link
                          href={`/projets/${project.id}/messages/${c.id}`}
                          className="block rounded-byuS border border-border bg-bg/40 p-4 hover:border-borderStrong transition-colors"
                        >
                          <div className="flex items-center justify-between gap-4">
                            <div className="min-w-0 flex-1">
                              <div className="font-mono text-[13px] text-fg truncate">
                                {c.title ?? "Conversation"}
                              </div>
                              {preview && (
                                <div className="mt-1 text-[12px] text-fg3 line-clamp-1">
                                  {preview.body}
                                </div>
                              )}
                            </div>
                            <span className="font-mono text-[11px] text-fg4 shrink-0">
                              {new Date(c.created_at).toLocaleDateString("fr-FR", {
                                day: "2-digit",
                                month: "short",
                              })}
                            </span>
                          </div>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          </div>

          {/* Right column : Payment + Danger */}
          <aside className="space-y-6 lg:sticky lg:top-20 h-fit">
            <section className="panel p-6">
              <div className="flex items-center justify-between pb-3 border-b border-border">
                <span className="mono-label">project.payment</span>
                {payment && (
                  <span
                    className={`inline-flex rounded border px-2 py-0.5 text-[10px] font-mono font-bold tracking-[0.15em] ${
                      PAYMENT_STATUS_CLS[payment.status] ??
                      "bg-fg4/20 text-fg2 border-fg4/30"
                    }`}
                  >
                    {payment.status.toUpperCase()}
                  </span>
                )}
              </div>

              {payment ? (
                <div className="mt-4 font-mono text-[12.5px] space-y-1.5">
                  <div className="flex justify-between">
                    <span className="text-fg3">amount</span>
                    <span className="text-fg font-bold">
                      {payment.amount != null
                        ? formatEUR(Number(payment.amount))
                        : "—"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-fg3">currency</span>
                    <span className="text-fg">{payment.currency ?? "EUR"}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-fg3 shrink-0">intent</span>
                    <span className="text-fg4 text-[11px] truncate" title={payment.stripe_payment_intent ?? ""}>
                      {payment.stripe_payment_intent ?? "—"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-fg3">date</span>
                    <span className="text-fg">
                      {new Date(payment.created_at).toLocaleDateString("fr-FR")}
                    </span>
                  </div>
                  <p className="mt-3 pt-3 border-t border-border text-[11.5px] text-fg4">
                    // fonds en escrow jusqu'à validation des livraisons
                  </p>
                </div>
              ) : canPay ? (
                <div className="mt-4">
                  <p className="text-[13px] text-fg2">
                    Votre devis est prêt. Payez pour lancer l'exécution — les
                    fonds resteront en escrow Stripe jusqu'à validation.
                  </p>
                  <div className="mt-4 rounded-byuS border border-violet/30 bg-violet/5 p-4 font-mono text-[12.5px]">
                    <div className="flex justify-between">
                      <span className="text-fg3">to_pay</span>
                      <span className="text-fg font-bold">
                        {project.total_price != null
                          ? formatEUR(Number(project.total_price))
                          : "—"}
                      </span>
                    </div>
                  </div>
                  <div className="mt-4">
                    <PayButton
                      projectId={project.id}
                      amount={Number(project.total_price ?? 0)}
                    />
                  </div>
                </div>
              ) : (
                <div className="mt-4 rounded-byuS border border-dashed border-border bg-bg/40 p-6 text-center">
                  <p className="font-mono text-[12.5px] text-fg3">
                    // pas de paiement en attente
                  </p>
                </div>
              )}
            </section>

            {isDraft && (
              <section className="panel p-6 border-rose/20">
                <div className="flex items-center gap-2 pb-3 border-b border-border">
                  <span className="h-2 w-2 rounded-full bg-rose/80" />
                  <span className="mono-label text-rose">danger.zone</span>
                </div>
                <p className="mt-4 text-[13px] text-fg2">
                  Ce projet est encore en brouillon. Vous pouvez le supprimer
                  définitivement.
                </p>
                <div className="mt-4">
                  <DeleteProjectButton projectId={project.id} />
                </div>
              </section>
            )}
          </aside>
        </div>
      </div>
    </section>
  );
}
