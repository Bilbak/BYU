import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { DevProfile, Module, ModuleStatus, Profile } from "@/types/db";
import { formatEUR } from "@/lib/constants";

export const metadata: Metadata = { title: "Espace développeur" };

const STATUS_CLS: Record<ModuleStatus, string> = {
  pending:     "badge-draft",
  offered:     "badge-quoting",
  assigned:    "badge-quoting",
  in_progress: "badge-building",
  submitted:   "badge-paid",
  revision:    "badge-cancelled",
  accepted:    "badge-delivered",
  cancelled:   "badge-cancelled",
};

export default async function DevDashboardPage() {
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/connexion?redirect=/dev");

  const [{ data: profile }, { data: devProfile }] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).maybeSingle<Profile>(),
    supabase.from("dev_profiles").select("*").eq("profile_id", user.id).maybeSingle<DevProfile>(),
  ]);

  if (!devProfile?.kinds?.length) redirect("/dev/onboarding");

  const [{ data: missions }, { data: assigned }, { data: payouts }] = await Promise.all([
    supabase.from("missions").select("id, offered_at, module:modules!missions_module_id_fkey(id,title,kind,price,duration_days,project:projects!modules_project_id_fkey(title))")
      .eq("dev_id", user.id).eq("status", "pending").order("offered_at", { ascending: false }),
    supabase.from("modules").select("*, project:projects!modules_project_id_fkey(title)")
      .eq("assigned_dev_id", user.id).in("status", ["assigned","in_progress","revision","submitted"]).order("assigned_at", { ascending: false }),
    supabase.from("payouts").select("amount, status").eq("dev_id", user.id),
  ]);

  const totalEarned = (payouts ?? []).filter((p: { status: string }) => p.status === "paid")
    .reduce((acc: number, p: { amount: number | null }) => acc + (Number(p.amount) || 0), 0);

  return (
    <section className="min-h-screen pt-24 pb-16 relative">
      <div className="absolute inset-0 grid-bg opacity-10 pointer-events-none" />
      <div className="absolute top-10 right-0 h-[400px] w-[600px] rounded-full bg-violet/8 blur-[120px] pointer-events-none" />

      <div className="container-xl relative">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-border pb-8 mb-10">
          <div>
            <p className="eyebrow mb-3">// dev · dashboard</p>
            <h1 className="font-display font-black text-[clamp(36px,5vw,60px)] text-fg tracking-[-0.02em] leading-none">
              {profile?.display_name ?? "Développeur"}
            </h1>
            <div className="mt-3 flex flex-wrap items-center gap-2 font-mono text-[12px] text-fg-4">
              <span>{user.email}</span>
              <span className="chip-violet">{profile?.role}</span>
              <span className={devProfile?.accepts_missions ? "chip-teal" : "chip"}>
                {devProfile?.accepts_missions ? <><span className="live-dot" /> disponible</> : "indisponible"}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/dev/profile" className="btn-outline text-[13px] py-2 px-4">Profil</Link>
            <Link href="/dev/missions" className="btn-primary text-[13px] py-2 px-4">Mes missions →</Link>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
          {[
            { label: "earnings.total",      value: formatEUR(totalEarned),                      color: "text-violet" },
            { label: "rating.avg",          value: `${Number(devProfile?.rating ?? 0).toFixed(1)} ★`, color: "text-amber" },
            { label: "jobs.done",           value: String(devProfile?.jobs_done ?? 0),           color: "text-teal" },
            { label: "modules.in_progress", value: String((assigned ?? []).length),              color: "text-cyan" },
          ].map((s) => (
            <div key={s.label} className="card p-5">
              <div className="mono-label">{s.label}</div>
              <div className={`mt-2 text-[26px] font-display font-black leading-none ${s.color}`}>{s.value}</div>
            </div>
          ))}
        </div>

        {/* Pending missions */}
        {(missions ?? []).length > 0 && (
          <div className="mb-10">
            <h2 className="font-display font-bold text-[20px] text-fg mb-4">
              Missions en attente <span className="font-mono text-fg-4 text-sm">({missions?.length})</span>
            </h2>
            <div className="card overflow-hidden">
              {(missions as unknown as { id: string; module: { id: string; title: string; kind: string; price: number | null; duration_days: number | null; project: { title: string } | null } | null }[]).slice(0, 3).map((m) => m.module && (
                <div key={m.id} className="flex items-center justify-between gap-4 px-5 py-4 border-b border-border last:border-b-0">
                  <div>
                    <div className="font-semibold text-[14px] text-fg">{m.module.title}</div>
                    <div className="font-mono text-[11px] text-fg-4 mt-0.5">
                      {m.module.project?.title} · <span className="chip-violet text-[9px]">/{m.module.kind}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="font-mono text-[13px] text-fg">{m.module.price ? formatEUR(Number(m.module.price)) : "—"}</span>
                    <Link href="/dev/missions" className="btn-primary text-[12px] py-1.5 px-3">Voir →</Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Quick nav */}
        <div className="grid md:grid-cols-3 gap-4">
          {[
            { href: "/dev/earnings", label: "earnings",  title: "Mes revenus",    desc: "Payouts, en attente et historique." },
            { href: "/dev/reviews",  label: "reviews",   title: "Mes avis",       desc: "Notes et commentaires clients." },
            { href: "/dev/profile",  label: "profile",   title: "Mon profil dev", desc: "Bio, stack, kinds et disponibilité." },
          ].map((l) => (
            <Link key={l.href} href={l.href} className="card card-hover p-5 block">
              <div className="mono-label mb-2">// {l.label}</div>
              <div className="font-display font-bold text-[16px] text-fg">{l.title}</div>
              <p className="mt-1 text-[13px] text-fg-3">{l.desc}</p>
              <div className="mt-3 font-mono text-[11px] text-violet">ouvrir →</div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
