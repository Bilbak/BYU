import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Profile } from "@/types/db";
import ProfileForm from "./ProfileForm";

export const metadata: Metadata = {
  title: "Paramètres du compte",
  description: "Modifiez votre profil, mot de passe et préférences.",
};

export default async function SettingsPage() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/connexion?redirect=/compte/settings");

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle<Profile>();

  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 grid-bg opacity-30 mask-fade-b pointer-events-none" />

      <div className="container-xl relative pt-10 md:pt-12 pb-20">
        <div className="breadcrumb">
          <Link href="/compte">Mon compte</Link>
          <span className="sep">/</span>
          <span className="text-fg2">Paramètres</span>
        </div>

        <header className="mt-5 border-b border-border pb-8">
          <p className="eyebrow">// account · settings</p>
          <h1 className="h2 mt-3">Paramètres</h1>
          <p className="mt-3 text-[15px] text-fg2 max-w-xl">
            Gérez votre profil, votre mot de passe et votre compte.
          </p>
        </header>

        <div className="mt-8 grid lg:grid-cols-[1fr_280px] gap-6">
          <ProfileForm email={user.email ?? ""} profile={profile ?? null} />

          <aside className="card p-6 h-fit lg:sticky lg:top-20">
            <div className="flex items-center gap-2 pb-3 border-b border-border">
              <span className="live-dot" />
              <span className="mono-label">account.meta</span>
            </div>
            <dl className="mt-4 space-y-2 font-mono text-[12.5px]">
              <div className="flex justify-between">
                <dt className="text-fg3">role</dt>
                <dd className="text-fg">{profile?.role ?? "client"}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-fg3">locale</dt>
                <dd className="text-fg">{profile?.locale ?? "fr"}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-fg3">created</dt>
                <dd className="text-fg">
                  {profile?.created_at
                    ? new Date(profile.created_at).toLocaleDateString("fr-FR")
                    : "—"}
                </dd>
              </div>
            </dl>
          </aside>
        </div>
      </div>
    </section>
  );
}
