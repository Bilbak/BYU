import Link from "next/link";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { DevProfile, Profile } from "@/types/db";

type Row = DevProfile & { profile: Pick<Profile, "display_name" | "avatar_url"> | null };

export default async function DevCardLive({ limit = 8 }: { limit?: number }) {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("dev_profiles")
    .select(
      "profile_id, bio, stack, kinds, hourly_rate, rating, jobs_done, accepts_missions, profile:profiles!dev_profiles_profile_id_fkey(display_name, avatar_url)",
    )
    .eq("accepts_missions", true)
    .order("rating", { ascending: false })
    .order("jobs_done", { ascending: false })
    .limit(limit);

  const rows = (data ?? []) as unknown as Row[];

  const fallback = [
    { name: "Yasmine K.", stack: ["Next.js", "React", "Tailwind"], kinds: ["site", "landing", "brand"], rating: 5.0, jobs: 47 },
    { name: "Amir D.", stack: ["Node", "Postgres", "Go"], kinds: ["api", "dash", "shop"], rating: 4.9, jobs: 38 },
    { name: "Léa R.", stack: ["Figma", "Framer", "Motion"], kinds: ["brand", "landing"], rating: 5.0, jobs: 62 },
    { name: "Théo B.", stack: ["React Native", "Swift"], kinds: ["app"], rating: 4.8, jobs: 29 },
    { name: "Naïma S.", stack: ["Python", "LangChain", "OpenAI"], kinds: ["ai", "api"], rating: 4.9, jobs: 21 },
    { name: "Hugo P.", stack: ["Shopify", "Liquid", "JS"], kinds: ["shop"], rating: 4.7, jobs: 17 },
    { name: "Salma B.", stack: ["Vue", "Nuxt"], kinds: ["site", "landing"], rating: 4.9, jobs: 33 },
    { name: "Mathis C.", stack: ["Node", "Prisma", "Stripe"], kinds: ["api", "dash"], rating: 4.8, jobs: 26 },
    { name: "Inès D.", stack: ["Go", "K8s", "Postgres"], kinds: ["api"], rating: 4.9, jobs: 41 },
    { name: "Tom V.", stack: ["Flutter", "Firebase"], kinds: ["app"], rating: 4.7, jobs: 19 },
    { name: "Jade A.", stack: ["Webflow", "GSAP"], kinds: ["site", "landing"], rating: 5.0, jobs: 24 },
    { name: "Omar C.", stack: ["Rust", "WASM", "Next"], kinds: ["api", "dash"], rating: 4.8, jobs: 15 },
    { name: "Paul B.", stack: ["Remix", "Supabase"], kinds: ["site", "dash"], rating: 4.9, jobs: 31 },
    { name: "Zoé M.", stack: ["Figma", "Principle"], kinds: ["brand"], rating: 4.9, jobs: 28 },
    { name: "Reda K.", stack: ["Django", "Postgres", "Redis"], kinds: ["api", "dash"], rating: 4.7, jobs: 22 },
    { name: "Alix F.", stack: ["Shopify", "Liquid", "CSS"], kinds: ["shop", "brand"], rating: 4.8, jobs: 18 },
  ].slice(0, limit);

  const useList =
    rows.length > 0
      ? rows.map((r) => ({
          profile_id: r.profile_id,
          name: r.profile?.display_name ?? "Développeur BYU",
          stack: r.stack ?? [],
          kinds: r.kinds ?? [],
          rating: Number(r.rating ?? 0),
          jobs: r.jobs_done ?? 0,
        }))
      : fallback.map((f) => ({ ...f, profile_id: null as string | null }));

  return (
    <div className="card overflow-hidden">
      {/* Table header */}
      <div className="hidden md:grid grid-cols-[80px_1.2fr_2fr_1fr_90px_80px] items-center gap-3 px-5 py-2.5 border-b border-border bg-elev/60 font-mono text-[10.5px] uppercase tracking-[0.2em] text-fg4">
        <span>#</span>
        <span>Dev</span>
        <span>Stack</span>
        <span>Kinds</span>
        <span className="text-right">Rating</span>
        <span className="text-right">Status</span>
      </div>
      {useList.map((d, i) => (
        <DevRow key={d.profile_id ?? i} i={i + 1} {...d} />
      ))}
    </div>
  );
}

type DevRowProps = {
  i: number;
  profile_id: string | null;
  name: string;
  stack: string[];
  kinds: string[];
  rating: number;
  jobs: number;
};

function DevRow({ i, profile_id, name, stack, kinds, rating, jobs }: DevRowProps) {
  const initial = name.trim()[0]?.toUpperCase() ?? "?";
  const rowContent = (
    <>
      <span className="font-mono text-[11px] text-fg4">
        #{String(i).padStart(3, "0")}
      </span>
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="h-8 w-8 rounded-full bg-violet/15 border border-violet/30 text-violet flex items-center justify-center font-bold text-[13px] font-mono shrink-0">
          {initial}
        </div>
        <div className="min-w-0">
          <div className="font-semibold text-fg truncate group-hover:text-violet transition-colors">
            {name}
          </div>
          <div className="text-[10.5px] font-mono text-fg4">
            {jobs} missions
          </div>
        </div>
      </div>
      <div className="flex flex-wrap gap-1">
        {stack.slice(0, 4).map((s) => (
          <span
            key={s}
            className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-elev border border-border text-fg2"
          >
            {s}
          </span>
        ))}
      </div>
      <div className="flex flex-wrap gap-1">
        {kinds.slice(0, 3).map((k) => (
          <span
            key={k}
            className="font-mono text-[9.5px] px-1.5 py-0.5 rounded bg-violet/10 border border-violet/30 text-violet uppercase tracking-wider"
          >
            {k}
          </span>
        ))}
      </div>
      <div className="text-right font-mono text-[13px] text-fg">
        {rating.toFixed(1)}
        <span className="text-amber ml-0.5">★</span>
      </div>
      <div className="text-right">
        <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-teal">
          <span className="live-dot" />
          live
        </span>
      </div>
    </>
  );

  const baseClass =
    "group grid grid-cols-[80px_1.2fr_2fr_1fr_90px_80px] items-center gap-3 px-5 py-3 border-b border-border last:border-b-0 hover:bg-elev/40 transition-colors text-[13px]";

  if (profile_id) {
    return (
      <Link
        href={`/devs/${profile_id}`}
        className={baseClass + " cursor-pointer"}
        aria-label={`Voir le profil de ${name}`}
      >
        {rowContent}
      </Link>
    );
  }

  return <div className={baseClass}>{rowContent}</div>;
}
