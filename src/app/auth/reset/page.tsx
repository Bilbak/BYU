import type { Metadata } from "next";
import NewPasswordForm from "./NewPasswordForm";

export const metadata: Metadata = {
  title: "Réinitialiser le mot de passe",
  description: "Définissez un nouveau mot de passe pour votre compte BYU.",
};

export default function ResetPage() {
  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 grid-bg opacity-40 mask-fade-b pointer-events-none" />
      <div className="absolute top-10 left-1/2 -translate-x-1/2 h-[400px] w-[800px] rounded-full bg-violet/15 blur-[100px] pointer-events-none" />

      <div className="container-xl relative pt-16 md:pt-20 pb-20 grid md:grid-cols-2 gap-12 items-start">
        <div>
          <p className="eyebrow">// auth · set_new_password</p>
          <h1 className="h1 mt-4">Nouveau mot de passe</h1>
          <p className="mt-5 text-[17px] text-fg2 max-w-md">
            Choisissez un mot de passe solide. Au moins 6 caractères — on vous
            recommande un mix de lettres, chiffres et symboles.
          </p>
          <div className="mt-10 card p-5 bg-violet/5 border-violet/30">
            <p className="text-[13.5px] text-fg2">
              Une fois validé, vous serez déconnecté puis redirigé vers la page
              de connexion pour vous reconnecter avec votre nouveau mot de passe.
            </p>
          </div>
        </div>

        <NewPasswordForm />
      </div>
    </section>
  );
}
