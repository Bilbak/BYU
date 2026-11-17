import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import NewProjectForm from "./NewProjectForm";

export const metadata: Metadata = { title: "Nouveau projet" };

export default async function NouveauProjetPage() {
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/connexion?redirect=/nouveau-projet");

  return (
    <section className="min-h-screen pt-24 pb-16 relative">
      <div className="absolute inset-0 grid-bg opacity-10 pointer-events-none" />
      <div className="absolute top-1/4 right-0 h-[500px] w-[600px] rounded-full bg-violet/8 blur-[140px] pointer-events-none" />

      <div className="container-xl relative max-w-2xl">
        <p className="eyebrow mb-4">// nouveau · projet</p>
        <h1 className="font-display font-black text-[clamp(36px,5vw,60px)] text-fg tracking-[-0.02em] leading-none mb-3">
          Décrivez votre <span className="gradient-text">projet.</span>
        </h1>
        <p className="text-[15px] text-fg-3 mb-10">
          L'IA décompose automatiquement en modules avec prix et délais estimés.
        </p>
        <NewProjectForm userId={user.id} />
      </div>
    </section>
  );
}
