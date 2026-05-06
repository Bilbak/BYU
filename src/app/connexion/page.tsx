import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import LoginForm from "./LoginForm";

export const metadata: Metadata = {
  title: "Connexion",
  description: "Connectez-vous à votre espace BYU.",
};

export default function LoginPage() {
  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 grid-bg opacity-40 mask-fade-b pointer-events-none" />
      <div className="absolute top-10 left-1/2 -translate-x-1/2 h-[400px] w-[800px] rounded-full bg-violet/15 blur-[100px] pointer-events-none" />

      <div className="container-xl relative pt-16 md:pt-20 pb-20 grid md:grid-cols-2 gap-12 items-start">
        <div>
          <p className="eyebrow">// auth · sign in</p>
          <h1 className="h1 mt-4">Bon retour.</h1>
          <p className="mt-5 text-[17px] text-fg2 max-w-md">
            Connectez-vous pour suivre vos projets, valider les livraisons et
            échanger avec les développeurs.
          </p>
          <div className="mt-10 card p-5 bg-violet/5 border-violet/30">
            <p className="text-[13.5px] text-fg2">
              Pas encore de compte ?{" "}
              <Link
                href="/inscription"
                className="font-semibold text-violet hover:underline"
              >
                Créez-en un en 30 secondes →
              </Link>
            </p>
          </div>
        </div>

        <Suspense fallback={<div className="card p-8">…</div>}>
          <LoginForm />
        </Suspense>
      </div>
    </section>
  );
}
