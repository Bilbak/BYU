"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import clsx from "clsx";
import type { ModuleKind } from "@/types/db";
import { OFFERS, RUSH, computeQuote, getOffer, type OrderItemInput } from "@/lib/catalog";
import { KIND_LABELS, formatEUR } from "@/lib/constants";
import { createOrder } from "./actions";

const DRAFT_KEY = "byu.order.draft";
const STEPS = ["Prestations", "Options", "Votre projet", "Récapitulatif"] as const;

type Draft = {
  items: OrderItemInput[];
  custom: boolean;
  rush: boolean;
  title: string;
  brief: string;
  step: number;
};

function emptyDraft(initialKind?: string): Draft {
  const offer = initialKind ? getOffer(initialKind) : undefined;
  return {
    items: offer ? [{ kind: offer.kind, tier: offer.tiers[0].id, addons: [] }] : [],
    custom: initialKind === "custom",
    rush: false,
    title: "",
    brief: "",
    step: 0,
  };
}

export default function OrderWizard({ loggedIn, initialKind }: { loggedIn: boolean; initialKind?: string }) {
  const router = useRouter();
  const [d, setD] = useState<Draft>(() => emptyDraft(initialKind));
  const [hydrated, setHydrated] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  // Restaure le brouillon (ex. après inscription), sauf si on arrive avec un service précis.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (raw && !initialKind) setD({ ...emptyDraft(), ...JSON.parse(raw) });
    } catch {}
    setHydrated(true);
  }, [initialKind]);

  useEffect(() => {
    if (!hydrated) return;
    try { localStorage.setItem(DRAFT_KEY, JSON.stringify(d)); } catch {}
  }, [d, hydrated]);

  const quote = useMemo(() => computeQuote(d.items, d.rush && !d.custom), [d.items, d.rush, d.custom]);
  const set = (patch: Partial<Draft>) => setD((prev) => ({ ...prev, ...patch }));

  function toggleKind(kind: ModuleKind) {
    setErr(null);
    const has = d.items.some((i) => i.kind === kind);
    const offer = getOffer(kind)!;
    set({
      custom: false,
      items: has ? d.items.filter((i) => i.kind !== kind) : [...d.items, { kind, tier: offer.tiers[0].id, addons: [] }],
    });
  }

  function updateItem(kind: ModuleKind, patch: Partial<OrderItemInput>) {
    set({ items: d.items.map((i) => (i.kind === kind ? { ...i, ...patch } : i)) });
  }

  const canNext = [
    d.custom || d.items.length > 0,
    true,
    d.title.trim().length >= 3 && (!d.custom || d.brief.trim().length >= 30),
    true,
  ][d.step];

  function next() {
    setErr(null);
    if (!canNext) {
      setErr(
        d.step === 0 ? "Choisissez au moins une prestation."
        : d.custom ? "Donnez un nom au projet et décrivez-le (30 caractères min.)."
        : "Donnez un nom à votre projet.",
      );
      return;
    }
    // Le sur-mesure n'a pas d'options catalogue : on saute l'étape 2.
    set({ step: d.custom && d.step === 0 ? 2 : Math.min(d.step + 1, 3) });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function back() {
    setErr(null);
    set({ step: d.custom && d.step === 2 ? 0 : Math.max(d.step - 1, 0) });
  }

  function submit() {
    setErr(null);
    if (!loggedIn) {
      router.push(`/inscription?redirect=${encodeURIComponent("/commander")}`);
      return;
    }
    // Succès = redirection serveur vers le projet : on vide le brouillon avant,
    // et on le remet si le serveur renvoie une erreur.
    try { localStorage.removeItem(DRAFT_KEY); } catch {}
    startTransition(async () => {
      const res = await createOrder({
        title: d.title, brief: d.brief, items: d.items, rush: d.rush, custom: d.custom,
      });
      if (res && !res.ok) {
        setErr(res.error);
        try { localStorage.setItem(DRAFT_KEY, JSON.stringify(d)); } catch {}
      }
    });
  }

  return (
    <div className="grid lg:grid-cols-[1fr_340px] gap-8 items-start">
      <div className="min-w-0">
        {/* Stepper */}
        <ol className="flex items-center gap-2 mb-8 overflow-x-auto pb-1" aria-label="Étapes">
          {STEPS.map((label, i) => {
            const skipped = d.custom && i === 1;
            return (
              <li key={label} className="flex items-center gap-2 shrink-0">
                <span className={clsx(
                  "h-7 w-7 rounded-full grid place-items-center font-mono text-[11px] border transition-colors",
                  i === d.step ? "bg-violet border-violet text-white"
                  : i < d.step && !skipped ? "border-teal/50 text-teal" : "border-border text-fg-4",
                )}>{i < d.step && !skipped ? "✓" : i + 1}</span>
                <span className={clsx("text-[13px]", i === d.step ? "text-fg" : "text-fg-4", skipped && "line-through")}>{label}</span>
                {i < STEPS.length - 1 && <span className="w-6 h-px bg-border" />}
              </li>
            );
          })}
        </ol>

        {d.step === 0 && (
          <div>
            <h2 className="font-display font-bold text-[22px] text-fg mb-1">Que voulez-vous créer ?</h2>
            <p className="text-fg-3 text-[14px] mb-6">Sélectionnez une ou plusieurs prestations — chaque prestation devient un module confié à un dev spécialisé.</p>
            <div className="grid sm:grid-cols-2 gap-3">
              {OFFERS.map((o) => {
                const on = d.items.some((i) => i.kind === o.kind);
                return (
                  <button key={o.kind} type="button" onClick={() => toggleKind(o.kind)} aria-pressed={on}
                    className={clsx("card p-5 text-left transition-all", on ? "border-violet bg-violet-soft/40" : "hover:border-border-strong")}>
                    <div className="flex items-start justify-between gap-3">
                      <span className="text-2xl" aria-hidden>{KIND_LABELS[o.kind].emoji}</span>
                      <span className={clsx("h-5 w-5 rounded-md border grid place-items-center text-[11px]",
                        on ? "bg-violet border-violet text-white" : "border-border-strong")}>{on ? "✓" : ""}</span>
                    </div>
                    <div className="mt-3 font-display font-bold text-[16px] text-fg">{o.title}</div>
                    <div className="text-[13px] text-fg-3 mt-1">{o.pitch}</div>
                    <div className="mt-3 font-mono text-[12px] text-teal">dès {formatEUR(o.tiers[0].price)} · {o.tiers[0].days} j</div>
                  </button>
                );
              })}
              <button type="button" aria-pressed={d.custom}
                onClick={() => set({ custom: !d.custom, items: [], rush: false })}
                className={clsx("card p-5 text-left sm:col-span-2 transition-all border-dashed",
                  d.custom ? "border-amber bg-amber/5" : "hover:border-border-strong")}>
                <div className="flex items-center gap-3">
                  <span className="text-2xl" aria-hidden>✨</span>
                  <div className="flex-1">
                    <div className="font-display font-bold text-[16px] text-fg">Autre projet / sur mesure</div>
                    <div className="text-[13px] text-fg-3">Jeu, SaaS, marketplace, refonte, maintenance… Décrivez-le, on vous envoie un devis sous 24 h.</div>
                  </div>
                  <span className={clsx("h-5 w-5 rounded-md border grid place-items-center text-[11px]",
                    d.custom ? "bg-amber border-amber text-black" : "border-border-strong")}>{d.custom ? "✓" : ""}</span>
                </div>
              </button>
            </div>
          </div>
        )}

        {d.step === 1 && (
          <div className="space-y-6">
            <div>
              <h2 className="font-display font-bold text-[22px] text-fg mb-1">Configurez chaque prestation</h2>
              <p className="text-fg-3 text-[14px]">Le prix se met à jour en direct. Prix fixe, pas de surprise.</p>
            </div>
            {d.items.map((item) => {
              const o = getOffer(item.kind)!;
              return (
                <section key={o.kind} className="card p-6">
                  <h3 className="font-display font-bold text-[18px] text-fg flex items-center gap-2">
                    <span aria-hidden>{KIND_LABELS[o.kind].emoji}</span>{o.title}
                  </h3>
                  <p className="mt-1 text-[12px] text-fg-4 font-mono">inclus : {o.includes.join(" · ")}</p>

                  <div className="mono-label mt-5 mb-2">formule</div>
                  <div className="grid sm:grid-cols-3 gap-2">
                    {o.tiers.map((t) => (
                      <label key={t.id} className={clsx("rounded-byuS border p-3 cursor-pointer transition-colors",
                        item.tier === t.id ? "border-violet bg-violet-soft/40" : "border-border hover:border-border-strong")}>
                        <input type="radio" className="sr-only" name={`tier-${o.kind}`} checked={item.tier === t.id}
                          onChange={() => updateItem(o.kind, { tier: t.id })} />
                        <div className="text-[14px] font-semibold text-fg">{t.label}</div>
                        <div className="text-[12px] text-fg-3">{t.detail}</div>
                        <div className="mt-2 font-mono text-[12px] text-teal">{formatEUR(t.price)} · {t.days} j</div>
                      </label>
                    ))}
                  </div>

                  {o.addons.length > 0 && (
                    <>
                      <div className="mono-label mt-5 mb-2">options</div>
                      <div className="grid sm:grid-cols-2 gap-2">
                        {o.addons.map((a) => {
                          const on = item.addons.includes(a.id);
                          return (
                            <label key={a.id} className={clsx("rounded-byuS border p-3 cursor-pointer flex gap-3 transition-colors",
                              on ? "border-teal/60 bg-teal/5" : "border-border hover:border-border-strong")}>
                              <input type="checkbox" className="mt-1 accent-[#00D4AA]" checked={on}
                                onChange={() => updateItem(o.kind, {
                                  addons: on ? item.addons.filter((x) => x !== a.id) : [...item.addons, a.id],
                                })} />
                              <span className="flex-1">
                                <span className="block text-[13px] text-fg font-medium">{a.label}</span>
                                {a.detail && <span className="block text-[12px] text-fg-3">{a.detail}</span>}
                              </span>
                              <span className="font-mono text-[12px] text-fg-2 whitespace-nowrap">+{formatEUR(a.price)}</span>
                            </label>
                          );
                        })}
                      </div>
                    </>
                  )}
                </section>
              );
            })}
          </div>
        )}

        {d.step === 2 && (
          <div className="card p-6 space-y-5">
            <div>
              <h2 className="font-display font-bold text-[22px] text-fg mb-1">Parlez-nous de votre projet</h2>
              <p className="text-fg-3 text-[14px]">
                {d.custom ? "Plus c'est précis, plus le devis sera juste." : "Facultatif mais utile : contexte, références, contenus existants."}
              </p>
            </div>
            <div>
              <label htmlFor="title" className="block mono-label mb-2">nom du projet *</label>
              <input id="title" className="input" value={d.title} maxLength={120}
                onChange={(e) => set({ title: e.target.value })} placeholder="Site vitrine Studio Kairos" />
            </div>
            <div>
              <label htmlFor="brief" className="block mono-label mb-2">brief {d.custom && "*"}</label>
              <textarea id="brief" className="textarea text-[14px] leading-relaxed" rows={7} maxLength={5000}
                value={d.brief} onChange={(e) => set({ brief: e.target.value })}
                placeholder="Mon activité, mes objectifs, mes cibles, des sites que j'aime, ce que j'ai déjà (logo, textes, photos)…" />
              <div className="mt-1 text-right font-mono text-[11px] text-fg-4">{d.brief.length}/5000</div>
            </div>
            {!d.custom && (
              <label className={clsx("rounded-byuS border p-4 flex gap-3 cursor-pointer transition-colors",
                d.rush ? "border-amber bg-amber/5" : "border-border hover:border-border-strong")}>
                <input type="checkbox" className="mt-1 accent-[#FFB940]" checked={d.rush} onChange={(e) => set({ rush: e.target.checked })} />
                <span>
                  <span className="block text-[14px] text-fg font-medium">⚡ Livraison express</span>
                  <span className="block text-[12px] text-fg-3">
                    Délai réduit de {Math.round((1 - RUSH.speedup) * 100)} % — supplément de {Math.round(RUSH.rate * 100)} %.
                  </span>
                </span>
              </label>
            )}
          </div>
        )}

        {d.step === 3 && (
          <div className="card p-6">
            <h2 className="font-display font-bold text-[22px] text-fg mb-1">{d.title}</h2>
            {d.brief && <p className="text-fg-3 text-[14px] whitespace-pre-line line-clamp-6">{d.brief}</p>}
            {d.custom ? (
              <div className="mt-6 rounded-byuS border border-amber/40 bg-amber/5 p-4 text-[14px] text-fg-2">
                Projet sur mesure : notre équipe étudie votre brief et vous envoie un <strong className="text-fg">devis détaillé sous 24 h</strong> dans votre espace. Rien à payer maintenant.
              </div>
            ) : (
              <ul className="mt-6 divide-y divide-border border-y border-border">
                {quote.lines.map((l) => (
                  <li key={l.kind} className="py-4 flex gap-4 justify-between">
                    <div>
                      <div className="text-fg font-medium">{KIND_LABELS[l.kind].emoji} {l.title} — {l.tierLabel}</div>
                      {l.addons.length > 0 && <div className="text-[12px] text-fg-3 mt-0.5">+ {l.addons.map((a) => a.label).join(", ")}</div>}
                    </div>
                    <div className="text-right font-mono text-[13px]">
                      <div className="text-fg">{formatEUR(l.price)}</div>
                      <div className="text-fg-4">{l.days} j</div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
            <ul className="mt-6 grid sm:grid-cols-3 gap-3 text-[12px] text-fg-3">
              <li className="rounded-byuS border border-border p-3">🔒 Paiement en escrow : le dev n'est payé qu'à votre validation.</li>
              <li className="rounded-byuS border border-border p-3">🔁 Révisions incluses sur chaque module.</li>
              <li className="rounded-byuS border border-border p-3">📦 Code et droits cédés à 100 %.</li>
            </ul>
          </div>
        )}

        {err && (
          <div role="alert" className="mt-5 rounded-byuS border border-rose/30 bg-rose/10 text-rose text-[13px] px-4 py-2.5 font-mono">✗ {err}</div>
        )}

        <div className="mt-6 flex items-center justify-between gap-3">
          <button type="button" onClick={back} disabled={d.step === 0}
            className="btn-ghost text-[14px] disabled:opacity-30">← Retour</button>
          {d.step < 3 ? (
            <button type="button" onClick={next} className="btn-primary">Continuer →</button>
          ) : (
            <button type="button" onClick={submit} disabled={pending} className="btn-primary disabled:opacity-50">
              {pending ? "Envoi…" : !loggedIn ? "Créer mon compte pour commander →" : d.custom ? "Demander mon devis →" : "Valider la commande →"}
            </button>
          )}
        </div>
      </div>

      {/* Résumé live */}
      <aside className="card p-6 lg:sticky lg:top-24">
        <div className="mono-label mb-4">votre commande</div>
        {d.custom ? (
          <p className="text-[14px] text-fg-2">Projet sur mesure — devis sous 24 h.</p>
        ) : quote.lines.length === 0 ? (
          <p className="text-[14px] text-fg-4">Aucune prestation sélectionnée.</p>
        ) : (
          <>
            <ul className="space-y-2 text-[13px]">
              {quote.lines.map((l) => (
                <li key={l.kind} className="flex justify-between gap-3">
                  <span className="text-fg-2 truncate">{l.title} · {l.tierLabel}</span>
                  <span className="font-mono text-fg">{formatEUR(l.price)}</span>
                </li>
              ))}
              {quote.rushFee > 0 && (
                <li className="flex justify-between gap-3"><span className="text-amber">Express</span><span className="font-mono text-amber">+{formatEUR(quote.rushFee)}</span></li>
              )}
              <li className="flex justify-between gap-3 text-fg-4"><span>Frais de service (5 %)</span><span className="font-mono">{formatEUR(quote.serviceFee)}</span></li>
            </ul>
            <div className="mt-4 pt-4 border-t border-border flex items-end justify-between">
              <div>
                <div className="mono-label">total</div>
                <div className="font-display font-black text-[32px] gradient-text leading-none mt-1">{formatEUR(quote.total)}</div>
              </div>
              <div className="text-right">
                <div className="mono-label">livraison</div>
                <div className="font-display font-black text-[22px] text-fg leading-none mt-1">{quote.days} j</div>
              </div>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
