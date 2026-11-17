import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import clsx from "clsx";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { DevProfile, Module, Profile } from "@/types/db";
import { KIND_LABELS, formatEUR, formatRelativeFR } from "@/lib/constants";
import { MissionButtons } from "./DevButtons";
import { DEV_MODULE_STATUS } from "./status";

export const metadata: Metadata = { title: "Espace développeur" };

type MissionRow = {
  id: string;
  offered_at: string;
  module: (Pick<Module, "id" | "title" | "kind" | "price" | "duration_days" | "description"> & { project: { title: string; brief: string | null; rush: boolean } | null }) | null;
};

export default async function DevDashboardPage({ searchParams }: { searchParams: Promise<{ bienvenue?: string }> }) {
  const sp = await searchParams;
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/connexion?redirect=/dev");

  const [{ data: profile }, { data: dev }] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).maybeSingle<Profile>(),
    supabase.from("dev_profiles").select("*").eq("profile_id", user.id).maybeSingle<DevProfile>(),
  ]);
  if (profile?.role === "client") redirect("/compte");
  if (!dev?.kinds?.length) redirect("/dev/profil");

  const [{ data: missions }, { data: modules }, { data: payouts }] = await Promise.all([
    supabase.from("missions")
      .select("id, offered_at, module:modules!missions_module_id_fkey(id, title, kind, price, duration_days, description, project:projects!modules_project_id_fkey(title, brief, rush))")
      .eq("dev_id", user.id).eq("status", "pending").order("offered_at", { ascending: false }),
    supabase.from("modules").select("*, project:projects!modules_project_id_fkey(title, delivery_date)")
      .eq("assigned_dev_id", user.id).order("updated_at", { ascending: false }),
    supabase.from("payouts").select("amount, status").eq("dev_id", user.id),
  ]);

  const mods = (modules ?? []) as (Module & { project: { title: string; delivery_date: string | null } | null })[];
  const active = mods.filter((m) => ["assigned", "in_progress", "revision", "submitted"].includes(m.status));
  const done = mods.filter((m) => m.status === "accepted");
  const offers = ((missions ?? []) as unknown as MissionRow[]).filter((m) => m.module);
  const sum = (s: string) => (payouts ?? []).filter((p) => p.status === s).reduce((a, p) => a + Number(p.amount), 0);
  const verified = Boolean(dev.verified_at);

  return (
    <section className="min-h-screen pt-24 pb-24 relative">
      <div className="absolute inset-0 grid-bg opacity-10 pointer-events-none" />
      <div className="absolute top-10 right-0 h-[400px] w-[600px] rounded-full bg-violet/8 blur-[120px] pointer-events-none" />

      <div className="container-xl relative">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-border pb-8 mb-8">
          <div>
            <p className="eyebrow mb-3">// dev · dashboard</p>
            <h1 className="font-display font-black text-[clamp(34px,5vw,56px)] text-fg tracking-[-0.02em] leading-none">
              {profile?.display_name || "Développeur"}
            </h1>
            <div className="mt-3 flex flex-wrap items-center gap-2 font-mono text-[12px] text-fg-4">
              {verified ? <span className="chip-teal">✓ vérifié</span> : <span className="chip">vérification en cours</span>}
              <span className={dev.accepts_missions ? "chip-teal" : "chip"}>
                {dev.accepts_missions ? <><span className="live-dot" /> disponible</> : "indisponible"}
              </span>
              {dev.kinds.map((k) => <span key={k} className="chip text-[10px]">/{k}</span>)}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/dev/profil" className="btn-outline text-[13px] py-2 px-4">Mon profil</Link>
            <Link href="/dev/versements" className="btn-outline text-[13px] py-2 px-4">Versements</Link>
            <form action="/auth/deconnexion" method="post">
              <button type="submit" className="btn-ghost text-[13px] py-2 px-4">Déconnexion</button>
            </form>
          </div>
        </div>

        {sp.bienvenue && (
          <Notice tone="teal">Profil enregistré ! Notre équipe le vérifie sous 48 h. Vous serez alors notifié de vos premières missions.</Notice>
        )}
        {!verified && !sp.bienvenue && (
          <Notice tone="amber">Votre profil est en cours de vérification. Les missions arriveront ici dès qu'il sera validé.</Notice>
        )}
        {verified && !dev.accepts_missions && (
          <Notice tone="amber">Vous êtes marqué indisponible : vous ne recevez pas de nouvelles missions. <Link href="/dev/profil" className="underline">Modifier</Link></Notice>
        )}

        {sum("pending") > 0 && !dev.stripe_account_id && (
          <Notice tone="amber">Vous avez {formatEUR(sum("pending"))} en attente. <Link href="/dev/versements" className="underline">Activez vos versements</Link> pour les recevoir.</Notice>
        )}

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-10">
          {[
            { label: "Versé", value: formatEUR(sum("paid")), cls: "text-teal" },
            { label: "En attente de versement", value: formatEUR(sum("pending")), cls: "text-amber" },
            { label: "Note moyenne", value: dev.jobs_done ? `${Number(dev.rating).toFixed(1)} ★` : "—", cls: "text-fg" },
            { label: "Modules livrés", value: String(dev.jobs_done), cls: "text-fg" },
          ].map((s) => (
            <div key={s.label} className="card p-5">
              <div className="mono-label">{s.label}</div>
              <div className={clsx("mt-2 text-[24px] font-display font-black leading-none", s.cls)}>{s.value}</div>
            </div>
          ))}
        </div>

        <div className="mb-10">
          <h2 className="font-display font-bold text-[20px] text-fg mb-4 flex items-center gap-3">
            Nouvelles missions
            <span className={offers.length ? "chip-violet text-[11px]" : "chip text-[11px]"}>{offers.length}</span>
          </h2>
          {offers.length === 0 ? (
            <div className="card p-6 text-[14px] text-fg-3">Aucune mission pour l'instant. Elles apparaissent ici dès qu'un client paie un projet dans vos spécialités.</div>
          ) : (
            <ul className="space-y-3">
              {offers.map((m) => (
                <li key={m.id} className="card p-5 flex flex-col md:flex-row md:items-center gap-4">
                  <span className="text-2xl" aria-hidden>{KIND_LABELS[m.module!.kind].emoji}</span>
                  <div className="flex-1 min-w-0">
                    <div className="font-display font-bold text-fg">{m.module!.title}
                      {m.module!.project?.rush && <span className="ml-2 text-amber text-[12px] font-mono">⚡ express</span>}
                    </div>
                    <div className="font-mono text-[11px] text-fg-4 mt-0.5">{m.module!.project?.title} · proposé {formatRelativeFR(m.offered_at)}</div>
                    {m.module!.description && <p className="text-[13px] text-fg-3 mt-2">{m.module!.description}</p>}
                    {m.module!.project?.brief && (
                      <details className="mt-2">
                        <summary className="font-mono text-[11px] text-violet cursor-pointer">voir le brief client</summary>
                        <p className="text-[13px] text-fg-3 mt-2 whitespace-pre-line">{m.module!.project.brief}</p>
                      </details>
                    )}
                  </div>
                  <div className="flex md:flex-col items-center md:items-end gap-3 justify-between">
                    <div className="text-right font-mono">
                      <div className="text-[18px] text-fg">{m.module!.price != null ? formatEUR(Number(m.module!.price)) : "—"}</div>
                      <div className="text-[11px] text-fg-4">{m.module!.duration_days} j</div>
                    </div>
                    <MissionButtons missionId={m.id} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="mb-10">
          <h2 className="font-display font-bold text-[20px] text-fg mb-4">Mes modules en cours <span className="font-mono text-fg-4 text-base">({active.length})</span></h2>
          {active.length === 0 ? (
            <div className="card p-6 text-[14px] text-fg-3">Aucun module en cours.</div>
          ) : <ModuleList mods={active} />}
        </div>

        {done.length > 0 && (
          <div>
            <h2 className="font-display font-bold text-[20px] text-fg mb-4">Historique</h2>
            <ModuleList mods={done} />
          </div>
        )}
      </div>
    </section>
  );
}

function ModuleList({ mods }: { mods: (Module & { project: { title: string; delivery_date: string | null } | null })[] }) {
  return (
    <ul className="space-y-2">
      {mods.map((m) => {
        const st = DEV_MODULE_STATUS[m.status];
        return (
          <li key={m.id}>
            <Link href={`/dev/modules/${m.id}`} className="card card-hover p-4 flex items-center gap-4">
              <span className="text-xl" aria-hidden>{KIND_LABELS[m.kind].emoji}</span>
              <span className="flex-1 min-w-0">
                <span className="block text-fg font-medium truncate">{m.title}</span>
                <span className="block font-mono text-[11px] text-fg-4 truncate">{m.project?.title}</span>
              </span>
              {st && <span className={`badge ${st.cls}`}>{st.label}</span>}
              <span className="font-mono text-[13px] text-fg w-20 text-right">{m.price != null ? formatEUR(Number(m.price)) : "—"}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function Notice({ tone, children }: { tone: "teal" | "amber"; children: React.ReactNode }) {
  return (
    <div role="status" className={clsx("mb-8 rounded-byu border p-4 text-[13px]",
      tone === "teal" ? "border-teal/30 bg-teal/8 text-teal" : "border-amber/30 bg-amber/5 text-amber")}>
      {children}
    </div>
  );
}
