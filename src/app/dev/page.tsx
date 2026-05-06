import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type {
  DevProfile,
  Module,
  ModuleStatus,
  Profile,
} from "@/types/db";
import { formatEUR } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Espace développeur",
  description: "Vos missions, livraisons et revenus — tableau de bord BYU.",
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

type PendingMissionRow = {
  id: string;
  offered_at: string | null;
  module: {
    id: string;
    title: string;
    kind: string;
    price: number | null;
    duration_days: number | null;
    project: { title: string } | null;
  } | null;
};

type AssignedModuleRow = Module & {
  project: { title: string } | null;
};

export default async function DevDashboardPage() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/connexion?redirect=/dev");

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle<Profile>();

  const { data: devProfile } = await supabase
    .from("dev_profiles")
    .select("*")
    .eq("profile_id", user.id)
    .maybeSingle<DevProfile>();

  // Redirige vers onboarding si pas de profil dev ou kinds vide
  if (!devProfile || !devProfile.kinds || devProfile.kinds.length === 0) {
    redirect("/dev/onboarding");
  }

  // Pending missions (join module + project)
  const { data: pendingMissions } = await supabase
    .from("missions")
    .select(
      "id, offered_at, module:modules!missions_module_id_fkey(id, title, kind, price, duration_days, project:projects!modules_project_id_fkey(title))",
    )
    .eq("dev_id", user.id)
    .eq("status", "pending")
    .order("offered_at", { ascending: false });

  const pending = (pendingMissions ?? []) as unknown as PendingMissionRow[];

  // Modules assignés / en cours
  const { data: assignedModules } = await supabase
    .from("modules")
    .select(
      "*, project:projects!modules_project_id_fkey(title)",
    )
    .eq("assigned_dev_id", user.id)
    .in("status", ["assigned", "in_progress", "revision", "submitted"])
    .order("assigned_at", { ascending: false });

  const assigned = (assignedModules ?? []) as unknown as AssignedModuleRow[];

  // Stats : payouts + reviews
  const { data: payouts } = await supabase
    .from("payouts")
    .select("amount, status")
    .eq("dev_id", user.id);

  const totalEarned = (payouts ?? [])
    .filter((p: { status: string }) => p.status === "paid")
    .reduce(
      (acc: number, p: { amount: number | null }) =>
        acc + (Number(p.amount) || 0),
      0,
    );

  const { count: reviewsCount } = await supabase
    .from("reviews")
    .select("id", { count: "exact", head: true })
    .eq("dev_id", user.id);

  const nextMission = pending[0] ?? null;

  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 grid-bg opacity-30 mask-fade-b pointer-events-none" />
      <div className="absolute top-10 right-0 h-[400px] w-[600px] rounded-full bg-violet/10 blur-[120px] pointer-events-none" />

      <div className="container-xl relative pt-14 md:pt-16 pb-20">
        <div className="breadcrumb">
          <Link href="/dev">Dev</Link>
          <span className="sep">/</span>
          <span className="text-fg2">dashboard</span>
        </div>

        <header className="mt-5 flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-border pb-8">
          <div>
            <p className="eyebrow">// dev · dashboard</p>
            <h1 className="h1 mt-4 text-[40px] md:text-[56px]">
              {profile?.display_name ?? "Développeur"}
            </h1>
            <p className="mt-2 text-fg3 font-mono text-[12.5px] flex flex-wrap items-center gap-2">
              <span>{user.email}</span>
              <span className="chip-glow">{profile?.role ?? "dev"}</span>
              <Link
                href="/dev/profile"
                className={
                  devProfile.accepts_missions
                    ? "chip-teal hover:opacity-80"
                    : "chip hover:opacity-80"
                }
                aria-label="Modifier la disponibilité"
              >
                <span className={devProfile.accepts_missions ? "live-dot" : "h-2 w-2 rounded-full bg-fg4"} />
                accepts_missions={String(devProfile.accepts_missions)}
              </Link>
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/dev/missions" className="btn-primary">
              Voir mes missions →
            </Link>
            <Link href="/dev/profile" className="btn-ghost">
              Profil
            </Link>
          </div>
        </header>

        {/* Next mission */}
        {nextMission && nextMission.module && (
          <div className="mt-8 card p-6 md:p-7 relative overflow-hidden border-violet/30 bg-gradient-to-br from-violet/10 to-transparent">
            <div className="absolute -top-10 -right-10 h-48 w-48 rounded-full bg-violet/15 blur-3xl" />
            <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="live-dot" />
                  <span className="mono-label text-violet">
                    // next.mission · pending
                  </span>
                </div>
                <h2 className="mt-3 text-2xl md:text-3xl font-display font-bold text-fg leading-tight">
                  {nextMission.module.title}
                </h2>
                <p className="mt-1 font-mono text-[12px] text-fg3">
                  {nextMission.module.project?.title ?? "Projet"} ·{" "}
                  <span className="chip-glow">/{nextMission.module.kind}</span>
                </p>
                <div className="mt-4 flex flex-wrap gap-4 font-mono text-[12px]">
                  <div>
                    <span className="mono-label block">price</span>
                    <span className="text-fg font-bold text-[14px]">
                      {nextMission.module.price
                        ? formatEUR(Number(nextMission.module.price))
                        : "—"}
                    </span>
                  </div>
                  <div>
                    <span className="mono-label block">eta</span>
                    <span className="text-fg font-bold text-[14px]">
                      {nextMission.module.duration_days ?? "—"} j
                    </span>
                  </div>
                </div>
              </div>
              <Link
                href="/dev/missions"
                className="btn-primary whitespace-nowrap"
              >
                Accepter ou refuser →
              </Link>
            </div>
          </div>
        )}

        {/* Stats grid */}
        <div className="mt-8 grid gap-4 md:grid-cols-4">
          <StatCard
            label="earnings.total"
            value={formatEUR(totalEarned)}
            tone="violet"
          />
          <StatCard
            label="rating.avg"
            value={
              <>
                {Number(devProfile.rating ?? 0).toFixed(1)}
                <span className="text-amber ml-1">★</span>
              </>
            }
            tone="amber"
          />
          <StatCard
            label="jobs.done"
            value={String(devProfile.jobs_done ?? 0)}
            tone="teal"
          />
          <StatCard
            label="modules.in_progress"
            value={String(assigned.length)}
            tone="cyan"
          />
        </div>

        {/* Assigned modules */}
        <div className="mt-12 flex items-end justify-between">
          <h2 className="text-2xl font-display font-bold text-fg">
            Modules en cours{" "}
            <span className="font-mono text-fg4 text-base">
              ({assigned.length})
            </span>
          </h2>
          <Link
            href="/dev/missions"
            className="font-mono text-[12px] text-fg3 hover:text-fg"
          >
            toutes les missions →
          </Link>
        </div>

        {assigned.length === 0 ? (
          <div className="mt-6 card p-10 text-center relative overflow-hidden">
            <div className="absolute inset-0 dots-bg opacity-30 pointer-events-none" />
            <div className="relative">
              <div className="h-14 w-14 mx-auto rounded-byu border border-border bg-elev flex items-center justify-center text-2xl">
                🧩
              </div>
              <p className="mt-4 text-fg text-[15px]">
                Aucun module en cours.
              </p>
              <p className="text-fg3 mt-1 text-[13px] font-mono">
                // assurez-vous que accepts_missions = true
              </p>
            </div>
          </div>
        ) : (
          <div className="mt-6 card overflow-hidden">
            <div className="hidden md:grid grid-cols-[80px_1.4fr_1.6fr_100px_120px_120px] items-center gap-3 px-5 py-2.5 border-b border-border bg-elev/60 font-mono text-[10.5px] uppercase tracking-[0.2em] text-fg4">
              <span>#</span>
              <span>Module</span>
              <span>Projet</span>
              <span>Kind</span>
              <span className="text-right">Price</span>
              <span className="text-right">Status</span>
            </div>
            {assigned.map((m, i) => {
              const cls = MODULE_STATUS_CLS[m.status];
              return (
                <Link
                  key={m.id}
                  href={`/dev/modules/${m.id}`}
                  className="grid grid-cols-[80px_1.4fr_1.6fr_100px_120px_120px] items-center gap-3 px-5 py-3 border-b border-border last:border-b-0 hover:bg-elev/40 transition-colors text-[13px]"
                >
                  <span className="font-mono text-[11px] text-fg4">
                    #{String(i + 1).padStart(3, "0")}
                  </span>
                  <div className="min-w-0">
                    <div className="font-semibold text-fg truncate">
                      {m.title}
                    </div>
                    <div className="text-[10.5px] font-mono text-fg4">
                      {m.duration_days ?? "—"} j
                    </div>
                  </div>
                  <div className="min-w-0 text-fg2 truncate">
                    {m.project?.title ?? "—"}
                  </div>
                  <div>
                    <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-violet/10 border border-violet/30 text-violet uppercase tracking-wider">
                      /{m.kind}
                    </span>
                  </div>
                  <div className="text-right font-mono text-[13px] text-fg">
                    {m.price ? formatEUR(Number(m.price)) : "—"}
                  </div>
                  <div className="text-right">
                    <span
                      className={`inline-flex rounded border px-2 py-0.5 text-[10px] font-mono font-bold tracking-[0.15em] ${cls}`}
                    >
                      {m.status.toUpperCase()}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        {/* Quick nav */}
        <div className="mt-12 grid gap-4 md:grid-cols-3">
          <QuickLink
            href="/dev/earnings"
            label="earnings"
            title="Mes revenus"
            desc="Payouts, en attente et historique."
          />
          <QuickLink
            href="/dev/reviews"
            label="reviews"
            title="Mes avis"
            desc="Notes et commentaires clients."
          />
          <QuickLink
            href="/dev/profile"
            label="profile"
            title="Mon profil dev"
            desc="Bio, stack, kinds et disponibilité."
          />
        </div>

        <p className="mt-8 font-mono text-[11px] text-fg4 text-center">
          // {reviewsCount ?? 0} avis reçus · rating calculé sur la moyenne
        </p>
      </div>
    </section>
  );
}

type StatTone = "violet" | "teal" | "amber" | "cyan";

function StatCard({
  label,
  value,
  tone,
}: {
  label: string;
  value: React.ReactNode;
  tone: StatTone;
}) {
  const toneCls: Record<StatTone, string> = {
    violet: "text-violet",
    teal: "text-teal",
    amber: "text-amber",
    cyan: "text-cyan",
  };
  return (
    <div className="card p-5">
      <div className="mono-label">{label}</div>
      <div
        className={`mt-2 text-[28px] font-display font-black leading-none ${toneCls[tone]}`}
      >
        {value}
      </div>
    </div>
  );
}

function QuickLink({
  href,
  label,
  title,
  desc,
}: {
  href: string;
  label: string;
  title: string;
  desc: string;
}) {
  return (
    <Link href={href} className="card card-hover p-5 block">
      <div className="mono-label">// {label}</div>
      <div className="mt-2 font-display font-bold text-[16px] text-fg">
        {title}
      </div>
      <p className="mt-1 text-[13px] text-fg3">{desc}</p>
      <div className="mt-3 font-mono text-[11px] text-violet">ouvrir →</div>
    </Link>
  );
}
