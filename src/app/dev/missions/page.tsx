import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { formatEUR } from "@/lib/constants";
import MissionActions from "./MissionActions";

export const metadata: Metadata = {
  title: "Mes missions",
  description: "Offres en attente et missions acceptées.",
};

type MissionRow = {
  id: string;
  status: string;
  offered_at: string | null;
  accepted_at: string | null;
  expires_at: string | null;
  module: {
    id: string;
    title: string;
    kind: string;
    description: string | null;
    price: number | null;
    duration_days: number | null;
    status: string;
    project: { title: string; brief: string | null } | null;
  } | null;
};

export default async function DevMissionsPage() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/connexion?redirect=/dev/missions");

  const { data, error } = await supabase
    .from("missions")
    .select(
      "id, status, offered_at, accepted_at, expires_at, module:modules!missions_module_id_fkey(id, title, kind, description, price, duration_days, status, project:projects!modules_project_id_fkey(title, brief))",
    )
    .eq("dev_id", user.id)
    .in("status", ["pending", "accepted"])
    .order("offered_at", { ascending: false });

  const rows = (data ?? []) as unknown as MissionRow[];
  const pending = rows.filter((r) => r.status === "pending");
  const accepted = rows.filter((r) => r.status === "accepted");

  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 grid-bg opacity-30 mask-fade-b pointer-events-none" />

      <div className="container-xl relative pt-14 md:pt-16 pb-20">
        <div className="breadcrumb">
          <Link href="/dev">Dev</Link>
          <span className="sep">/</span>
          <span className="text-fg2">missions</span>
        </div>

        <header className="mt-5 border-b border-border pb-8">
          <p className="eyebrow">// dev · missions</p>
          <h1 className="h1 mt-4 text-[40px] md:text-[56px]">Mes missions</h1>
          <p className="mt-3 text-fg3 font-mono text-[12.5px]">
            {pending.length} offre(s) en attente · {accepted.length} mission(s)
            acceptée(s)
          </p>
        </header>

        {error && (
          <div className="mt-6 rounded-byuS bg-rose/10 border border-rose/30 text-rose text-[13px] px-3 py-2 font-mono">
            ✗ Impossible de charger vos missions : {error.message}
          </div>
        )}

        <div className="mt-10 grid lg:grid-cols-2 gap-6">
          {/* Pending */}
          <div>
            <h2 className="text-xl font-display font-bold text-fg flex items-center gap-3">
              <span className="live-dot" />
              Offres en attente
              <span className="font-mono text-fg4 text-sm">
                ({pending.length})
              </span>
            </h2>

            {pending.length === 0 ? (
              <div className="mt-4 card p-8 text-center">
                <div className="h-12 w-12 mx-auto rounded-byu border border-border bg-elev flex items-center justify-center text-xl">
                  📭
                </div>
                <p className="mt-3 text-fg text-[14px]">
                  Pas d'offre en attente.
                </p>
                <p className="mt-1 text-fg3 text-[12px] font-mono">
                  // vous serez notifié dès qu'une mission arrive
                </p>
              </div>
            ) : (
              <div className="mt-4 space-y-4">
                {pending.map((m) => (
                  <PendingCard key={m.id} row={m} />
                ))}
              </div>
            )}
          </div>

          {/* Accepted */}
          <div>
            <h2 className="text-xl font-display font-bold text-fg flex items-center gap-3">
              <span className="h-2 w-2 rounded-full bg-teal" />
              Missions acceptées
              <span className="font-mono text-fg4 text-sm">
                ({accepted.length})
              </span>
            </h2>

            {accepted.length === 0 ? (
              <div className="mt-4 card p-8 text-center">
                <div className="h-12 w-12 mx-auto rounded-byu border border-border bg-elev flex items-center justify-center text-xl">
                  🧩
                </div>
                <p className="mt-3 text-fg text-[14px]">
                  Aucune mission acceptée.
                </p>
                <p className="mt-1 text-fg3 text-[12px] font-mono">
                  // acceptez une offre ci-contre pour démarrer
                </p>
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                {accepted.map((m) => (
                  <AcceptedCard key={m.id} row={m} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function PendingCard({ row }: { row: MissionRow }) {
  if (!row.module) return null;
  const m = row.module;
  return (
    <article className="card card-hover p-5 border-violet/30">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-violet/10 border border-violet/30 text-violet uppercase tracking-wider">
              /{m.kind}
            </span>
            <span className="font-mono text-[11px] text-fg4">
              {m.project?.title ?? "Projet"}
            </span>
          </div>
          <h3 className="mt-2 font-display font-bold text-[16px] text-fg">
            {m.title}
          </h3>
          {m.description && (
            <p className="mt-1 text-[13px] text-fg3 line-clamp-2">
              {m.description}
            </p>
          )}
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-border grid grid-cols-2 gap-3 font-mono text-[12px]">
        <div>
          <div className="text-fg4 text-[10px] uppercase">price</div>
          <div className="text-fg font-bold">
            {m.price ? formatEUR(Number(m.price)) : "—"}
          </div>
        </div>
        <div>
          <div className="text-fg4 text-[10px] uppercase">duration</div>
          <div className="text-fg font-bold">
            {m.duration_days ?? "—"} jours
          </div>
        </div>
      </div>

      <MissionActions
        missionId={row.id}
        offeredAt={row.offered_at}
        expiresAt={row.expires_at}
      />
    </article>
  );
}

function AcceptedCard({ row }: { row: MissionRow }) {
  if (!row.module) return null;
  const m = row.module;
  return (
    <Link
      href={`/dev/modules/${m.id}`}
      className="card card-hover p-4 block"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-violet/10 border border-violet/30 text-violet uppercase tracking-wider">
              /{m.kind}
            </span>
            <span className="font-mono text-[10.5px] text-fg4 truncate">
              {m.project?.title ?? "Projet"}
            </span>
          </div>
          <h3 className="mt-1.5 font-display font-semibold text-[14px] text-fg truncate">
            {m.title}
          </h3>
        </div>
        <div className="shrink-0 flex items-center gap-3">
          <span className="font-mono text-[12px] text-fg">
            {m.price ? formatEUR(Number(m.price)) : "—"}
          </span>
          <span className="font-mono text-[11px] text-violet">→</span>
        </div>
      </div>
    </Link>
  );
}
