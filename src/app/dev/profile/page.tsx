import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { DevProfile, Profile } from "@/types/db";
import ProfileForm from "./ProfileForm";

export const metadata: Metadata = {
  title: "Profil développeur",
  description: "Modifiez votre bio, stack, kinds et disponibilité.",
};

export default async function DevProfilePage() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/connexion?redirect=/dev/profile");

  const [{ data: profile }, { data: devProfile }] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).maybeSingle<Profile>(),
    supabase
      .from("dev_profiles")
      .select("*")
      .eq("profile_id", user.id)
      .maybeSingle<DevProfile>(),
  ]);

  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 grid-bg opacity-30 mask-fade-b pointer-events-none" />

      <div className="container-xl relative pt-14 md:pt-16 pb-20">
        <div className="breadcrumb">
          <Link href="/dev">Dev</Link>
          <span className="sep">/</span>
          <span className="text-fg2">profile</span>
        </div>

        <header className="mt-5 border-b border-border pb-8">
          <p className="eyebrow">// dev · profile</p>
          <h1 className="h1 mt-4 text-[40px] md:text-[56px]">
            Mon profil dev
          </h1>
          <p className="mt-3 text-fg3 font-mono text-[12.5px]">
            Visible par les clients et l'IA de matching.
          </p>
        </header>

        <div className="mt-10 grid lg:grid-cols-[1fr_320px] gap-6">
          <ProfileForm
            initial={{
              display_name: profile?.display_name ?? "",
              bio: devProfile?.bio ?? "",
              hourly_rate: devProfile?.hourly_rate ?? null,
              kinds: devProfile?.kinds ?? [],
              stack: devProfile?.stack ?? [],
              accepts_missions: devProfile?.accepts_missions ?? true,
            }}
          />

          <aside className="card p-6 h-fit lg:sticky lg:top-24">
            <div className="flex items-center gap-2 pb-3 border-b border-border">
              <span className="live-dot" />
              <span className="mono-label">profile.stats</span>
            </div>
            <ul className="mt-4 space-y-3 font-mono text-[12.5px]">
              <li className="flex items-center justify-between">
                <span className="text-fg4">rating</span>
                <span className="text-fg">
                  {Number(devProfile?.rating ?? 0).toFixed(1)}{" "}
                  <span className="text-amber">★</span>
                </span>
              </li>
              <li className="flex items-center justify-between">
                <span className="text-fg4">jobs_done</span>
                <span className="text-fg">{devProfile?.jobs_done ?? 0}</span>
              </li>
              <li className="flex items-center justify-between">
                <span className="text-fg4">verified_at</span>
                <span className="text-fg">
                  {devProfile?.verified_at
                    ? new Date(devProfile.verified_at).toLocaleDateString(
                        "fr-FR",
                      )
                    : "—"}
                </span>
              </li>
              <li className="flex items-center justify-between">
                <span className="text-fg4">stripe</span>
                <span className="text-fg">
                  {devProfile?.stripe_account_id ? "connecté" : "—"}
                </span>
              </li>
            </ul>
            <p className="mt-5 font-mono text-[11px] text-fg4">
              // ces métriques sont mises à jour automatiquement.
            </p>
          </aside>
        </div>
      </div>
    </section>
  );
}
