import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import NewProjectForm from "./NewProjectForm";

export const metadata: Metadata = {
  title: "Nouveau projet",
  description: "Décrivez votre projet. Notre IA fait le reste.",
};

export default async function NewProjectPage() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/connexion?redirect=/nouveau-projet");

  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 grid-bg opacity-40 mask-fade-b pointer-events-none" />
      <div className="absolute top-10 right-0 h-[400px] w-[600px] rounded-full bg-violet/15 blur-[100px] pointer-events-none" />

      <div className="container-xl relative pt-16 md:pt-20 pb-20">
        <div className="max-w-3xl">
          <p className="eyebrow">// brief · new</p>
          <h1 className="h1 mt-4 text-balance">
            Décrivez. <span className="gradient-text">On s'occupe du reste.</span>
          </h1>
          <p className="mt-5 text-[17px] text-fg2 max-w-xl">
            Un brief aussi simple qu'un message. Notre IA va le décomposer en
            modules avec prix et délais estimés.
          </p>
        </div>

        <div className="mt-12 grid lg:grid-cols-[1fr_320px] gap-6">
          <NewProjectForm userId={user.id} />
          <aside className="card p-6 h-fit lg:sticky lg:top-24">
            <div className="flex items-center gap-2 pb-3 border-b border-border">
              <span className="live-dot" />
              <span className="mono-label">brief.tips</span>
            </div>
            <ul className="mt-4 space-y-3 text-[13.5px] text-fg2">
              <li className="flex gap-2">
                <span className="text-violet font-mono font-bold">01</span>
                <span>
                  <b className="text-fg">Le contexte</b> — qui vous êtes, audience,
                  marché.
                </span>
              </li>
              <li className="flex gap-2">
                <span className="text-violet font-mono font-bold">02</span>
                <span>
                  <b className="text-fg">L'objectif</b> — ce que vous voulez que ce
                  projet permette.
                </span>
              </li>
              <li className="flex gap-2">
                <span className="text-violet font-mono font-bold">03</span>
                <span>
                  <b className="text-fg">Les références</b> — sites/apps que vous
                  aimez.
                </span>
              </li>
              <li className="flex gap-2">
                <span className="text-violet font-mono font-bold">04</span>
                <span>
                  <b className="text-fg">Les contraintes</b> — budget, deadline, tech.
                </span>
              </li>
            </ul>
          </aside>
        </div>
      </div>
    </section>
  );
}
