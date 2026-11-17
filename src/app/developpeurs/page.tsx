import type { Metadata } from "next";
import Link from "next/link";
import PageShell from "@/components/layout/PageShell";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { KIND_LABELS } from "@/lib/constants";
import type { ModuleKind } from "@/types/db";

export const metadata: Metadata = {
  title: "Les développeurs",
  description: "Le réseau de développeurs, designers et experts IA vérifiés par BYU.",
};
export const revalidate = 600;

type Dev = {
  profile_id: string; bio: string | null; stack: string[]; kinds: ModuleKind[];
  rating: number; jobs_done: number; accepts_missions: boolean;
  profile: { display_name: string; avatar_url: string | null } | null;
};

/** Prénom + initiale : on n'expose pas le nom complet publiquement. */
function publicName(full: string) {
  const [first, ...rest] = full.trim().split(/\s+/);
  return rest.length ? `${first} ${rest[rest.length - 1][0]}.` : first || "Dev BYU";
}

async function loadDevs(): Promise<Dev[]> {
  try {
    // Colonnes publiques uniquement (ni compte Stripe, ni taux horaire).
    const { data } = await createSupabaseAdminClient().from("dev_profiles")
      .select("profile_id, bio, stack, kinds, rating, jobs_done, accepts_missions, profile:profiles!dev_profiles_profile_id_fkey(display_name, avatar_url)")
      .not("verified_at", "is", null)
      .order("jobs_done", { ascending: false })
      .limit(60);
    return (data ?? []) as unknown as Dev[];
  } catch {
    return [];
  }
}

export default async function DevelopersPage() {
  const devs = await loadDevs();
  return (
    <PageShell eyebrow="développeurs" title="Un réseau" accent="vérifié à la main."
      intro="Développeurs, designers et experts IA freelances. Chaque profil est validé par notre équipe avant de recevoir une mission, puis noté par les clients à chaque livraison.">
      {devs.length === 0 ? (
        <div className="card p-10 text-center">
          <p className="font-display font-bold text-[20px] text-fg">Le réseau se constitue.</p>
          <p className="mt-2 text-fg-3">Les premiers profils vérifiés apparaîtront ici très bientôt.</p>
        </div>
      ) : (
        <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {devs.map((d) => {
            const name = publicName(d.profile?.display_name ?? "");
            return (
              <li key={d.profile_id} className="card p-6 flex flex-col">
                <div className="flex items-center gap-3">
                  <div className="h-11 w-11 rounded-full bg-violet-soft border border-violet/30 grid place-items-center font-display font-black text-violet">
                    {name[0]?.toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <div className="font-display font-bold text-fg truncate">{name}</div>
                    <div className="font-mono text-[11px] text-fg-4">
                      {d.jobs_done > 0 ? <>★ {Number(d.rating).toFixed(1)} · {d.jobs_done} mission{d.jobs_done > 1 ? "s" : ""}</> : "nouveau"}
                      {d.accepts_missions && <span className="text-teal"> · dispo</span>}
                    </div>
                  </div>
                </div>
                {d.bio && <p className="mt-4 text-[13px] text-fg-3 line-clamp-3">{d.bio}</p>}
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {d.kinds.map((k) => <span key={k} className="chip-violet text-[10px]">{KIND_LABELS[k].emoji} {KIND_LABELS[k].fr}</span>)}
                </div>
                {d.stack.length > 0 && <div className="mt-3 font-mono text-[11px] text-fg-4">{d.stack.slice(0, 6).join(" · ")}</div>}
              </li>
            );
          })}
        </ul>
      )}

      <div className="mt-14 card p-8 flex flex-col md:flex-row gap-6 items-start md:items-center justify-between border-teal/25">
        <div>
          <h2 className="font-display font-bold text-[22px] text-fg">Vous êtes développeur ?</h2>
          <p className="mt-1 text-fg-3">Missions ciblées sur vos spécialités, prix fixes, paiement garanti à la validation.</p>
        </div>
        <div className="flex gap-3">
          <Link href="/comment-ca-marche#developpeurs" className="btn-ghost">En savoir plus</Link>
          <Link href="/inscription?role=dev" className="btn-primary">Rejoindre BYU →</Link>
        </div>
      </div>
    </PageShell>
  );
}
