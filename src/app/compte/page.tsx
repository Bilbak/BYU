import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Project, ProjectStatus, Profile } from "@/types/db";
import { formatEUR } from "@/lib/constants";

export const metadata: Metadata = { title: "Mon compte" };

const STATUS_LABEL: Record<ProjectStatus, { label: string; cls: string }> = {
  draft:     { label: "DRAFT",     cls: "badge-draft" },
  quoting:   { label: "QUOTING",   cls: "badge-quoting" },
  quoted:    { label: "QUOTED",    cls: "badge-quoted" },
  paid:      { label: "PAID",      cls: "badge-paid" },
  building:  { label: "BUILDING",  cls: "badge-building" },
  delivered: { label: "DELIVERED", cls: "badge-delivered" },
  cancelled: { label: "CANCELLED", cls: "badge-cancelled" },
};

export default async function ComptePage({
  searchParams,
}: {
  searchParams: Promise<{ welcome?: string; new?: string }>;
}) {
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/connexion?redirect=/compte");

  const sp = await searchParams;

  const [{ data: profile }, { data: projects }] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).maybeSingle<Profile>(),
    supabase.from("projects").select("*").eq("client_id", user.id).order("created_at", { ascending: false }),
  ]);

  if (profile?.role === "dev") redirect("/dev");

  const list = (projects ?? []) as Project[];

  return (
    <section className="min-h-screen pt-24 pb-16 relative">
      <div className="absolute inset-0 grid-bg opacity-10 pointer-events-none" />

      <div className="container-xl relative">
        {sp.welcome && (
          <div className="mb-6 rounded-byu border border-teal/30 bg-teal/8 p-4 flex items-center gap-3 font-mono text-[13px] text-teal">
            <span className="live-dot" />
            welcome{profile?.display_name ? `, ${profile.display_name}` : ""} — compte créé avec succès.
          </div>
        )}

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-border pb-8 mb-10">
          <div>
            <p className="eyebrow mb-3">// account · dashboard</p>
            <h1 className="font-display font-black text-[clamp(36px,5vw,60px)] text-fg tracking-[-0.02em] leading-none">
              {profile?.display_name ?? "Votre espace"}
            </h1>
            <p className="mt-3 font-mono text-[12px] text-fg-4">
              {user.email} · <span className="chip-violet inline-flex ml-1">{profile?.role ?? "client"}</span>
            </p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <form action="/auth/deconnexion" method="post">
              <button type="submit" className="btn-outline text-[13px] py-2 px-4">Déconnexion</button>
            </form>
            {profile?.role === "admin" && (
              <Link href="/admin" className="btn-outline text-[13px] py-2 px-4">Back-office</Link>
            )}
            <Link href="/commander" className="btn-primary text-[13px] py-2 px-4">
              + Nouveau projet
            </Link>
          </div>
        </div>

        <div className="flex items-center justify-between mb-6">
          <h2 className="font-display font-bold text-[22px] text-fg">
            Mes projets <span className="font-mono text-fg-4 text-base">({list.length})</span>
          </h2>
        </div>

        {list.length === 0 ? (
          <div className="card p-16 text-center relative overflow-hidden">
            <div className="absolute inset-0 grid-bg opacity-30 pointer-events-none" />
            <div className="relative">
              <div className="h-16 w-16 mx-auto rounded-byu border border-border bg-elevated flex items-center justify-center text-3xl mb-5">📦</div>
              <p className="text-fg text-[18px] font-display font-bold">Aucun projet pour l'instant.</p>
              <p className="text-fg-3 mt-2 text-[14px]">Créez votre premier brief — laissez l'IA décomposer.</p>
              <Link href="/commander" className="btn-primary mt-8 inline-flex">Lancer mon premier projet →</Link>
            </div>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {list.map((p) => {
              const s = STATUS_LABEL[p.status];
              return (
                <article key={p.id} className="card card-hover p-6 flex flex-col">
                  <div className="flex items-start justify-between gap-4">
                    <h3 className="font-display font-bold text-[16px] flex-1 min-w-0 break-words text-fg">{p.title}</h3>
                    <span className={`badge ${s.cls}`}>{s.label}</span>
                  </div>
                  {p.brief && (
                    <p className="mt-2 text-fg-3 text-[13px] line-clamp-2 leading-relaxed">{p.brief}</p>
                  )}
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {(p.detected_kinds ?? []).map((k) => (
                      <span key={k} className="chip-violet text-[10px]">/{k}</span>
                    ))}
                  </div>
                  <div className="mt-5 pt-4 border-t border-border flex items-center justify-between gap-3">
                    <div className="font-mono text-[12px] text-fg-3">
                      {p.total_price ? formatEUR(Number(p.total_price)) : "—"} · créé le {new Date(p.created_at).toLocaleDateString("fr-FR")}
                    </div>
                    <Link href={`/projets/${p.id}`} className="btn-outline text-[12px] py-1.5 px-3">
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
