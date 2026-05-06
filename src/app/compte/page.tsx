import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Project, ProjectStatus, Profile } from "@/types/db";
import { formatEUR } from "@/lib/constants";
import DeleteDraftButton from "./DeleteDraftButton";
import StatusFilter from "./StatusFilter";

export const metadata: Metadata = {
  title: "Mon compte",
  description: "Vos projets, vos livraisons, votre espace.",
};

const STATUS_LABEL: Record<ProjectStatus, { label: string; cls: string }> = {
  draft: { label: "DRAFT", cls: "bg-fg4/20 text-fg2 border-fg4/30" },
  quoting: { label: "QUOTING", cls: "bg-violet/10 text-violet border-violet/30" },
  quoted: { label: "QUOTED", cls: "bg-violet/10 text-violet border-violet/30" },
  paid: { label: "PAID", cls: "bg-teal/10 text-teal border-teal/30" },
  building: { label: "BUILDING", cls: "bg-amber/10 text-amber border-amber/30" },
  delivered: { label: "DELIVERED", cls: "bg-teal/10 text-teal border-teal/30" },
  cancelled: { label: "CANCELLED", cls: "bg-rose/10 text-rose border-rose/30" },
};

export default async function ComptePage({
  searchParams,
}: {
  searchParams: Promise<{ welcome?: string; new?: string; status?: string }>;
}) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/connexion?redirect=/compte");

  const sp = await searchParams;

  const [{ data: profile }, { data: projects }] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).maybeSingle<Profile>(),
    supabase
      .from("projects")
      .select("*")
      .eq("client_id", user.id)
      .order("created_at", { ascending: false }),
  ]);

  // Si le user est un dev, redirection vers /dev
  if (profile?.role === "dev") redirect("/dev");

  const list = (projects ?? []) as Project[];

  // Counts par statut (pour les chips de filtre)
  const counts: Record<string, number> = { all: list.length };
  for (const p of list) counts[p.status] = (counts[p.status] ?? 0) + 1;

  const filter = sp.status ?? "all";
  const filtered =
    filter === "all" ? list : list.filter((p) => p.status === filter);

  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 grid-bg opacity-30 mask-fade-b pointer-events-none" />

      <div className="container-xl relative pt-14 md:pt-16 pb-20">
        {sp.welcome && (
          <div className="mb-6 rounded-byu border border-teal/30 bg-teal/10 p-4 flex items-center gap-3 font-mono text-[13px] text-teal">
            <span className="live-dot" />
            <span>
              welcome{profile?.display_name ? `, ${profile.display_name}` : ""} — account created successfully.
            </span>
          </div>
        )}

        {/* Breadcrumb */}
        <div className="breadcrumb mb-4">
          <Link href="/">Accueil</Link>
          <span className="sep">/</span>
          <span className="text-fg2">Mon compte</span>
        </div>

        <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-border pb-8">
          <div>
            <p className="eyebrow">// account · dashboard</p>
            <h1 className="h1 mt-4 text-[40px] md:text-[56px]">
              {profile?.display_name ? `${profile.display_name}` : "Votre espace"}
            </h1>
            <p className="mt-2 text-fg3 font-mono text-[12.5px]">
              {user.email} ·{" "}
              <span className="chip-glow inline-block ml-1">{profile?.role ?? "client"}</span>
            </p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <Link href="/compte/settings" className="btn-ghost">
              Paramètres
            </Link>
            <Link href="/nouveau-projet" className="btn-primary">
              + Nouveau projet
            </Link>
            <form action="/auth/deconnexion" method="post">
              <button type="submit" className="btn-ghost">
                Déconnexion
              </button>
            </form>
          </div>
        </header>

        <div className="mt-10 flex items-end justify-between gap-4 flex-wrap">
          <h2 className="text-2xl font-display font-bold text-fg">
            Mes projets <span className="font-mono text-fg4 text-base">({list.length})</span>
          </h2>
        </div>

        {list.length > 0 && (
          <div className="mt-4">
            <StatusFilter counts={counts} />
          </div>
        )}

        {list.length === 0 ? (
          <div className="mt-6 card p-14 text-center relative overflow-hidden">
            <div className="absolute inset-0 dots-bg opacity-40 pointer-events-none" />
            <div className="relative">
              <div className="h-16 w-16 mx-auto rounded-byu border border-border bg-elev flex items-center justify-center text-3xl">
                📦
              </div>
              <p className="mt-5 text-fg text-lg">Aucun projet pour l'instant.</p>
              <p className="text-fg3 mt-1 text-[14px]">
                Créez votre premier brief — laissez l'IA décomposer.
              </p>
              <Link href="/nouveau-projet" className="btn-primary mt-7 inline-flex">
                Lancer mon premier projet →
              </Link>
            </div>
          </div>
        ) : filtered.length === 0 ? (
          <div className="mt-6 card p-10 text-center">
            <p className="font-mono text-[13px] text-fg3">
              // aucun projet avec ce statut
            </p>
            <p className="mt-2 text-[13px] text-fg4">
              Essayez un autre filtre.
            </p>
          </div>
        ) : (
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {filtered.map((p) => {
              const s = STATUS_LABEL[p.status];
              const isDraft = p.status === "draft";
              return (
                <article key={p.id} className="card card-hover p-6 flex flex-col">
                  <div className="flex items-start justify-between gap-4">
                    <h3 className="font-display font-bold text-[16px] flex-1 min-w-0 break-words text-fg">
                      {p.title}
                    </h3>
                    <span
                      className={`inline-flex rounded border px-2 py-0.5 text-[10px] font-mono font-bold tracking-[0.15em] ${s.cls}`}
                    >
                      {s.label}
                    </span>
                  </div>
                  {p.brief && (
                    <p className="mt-2 text-fg3 text-[13px] line-clamp-2 leading-relaxed">
                      {p.brief}
                    </p>
                  )}
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {(p.detected_kinds ?? []).map((k) => (
                      <span key={k} className="chip-glow">/{k}</span>
                    ))}
                  </div>
                  <div className="mt-5 pt-4 border-t border-border grid grid-cols-3 gap-3 font-mono text-[12px]">
                    <div>
                      <div className="text-fg4 text-[10px] uppercase">total</div>
                      <div className="text-fg font-bold">
                        {p.total_price ? formatEUR(Number(p.total_price)) : "—"}
                      </div>
                    </div>
                    <div>
                      <div className="text-fg4 text-[10px] uppercase">fee 5%</div>
                      <div className="text-fg font-bold">
                        {p.service_fee ? formatEUR(Number(p.service_fee)) : "—"}
                      </div>
                    </div>
                    <div>
                      <div className="text-fg4 text-[10px] uppercase">créé</div>
                      <div className="text-fg font-bold">
                        {new Date(p.created_at).toLocaleDateString("fr-FR", {
                          day: "2-digit",
                          month: "short",
                        })}
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 pt-4 border-t border-border flex items-center justify-between gap-3">
                    {isDraft ? (
                      <DeleteDraftButton projectId={p.id} />
                    ) : (
                      <span className="font-mono text-[11px] text-fg4">
                        id: {p.id.slice(0, 8)}…
                      </span>
                    )}
                    <Link
                      href={`/projets/${p.id}`}
                      className="btn-secondary text-[13px] py-1.5 px-3"
                    >
                      Ouvrir →
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
