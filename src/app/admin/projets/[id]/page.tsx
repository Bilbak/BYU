import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin, PROJECT_STATUS_UI } from "@/lib/admin";
import { formatDateFR, formatEUR, KIND_LABELS } from "@/lib/constants";
import type { Module, Project } from "@/types/db";
import QuoteEditor from "./QuoteEditor";
import StatusControls from "./StatusControls";

type Payment = { id: string; amount: number; status: string; stripe_payment_intent: string | null; created_at: string };

export default async function AdminProject({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { db } = await requireAdmin({ redirectTo: `/admin/projets/${id}` });

  const [{ data: project }, { data: modules }, { data: payments }] = await Promise.all([
    db.from("projects").select("*, client:profiles!projects_client_id_fkey(id, display_name, phone)").eq("id", id).maybeSingle(),
    db.from("modules").select("*, dev:profiles!modules_assigned_dev_id_fkey(display_name)").eq("project_id", id).order("order_index"),
    db.from("payments").select("id, amount, status, stripe_payment_intent, created_at").eq("project_id", id).order("created_at"),
  ]);
  if (!project) notFound();

  const p = project as Project & { client: { id: string; display_name: string; phone: string | null } | null };
  const mods = (modules ?? []) as (Module & { dev: { display_name: string } | null })[];
  const { data: authUser } = p.client ? await db.auth.admin.getUserById(p.client.id) : { data: null };
  const email = authUser?.user?.email;
  const s = PROJECT_STATUS_UI[p.status];
  const locked = !["draft", "quoting", "quoted"].includes(p.status);
  const note = typeof p.options?.admin_note === "string" ? p.options.admin_note : "";

  return (
    <div className="space-y-6">
      <Link href="/admin/projets" className="font-mono text-[12px] text-fg-4 hover:text-fg-2">← projets</Link>

      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-border pb-6">
        <div className="min-w-0">
          <div className="flex items-center gap-3 flex-wrap mb-2">
            <span className={`badge ${s.cls}`}>{s.label}</span>
            {p.is_custom && <span className="chip text-[10px]">sur mesure</span>}
            {p.rush && <span className="chip text-[10px] text-amber">⚡ express</span>}
          </div>
          <h1 className="font-display font-black text-[clamp(26px,4vw,44px)] text-fg tracking-[-0.02em] leading-none break-words">{p.title}</h1>
          <p className="mt-2 font-mono text-[12px] text-fg-4">
            #{p.id.slice(0, 8)} · créé le {formatDateFR(p.created_at)}
            {p.delivery_date && <> · livraison {formatDateFR(p.delivery_date)}</>}
          </p>
        </div>
        <Link href={`/projets/${p.id}`} className="btn-outline text-[12px] py-1.5 px-3 self-start md:self-auto">Vue client ↗</Link>
      </header>

      <div className="grid lg:grid-cols-[1fr_320px] gap-6 items-start">
        <div className="space-y-6 min-w-0">
          <div className="card p-6">
            <h2 className="mono-label mb-3">brief client</h2>
            <p className="text-[14px] text-fg-2 whitespace-pre-line leading-relaxed">{p.brief || <span className="text-fg-4">— aucun brief —</span>}</p>
          </div>

          <QuoteEditor
            key={`${p.status}-${mods.length}`}
            projectId={p.id}
            locked={locked}
            initialNote={note}
            initial={mods.map((m) => ({
              kind: m.kind, title: m.title, description: m.description ?? "",
              price: Number(m.price ?? 0), duration_days: m.duration_days ?? 1,
            }))}
          />

          {locked && mods.length > 0 && (
            <div className="card p-6">
              <h2 className="mono-label mb-3">suivi des modules</h2>
              <ul className="divide-y divide-border">
                {mods.map((m) => (
                  <li key={m.id} className="py-3 flex items-center gap-3 text-[13px]">
                    <span aria-hidden>{KIND_LABELS[m.kind].emoji}</span>
                    <span className="flex-1 text-fg">{m.code} · {m.title}</span>
                    <span className="font-mono text-fg-3">{m.dev?.display_name ?? "non assigné"}</span>
                    <span className="chip text-[10px]">{m.status}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24">
          <div className="card p-5">
            <h2 className="mono-label mb-3">client</h2>
            <div className="text-fg font-medium">{p.client?.display_name ?? "—"}</div>
            {email && <a href={`mailto:${email}?subject=${encodeURIComponent(`Votre projet BYU : ${p.title}`)}`} className="block font-mono text-[12px] text-violet hover:underline mt-1 break-all">{email}</a>}
            {p.client?.phone && <a href={`tel:${p.client.phone}`} className="block font-mono text-[12px] text-fg-3 mt-1">{p.client.phone}</a>}
          </div>

          <div className="card p-5">
            <h2 className="mono-label mb-3">montant</h2>
            <div className="font-display font-black text-[28px] text-fg leading-none">{p.total_price != null ? formatEUR(Number(p.total_price)) : "—"}</div>
            {p.service_fee != null && <div className="font-mono text-[11px] text-fg-4 mt-1">dont frais {formatEUR(Number(p.service_fee))}</div>}
            {(payments as Payment[] | null)?.map((pay) => (
              <div key={pay.id} className="mt-3 pt-3 border-t border-border font-mono text-[11px] text-fg-3">
                {formatEUR(Number(pay.amount))} · {pay.status} · {formatDateFR(pay.created_at)}
                {pay.stripe_payment_intent && (
                  <a className="block text-violet hover:underline truncate" target="_blank" rel="noreferrer"
                    href={`https://dashboard.stripe.com/payments/${pay.stripe_payment_intent}`}>{pay.stripe_payment_intent} ↗</a>
                )}
              </div>
            ))}
          </div>

          <div className="card p-5">
            <h2 className="mono-label mb-3">actions</h2>
            <StatusControls projectId={p.id} status={p.status} />
          </div>
        </aside>
      </div>
    </div>
  );
}
