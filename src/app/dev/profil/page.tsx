import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { DevProfile } from "@/types/db";
import DevProfileForm from "./DevProfileForm";

export const metadata: Metadata = { title: "Mon profil développeur" };

export default async function DevProfilPage() {
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/connexion?redirect=/dev/profil");

  const [{ data: profile }, { data: dev }] = await Promise.all([
    supabase.from("profiles").select("role").eq("id", user.id).maybeSingle(),
    supabase.from("dev_profiles").select("*").eq("profile_id", user.id).maybeSingle<DevProfile>(),
  ]);
  if (profile?.role === "client") redirect("/compte");

  const onboarding = !dev?.kinds?.length;

  return (
    <section className="min-h-screen pt-24 pb-24 relative">
      <div className="absolute inset-0 grid-bg opacity-10 pointer-events-none" />
      <div className="container-xl relative max-w-3xl">
        {!onboarding && <Link href="/dev" className="font-mono text-[12px] text-fg-4 hover:text-fg-2">← tableau de bord</Link>}
        <p className="eyebrow mb-4 mt-4">// dev · {onboarding ? "onboarding" : "profil"}</p>
        <h1 className="font-display font-black text-[clamp(32px,5vw,52px)] text-fg tracking-[-0.02em] leading-none mb-3">
          {onboarding ? <>Bienvenue chez <span className="gradient-text">BYU.</span></> : "Mon profil dev"}
        </h1>
        <p className="text-[15px] text-fg-3 mb-8">
          {onboarding
            ? "Complétez votre profil : notre équipe le vérifie sous 48 h, puis vous recevez vos premières missions."
            : "Ces informations sont visibles par l'équipe BYU et servent à vous proposer les bonnes missions."}
        </p>
        <DevProfileForm
          onboarding={onboarding}
          initial={{
            bio: dev?.bio ?? "",
            kinds: dev?.kinds ?? [],
            stack: dev?.stack ?? [],
            hourly_rate: dev?.hourly_rate ?? null,
            accepts_missions: dev?.accepts_missions ?? true,
            portfolio: dev?.portfolio_url ?? "",
          }}
        />
      </div>
    </section>
  );
}
