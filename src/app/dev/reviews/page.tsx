import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Mes avis",
  description: "Notes et commentaires laissés par vos clients.",
};

type ReviewRow = {
  id: string;
  rating: number;
  comment: string | null;
  created_at: string;
  client: { display_name: string | null } | null;
  module: { title: string; kind: string } | null;
};

function Stars({ rating }: { rating: number }) {
  const full = Math.round(rating);
  return (
    <span className="inline-flex items-center gap-0.5 font-mono">
      {[1, 2, 3, 4, 5].map((i) => (
        <span
          key={i}
          className={i <= full ? "text-amber" : "text-fg4"}
          aria-hidden
        >
          ★
        </span>
      ))}
      <span className="sr-only">{rating} sur 5</span>
    </span>
  );
}

export default async function DevReviewsPage() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/connexion?redirect=/dev/reviews");

  const { data, error } = await supabase
    .from("reviews")
    .select(
      "id, rating, comment, created_at, client:profiles!reviews_client_id_fkey(display_name), module:modules!reviews_module_id_fkey(title, kind)",
    )
    .eq("dev_id", user.id)
    .order("created_at", { ascending: false });

  const rows = (data ?? []) as unknown as ReviewRow[];
  const avg =
    rows.length > 0
      ? rows.reduce((acc, r) => acc + Number(r.rating || 0), 0) / rows.length
      : 0;

  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 grid-bg opacity-30 mask-fade-b pointer-events-none" />

      <div className="container-xl relative pt-14 md:pt-16 pb-20">
        <div className="breadcrumb">
          <Link href="/dev">Dev</Link>
          <span className="sep">/</span>
          <span className="text-fg2">reviews</span>
        </div>

        <header className="mt-5 border-b border-border pb-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <p className="eyebrow">// dev · reviews</p>
            <h1 className="h1 mt-4 text-[40px] md:text-[56px]">Mes avis</h1>
            <p className="mt-3 text-fg3 font-mono text-[12.5px]">
              {rows.length} avis reçu(s)
            </p>
          </div>

          <div className="card p-5 text-center min-w-[180px]">
            <div className="mono-label">rating.avg</div>
            <div className="mt-1 text-[44px] font-display font-black gradient-text leading-none">
              {avg.toFixed(1)}
            </div>
            <div className="mt-2">
              <Stars rating={avg} />
            </div>
          </div>
        </header>

        {error && (
          <div className="mt-6 rounded-byuS bg-rose/10 border border-rose/30 text-rose text-[13px] px-3 py-2 font-mono">
            ✗ Impossible de charger vos avis : {error.message}
          </div>
        )}

        {rows.length === 0 ? (
          <div className="mt-10 card p-14 text-center relative overflow-hidden">
            <div className="absolute inset-0 dots-bg opacity-40 pointer-events-none" />
            <div className="relative">
              <div className="h-16 w-16 mx-auto rounded-byu border border-border bg-elev flex items-center justify-center text-3xl">
                ⭐
              </div>
              <p className="mt-5 text-fg text-lg">Aucun avis pour l'instant.</p>
              <p className="text-fg3 mt-1 text-[14px]">
                Vos clients laisseront un avis après chaque module validé.
              </p>
              <Link href="/dev/missions" className="btn-primary mt-7 inline-flex">
                Voir mes missions →
              </Link>
            </div>
          </div>
        ) : (
          <div className="mt-10 grid gap-4 md:grid-cols-2">
            {rows.map((r) => {
              const clientName = r.client?.display_name ?? "Client anonyme";
              const initial = clientName.trim()[0]?.toUpperCase() ?? "?";
              return (
                <article key={r.id} className="card p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="h-9 w-9 rounded-full bg-violet/15 border border-violet/30 text-violet flex items-center justify-center font-bold text-[13px] font-mono shrink-0">
                        {initial}
                      </div>
                      <div className="min-w-0">
                        <div className="font-semibold text-fg truncate">
                          {clientName}
                        </div>
                        <div className="text-[10.5px] font-mono text-fg4">
                          {new Date(r.created_at).toLocaleDateString("fr-FR", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })}
                          {r.module?.kind ? (
                            <>
                              {" · "}
                              <span className="text-violet">
                                /{r.module.kind}
                              </span>
                            </>
                          ) : null}
                        </div>
                      </div>
                    </div>
                    <div className="shrink-0 text-[14px]">
                      <Stars rating={Number(r.rating)} />
                    </div>
                  </div>

                  {r.module?.title && (
                    <div className="mt-3 pt-3 border-t border-border">
                      <span className="mono-label">module</span>
                      <div className="mt-0.5 text-[13px] text-fg2">
                        {r.module.title}
                      </div>
                    </div>
                  )}

                  {r.comment ? (
                    <p className="mt-3 text-[13.5px] text-fg2 leading-relaxed whitespace-pre-wrap">
                      “{r.comment}”
                    </p>
                  ) : (
                    <p className="mt-3 font-mono text-[11.5px] text-fg4">
                      // aucun commentaire
                    </p>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
