import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { DevProfile } from "@/types/db";
import OnboardingForm from "./OnboardingForm";

export const metadata: Metadata = {
  title: "Onboarding développeur",
  description: "Complétez votre profil dev pour recevoir vos premières missions.",
};

export default async function DevOnboardingPage() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/connexion?redirect=/dev/onboarding");

  const { data: devProfile } = await supabase
    .from("dev_profiles")
    .select("*")
    .eq("profile_id", user.id)
    .maybeSingle<DevProfile>();

  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 grid-bg opacity-40 mask-fade-b pointer-events-none" />
      <div className="absolute top-10 left-1/2 -translate-x-1/2 h-[400px] w-[800px] rounded-full bg-violet/15 blur-[100px] pointer-events-none" />

      <div className="container-xl relative pt-14 md:pt-16 pb-20">
        <div className="breadcrumb">
          <Link href="/dev">Dev</Link>
          <span className="sep">/</span>
          <span className="text-fg2">onboarding</span>
        </div>

        <div className="mt-6 max-w-3xl">
          <p className="eyebrow">// dev · onboarding</p>
          <h1 className="h1 mt-4 text-balance">
            Complétez votre <span className="gradient-text">profil dev</span>.
          </h1>
          <p className="mt-5 text-[17px] text-fg2 max-w-xl">
            3 étapes — bio, types de missions, stack technique. Obligatoire pour
            recevoir des offres dans votre inbox.
          </p>
        </div>

        <div className="mt-12 max-w-3xl">
          <OnboardingForm
            userId={user.id}
            initial={{
              bio: devProfile?.bio ?? "",
              hourly_rate: devProfile?.hourly_rate ?? null,
              kinds: devProfile?.kinds ?? [],
              stack: devProfile?.stack ?? [],
            }}
          />
        </div>
      </div>
    </section>
  );
}
