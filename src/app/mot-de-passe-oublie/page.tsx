import type { Metadata } from "next";
import ResetForm from "./ResetForm";

export const metadata: Metadata = {
  title: "Mot de passe oublié",
  description: "Recevez un lien pour réinitialiser votre mot de passe BYU.",
};

export default function ForgotPasswordPage() {
  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 grid-bg opacity-40 mask-fade-b pointer-events-none" />
      <div className="absolute top-10 left-1/2 -translate-x-1/2 h-[400px] w-[800px] rounded-full bg-violet/15 blur-[100px] pointer-events-none" />

      <div className="container-xl relative pt-16 md:pt-20 pb-20 grid md:grid-cols-2 gap-12 items-start">
        <div>
          <p className="eyebrow">// auth · recovery</p>
          <h1 className="h1 mt-4">Mot de passe oublié ?</h1>
          <p className="mt-5 text-[17px] text-fg2 max-w-md">
            Entrez votre email. Nous vous enverrons un lien sécurisé pour
            réinitialiser votre mot de passe.
          </p>
          <div className="mt-10 card p-5 bg-violet/5 border-violet/30">
            <p className="text-[13.5px] text-fg2">
              Le lien est valable{" "}
              <span className="font-mono text-violet font-semibold">1 heure</span>.
              Passé ce délai, vous pourrez en demander un nouveau.
            </p>
          </div>
        </div>

        <ResetForm />
      </div>
    </section>
  );
}
