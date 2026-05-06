import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { DevProfile, Profile, Review, ModuleKind } from "@/types/db";
import { SERVICES } from "@/lib/constants";
import ShareProfileButton from "./ShareProfileButton";

type DevRow = DevProfile & {
  profile: Pick<Profile, "display_name" | "avatar_url" | "created_at"> | null;
};

type ReviewRow = Review & {
  client_profile: Pick<Profile, "display_name"> | null;
};

type PageProps = { params: Promise<{ id: string }> };

async function fetchDev(id: string) {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("dev_profiles")
    .select(
      "profile_id, bio, stack, kinds, hourly_rate, rating, jobs_done, accepts_missions, verified_at, created_at, profile:profiles!dev_profiles_profile_id_fkey(display_name, avatar_url, created_at)",
    )
    .eq("profile_id", id)
    .maybeSingle();

  return (data as unknown as DevRow | null) ?? null;
}

async function fetchReviews(devId: string) {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("reviews")
    .select(
      "id, module_id, client_id, dev_id, rating, comment, created_at, client_profile:profiles!reviews_client_id_fkey(display_name)",
    )
    .eq("dev_id", devId)
    .order("created_at", { ascending: false })
    .limit(10);

  return (data as unknown as ReviewRow[]) ?? [];
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { id } = await params;
  const dev = await fetchDev(id);
  if (!dev) return { title: "Profil introuvable" };

  const name = dev.profile?.display_name ?? "Développeur BYU";
  const description =
    (dev.bio ?? "Développeur BYU vérifié, noté et disponible pour vos projets.")
      .slice(0, 158)
      .trim();

  return {
    title: `${name} — Développeur BYU`,
    description,
    openGraph: {
      title: `${name} · Développeur BYU`,
      description,
      type: "profile",
    },
  };
}

