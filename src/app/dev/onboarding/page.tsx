import { redirect } from "next/navigation";

/** Ancienne URL (liens du footer) → le profil sert d'onboarding. */
export default function DevOnboardingRedirect() {
  redirect("/dev/profil");
}
