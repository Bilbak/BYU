import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import RegisterForm from "./RegisterForm";

export const metadata: Metadata = {
  title: "Sign up",
  description: "Rejoignez BYU en 30 secondes.",
};

export default function RegisterPage() {
  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 grid-bg opacity-40 mask-fade-b pointer-events-none" />
      <div className="absolute top-10 left-1/2 -translate-x-1/2 h-[400px] w-[800px] rounded-full bg-violet/15 blur-[100px] pointer-events-none" />

      <div className="container-xl relative pt-16 md:pt-20 pb-20 grid md:grid-cols-2 gap-12 items-start">
        <div>
          <p className="eyebrow">// auth · sign up</p>
          <h1 className="h1 mt-4">
            Créez votre <span className="gradient-text">compte</span>.
          </h1>
          <p className="mt-5 text-[17px] text-fg2 max-w-md">
            Un compte, un projet, un dashboard. 30 secondes pour démarrer.
          </p>

          <ul className="mt-10 space-y-3 text-[14px]">
            {[
              "Devis IA gratuit",
              "Suivi temps-réel des projets",
              "Paiement escrow Stripe",
              "Support humain < 2h",
            ].map((t) => (
              <li key={t} className="flex items-start gap-2 text-fg2">
                <span className="mt-1.5 inline-block h-1.5 w-1.5 rounded-full bg-teal" />
                {t}
              </li>
            ))}
          </ul>

          <div className="mt-10 text-[13.5px] text-fg3">
            Déjà un compte ?{" "}
            <Link
              href="/connexion"
              className="font-semibold text-violet hover:underline"
            >
              Se connecter
            </Link>
          </div>
        </div>

        <Suspense fallback={<div className="card p-8">…</div>}>
          <RegisterForm />
        </Suspense>
      </div>
    </section>
  );
}