export default async function DevProfilePage({ params }: PageProps) {
  const { id } = await params;
  const dev = await fetchDev(id);
  if (!dev) notFound();

  const reviews = await fetchReviews(id);

  const name = dev.profile?.display_name ?? "Développeur BYU";
  const initial = name.trim()[0]?.toUpperCase() ?? "?";
  const rating = Number(dev.rating ?? 0);
  const jobsDone = dev.jobs_done ?? 0;
  const kinds = (dev.kinds ?? []) as ModuleKind[];
  const stack = dev.stack ?? [];

  const memberSince = dev.profile?.created_at
    ? new Date(dev.profile.created_at).toLocaleDateString("fr-FR", {
        month: "long",
        year: "numeric",
      })
    : "—";

  const kindsDetails = kinds
    .map((k) => SERVICES.find((s) => s.kind === k))
    .filter((s): s is (typeof SERVICES)[number] => Boolean(s));

  return (
    <>
      <section className="relative border-b border-border overflow-hidden">
        <div className="absolute inset-0 grid-bg opacity-40 mask-fade-b pointer-events-none" />
        <div className="absolute -top-20 -right-20 h-80 w-80 rounded-full bg-violet/15 blur-3xl pointer-events-none" />
        <div className="container-xl relative pt-14 md:pt-20 pb-10">
          <div className="breadcrumb">
            <Link href="/">Accueil</Link>
            <span className="sep">/</span>
            <Link href="/developpeurs">Développeurs</Link>
            <span className="sep">/</span>
            <span className="text-fg">{name}</span>
          </div>

          <div className="mt-8 flex flex-col md:flex-row md:items-center gap-6 md:gap-10">
            <div className="h-24 w-24 md:h-28 md:w-28 rounded-byu bg-gradient-to-br from-violet/40 to-teal/20 border border-violet/30 flex items-center justify-center text-[44px] md:text-[52px] font-display font-black text-fg shrink-0">
              {initial}
            </div>

            <div className="min-w-0 flex-1">
              <p className="eyebrow">// dev · profile</p>
              <h1 className="mt-3 text-[36px] md:text-[52px] lg:text-[60px] font-display font-bold tracking-tightest2 leading-[1.05] text-fg text-balance">
                {name}
              </h1>
              <p className="mt-3 text-[15px] text-fg3 font-mono">
                Membre depuis {memberSince}
                {dev.verified_at ? " · vérifié" : ""}
                {dev.accepts_missions ? " · disponible" : " · indisponible"}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-2 font-mono text-[11.5px]">
                {kinds.slice(0, 4).map((k) => (
                  <span key={k} className="chip-glow">
                    /{k}
                  </span>
                ))}
                {stack.slice(0, 3).map((s) => (
                  <span key={s} className="chip">
                    {s}
                  </span>
                ))}
                {dev.accepts_missions && (
                  <span className="chip-teal">
                    <span className="live-dot" />
                    accepting missions
                  </span>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 md:gap-4 shrink-0 md:w-[280px]">
              <div className="rounded-byu bg-bg border border-border p-4 text-center">
                <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-fg4">
                  Rating
                </div>
                <div className="mt-1 text-[32px] font-display font-black gradient-text leading-none tabular-nums">
                  {rating.toFixed(1)}
                </div>
                <div className="mt-1 font-mono text-[11px] text-amber">★★★★★</div>
              </div>
              <div className="rounded-byu bg-bg border border-border p-4 text-center">
                <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-fg4">
                  Missions
                </div>
                <div className="mt-1 text-[32px] font-display font-black text-fg leading-none tabular-nums">
                  {jobsDone}
                </div>
                <div className="mt-1 font-mono text-[11px] text-teal">livrées</div>
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href={`/nouveau-projet?dev=${dev.profile_id}`}
              className="btn-primary"
            >
              Lancer un projet avec {name.split(" ")[0]} →
            </Link>
            <ShareProfileButton />
          </div>
        </div>
      </section>

      {/* Bio */}
      <section className="container-xl py-12">
        <div className="grid md:grid-cols-[1fr_320px] gap-8">
          <article className="card p-6 md:p-8">
            <p className="mono-label">/ bio</p>
            <h2 className="mt-3 text-[22px] md:text-[26px] font-display font-bold text-fg">
              À propos
            </h2>
            <p className="mt-4 text-[15px] text-fg2 leading-[1.75] whitespace-pre-line">
              {dev.bio ??
                "Ce développeur n'a pas encore renseigné de bio. Son expérience parle pour lui : rating, stack et missions livrées sont publics ci-dessus."}
            </p>
          </article>

          <aside className="space-y-4">
            {dev.hourly_rate ? (
              <div className="card p-5">
                <p className="mono-label">/ tarif</p>
                <div className="mt-2 text-[24px] font-display font-bold text-fg">
                  {dev.hourly_rate} € <span className="text-fg4 text-[14px] font-mono">/ h indicatif</span>
                </div>
                <p className="mt-2 text-fg3 text-[12.5px]">
                  Tarif module calculé automatiquement selon la complexité.
                </p>
              </div>
            ) : null}

            <div className="card p-5">
              <p className="mono-label">/ dispo</p>
              <div className="mt-3 flex items-center gap-2 font-mono text-[12.5px]">
                <span
                  className={`h-2 w-2 rounded-full ${dev.accepts_missions ? "bg-teal" : "bg-rose"}`}
                />
                {dev.accepts_missions ? "Accepte les missions" : "Actuellement indisponible"}
              </div>
              <p className="mt-3 text-fg3 text-[12.5px]">
                Réponse aux offres sous 60 secondes en moyenne.
              </p>
            </div>
          </aside>
        </div>
      </section>

      {/* Stack */}
      {stack.length > 0 && (
        <section className="container-xl pb-12">
          <div className="card p-6 md:p-8">
            <p className="mono-label">/ stack</p>
            <h2 className="mt-3 text-[22px] md:text-[26px] font-display font-bold text-fg">
              Technologies maîtrisées
            </h2>
            <div className="mt-5 flex flex-wrap gap-2">
              {stack.map((s) => (
                <span
                  key={s}
                  className="font-mono text-[12px] px-3 py-1.5 rounded-byuS bg-elev border border-border text-fg2 hover:border-borderStrong transition-colors"
                >
                  {s}
                </span>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Kinds */}
      {kindsDetails.length > 0 && (
        <section className="container-xl pb-12">
          <p className="eyebrow">// specialities</p>
          <h2 className="h2 mt-4 max-w-2xl">
            Catégories <span className="gradient-text">maîtrisées</span>.
          </h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {kindsDetails.map((k) => (
              <article key={k.kind} className="card card-hover p-5">
                <div className="flex items-start justify-between">
                  <div className="text-3xl">{k.emoji}</div>
                  <span className="chip-glow">/{k.kind}</span>
                </div>
                <h3 className="mt-4 font-display font-bold text-[17px] text-fg">
                  {k.title}
                </h3>
                <p className="mt-1.5 text-fg3 text-[13px] leading-relaxed">
                  {k.subtitle}
                </p>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Reviews */}
      <section className="container-xl pb-12">
        <div className="flex items-end justify-between gap-6 flex-wrap">
          <div>
            <p className="eyebrow">// feedback</p>
            <h2 className="h2 mt-4">
              Retours <span className="gradient-text">clients</span>.
            </h2>
          </div>
          <p className="font-mono text-[11px] text-fg4">
            {reviews.length} review{reviews.length > 1 ? "s" : ""} · {rating.toFixed(1)}★ moyen
          </p>
        </div>

        {reviews.length > 0 ? (
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {reviews.map((r) => (
              <article key={r.id} className="card p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1 font-mono text-[13px]">
                    <span className="text-fg">{Number(r.rating).toFixed(1)}</span>
                    <span className="text-amber">★</span>
                  </div>
                  <span className="font-mono text-[11px] text-fg4">
                    {new Date(r.created_at).toLocaleDateString("fr-FR", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                </div>
                <p className="mt-4 text-[14px] text-fg2 leading-relaxed">
                  {r.comment ?? "Aucun commentaire."}
                </p>
                <div className="mt-5 pt-4 border-t border-border flex items-center gap-2.5">
                  <div className="h-7 w-7 rounded-full bg-violet/15 border border-violet/30 text-violet flex items-center justify-center font-mono text-[12px] font-bold">
                    {r.client_profile?.display_name?.[0]?.toUpperCase() ?? "?"}
                  </div>
                  <div className="font-mono text-[12px] text-fg3">
                    {r.client_profile?.display_name ?? "Client BYU"}
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="mt-8 card p-8 text-center">
            <p className="font-display font-bold text-fg text-[16px]">
              Aucun retour public pour le moment
            </p>
            <p className="mt-1 text-fg3 text-[13.5px]">
              Les retours clients s'affichent ici après validation des missions.
            </p>
          </div>
        )}
      </section>

      {/* Invitez ce dev */}
      <section className="container-xl pb-24">
        <div className="card p-8 md:p-12 relative overflow-hidden">
          <div className="absolute inset-0 grid-bg opacity-30 mask-fade-b pointer-events-none" />
          <div className="absolute -top-20 -right-10 h-64 w-64 rounded-full bg-violet/25 blur-3xl" />
          <div className="absolute -bottom-20 -left-10 h-64 w-64 rounded-full bg-teal/15 blur-3xl" />
          <div className="relative grid md:grid-cols-[1fr_auto] gap-6 items-center">
            <div>
              <p className="eyebrow">// invite</p>
              <h3 className="mt-4 text-[28px] md:text-[36px] font-display font-bold tracking-tightest2 text-fg max-w-xl leading-[1.1]">
                Travailler avec{" "}
                <span className="gradient-text">{name.split(" ")[0]}</span>.
              </h3>
              <p className="mt-3 text-fg2 text-[14.5px] max-w-xl leading-relaxed">
                Lancez un projet en pré-assignant ce développeur. Il sera
                notifié en priorité et aura 5 minutes pour accepter.
              </p>
            </div>
            <div className="flex flex-col gap-3">
              <Link
                href={`/nouveau-projet?dev=${dev.profile_id}`}
                className="btn-primary"
              >
                Lancer un projet →
              </Link>
              <ShareProfileButton />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
