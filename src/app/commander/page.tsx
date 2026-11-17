import type { Metadata } from "next";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import OrderWizard from "./OrderWizard";

export const metadata: Metadata = {
  title: "Commander",
  description: "Configurez votre site, app, e-commerce ou projet sur mesure. Prix fixe, paiement sécurisé.",
};

export default async function CommanderPage({ searchParams }: { searchParams: Promise<{ service?: string }> }) {
  const { service } = await searchParams;
  let loggedIn = false;
  try {
    const supabase = await createSupabaseServerClient();
    const { data: { user } } = await supabase.auth.getUser();
    loggedIn = Boolean(user);
  } catch {}

  return (
    <section className="min-h-screen pt-24 pb-24 relative">
      <div className="absolute inset-0 grid-bg opacity-10 pointer-events-none" />
      <div className="absolute top-1/4 right-0 h-[500px] w-[600px] rounded-full bg-violet/8 blur-[140px] pointer-events-none" />
      <div className="container-xl relative">
        <p className="eyebrow mb-4">// commander</p>
        <h1 className="font-display font-black text-[clamp(34px,5vw,56px)] text-fg tracking-[-0.02em] leading-none mb-3">
          Votre projet, <span className="gradient-text">prix fixe.</span>
        </h1>
        <p className="text-[15px] text-fg-3 mb-10 max-w-xl">
          Composez votre commande en 2 minutes. Vous payez en escrow, nos devs livrent, vous validez.
        </p>
        <OrderWizard loggedIn={loggedIn} initialKind={service} />
      </div>
    </section>
  );
}
