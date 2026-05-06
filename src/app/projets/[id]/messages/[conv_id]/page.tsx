import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Messagerie",
  description: "Conversation projet BYU.",
};

export default async function ProjectConversationPage({
  params,
}: {
  params: Promise<{ id: string; conv_id: string }>;
}) {
  const { id, conv_id } = await params;
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect(`/connexion?redirect=/projets/${id}/messages/${conv_id}`);

  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 grid-bg opacity-30 mask-fade-b pointer-events-none" />

      <div className="container-xl relative pt-10 md:pt-12 pb-20">
        <div className="breadcrumb">
          <Link href="/compte">Mes projets</Link>
          <span className="sep">/</span>
          <Link href={`/projets/${id}`}>Projet</Link>
          <span className="sep">/</span>
          <span className="text-fg2">Messagerie</span>
        </div>

        <div className="mt-10 card p-14 text-center relative overflow-hidden">
          <div className="absolute inset-0 dots-bg opacity-40 pointer-events-none" />
          <div className="relative">
            <div className="h-16 w-16 mx-auto rounded-byu border border-border bg-elev flex items-center justify-center text-3xl">
              💬
            </div>
            <p className="mt-5 text-fg text-lg font-display font-bold">
              Messagerie bientôt disponible
            </p>
            <p className="text-fg3 mt-2 text-[14px] max-w-md mx-auto">
              L'interface de conversation temps-réel arrive dans la prochaine
              itération. En attendant, vos échanges se font par email.
            </p>
            <p className="mt-4 font-mono text-[11.5px] text-fg4">
              // conversation_id: {conv_id}
            </p>
            <Link
              href={`/projets/${id}`}
              className="btn-ghost mt-7 inline-flex"
            >
              ← Retour au projet
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
