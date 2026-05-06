"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import type { ModuleKind } from "@/types/db";
import { SERVICES } from "@/lib/constants";

const EXAMPLES = [
  "Je veux un site vitrine + une identité pour mon studio de yoga à Lyon. Je cherche un look zen et premium.",
  "On lance une appli mobile de covoiturage local. iOS + Android, avec paiement intégré et chat.",
  "J'ai besoin d'une landing SaaS pour présenter mon nouveau produit + A/B tests sur 2 variantes de CTA.",
];

function detectKinds(brief: string): ModuleKind[] {
  const text = brief.toLowerCase();
  const kinds: ModuleKind[] = [];
  const map: Record<string, ModuleKind> = {
    "site ": "site",
    vitrine: "site",
    "app mobile": "app",
    appli: "app",
    application: "app",
    landing: "landing",
    "e-commerce": "shop",
    ecommerce: "shop",
    shopify: "shop",
    boutique: "shop",
    dashboard: "dash",
    admin: "dash",
    crm: "dash",
    chatbot: "ai",
    "ia ": "ai",
    " ai ": "ai",
    llm: "ai",
    "identité": "brand",
    logo: "brand",
    branding: "brand",
    api: "api",
    "back-end": "api",
    backend: "api",
  };
  for (const [k, v] of Object.entries(map)) {
    if (text.includes(k) && !kinds.includes(v)) kinds.push(v);
  }
  if (kinds.length === 0) kinds.push("site");
  return kinds;
}

function estimate(kinds: ModuleKind[]) {
  const pick = (k: ModuleKind) => SERVICES.find((s) => s.kind === k)!;
  const total = kinds.reduce((acc, k) => acc + pick(k).priceFrom, 0);
  const etaMax = Math.max(...kinds.map((k) => parseInt(pick(k).etaDays) || 5));
  return { total, etaMax };
}

export default function NewProjectForm({ userId }: { userId: string }) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [brief, setBrief] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const preview = useMemo(() => {
    if (!brief.trim()) return null;
    const kinds = detectKinds(brief);
    const { total, etaMax } = estimate(kinds);
    return { kinds, total, etaMax };
  }, [brief]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setSubmitting(true);

    const supabase = createSupabaseBrowserClient();
    const kinds = detectKinds(brief);
    const { total } = estimate(kinds);
    const serviceFee = Math.round(total * 0.05);

    const { data, error } = await supabase
      .from("projects")
      .insert({
        client_id: userId,
        title: title.trim() || "Projet sans titre",
        brief: brief.trim(),
        detected_kinds: kinds,
        status: "draft",
        total_price: total,
        service_fee: serviceFee,
        currency: "EUR",
      })
      .select("id")
      .single();

    if (error) {
      setErr(error.message);
      setSubmitting(false);
      return;
    }

    router.push(`/compte?new=${data.id}`);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="card p-6 md:p-8 space-y-5">
      <div className="flex items-center gap-2 pb-3 border-b border-border">
        <span className="h-2 w-2 rounded-full bg-rose/80" />
        <span className="h-2 w-2 rounded-full bg-amber/80" />
        <span className="h-2 w-2 rounded-full bg-teal/80" />
        <span className="ml-2 font-mono text-[11px] text-fg3">
          byu://brief/new
        </span>
        <span className="ml-auto chip text-teal border-teal/30 bg-teal/10">
          <span className="live-dot" /> LIVE
        </span>
      </div>

      <label className="block">
        <span className="block mono-label mb-1.5">project.title</span>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Site vitrine Studio Kairos"
          className="input-dark"
        />
      </label>

      <label className="block">
        <span className="block mono-label mb-1.5">project.brief</span>
        <textarea
          value={brief}
          onChange={(e) => setBrief(e.target.value)}
          required
          rows={8}
          placeholder="Décrivez votre projet comme si vous parliez à un ami dev…"
          className="input-dark font-mono text-[13px] leading-relaxed"
        />
        <div className="mt-3 flex flex-wrap gap-2">
          {EXAMPLES.map((ex, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setBrief(ex)}
              className="chip hover:border-violet/40 hover:text-violet transition-colors cursor-pointer"
            >
              example_{i + 1}
            </button>
          ))}
        </div>
      </label>

      {preview && (
        <div className="rounded-byu bg-bg border border-violet/30 p-5 md:p-6 relative overflow-hidden">
          <div className="absolute -top-10 -right-10 h-40 w-40 rounded-full bg-violet/15 blur-2xl" />
          <div className="relative">
            <div className="flex items-center justify-between">
              <span className="mono-label">ai.preview · recomputed_on_submit</span>
              <span className="chip-glow">1.2s</span>
            </div>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {preview.kinds.map((k) => (
                <span key={k} className="chip-glow">/{k}</span>
              ))}
            </div>
            <div className="mt-5 grid grid-cols-2 gap-4">
              <div>
                <div className="mono-label">budget.estimate</div>
                <div className="text-3xl font-display font-black gradient-text leading-none mt-1">
                  ≈ {new Intl.NumberFormat("fr-FR").format(preview.total)} €
                </div>
              </div>
              <div>
                <div className="mono-label">eta.max</div>
                <div className="text-3xl font-display font-black text-fg leading-none mt-1">
                  {preview.etaMax} j
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {err && (
        <div className="rounded-byuS bg-rose/10 border border-rose/30 text-rose text-[13px] px-3 py-2 font-mono">
          ✗ {err}
        </div>
      )}

      <div className="flex items-center justify-between gap-4 pt-2">
        <p className="font-mono text-[11px] text-fg4 max-w-xs">
          // enregistré en brouillon · éditable avant paiement
        </p>
        <button
          type="submit"
          disabled={submitting || brief.trim().length < 10}
          className="btn-primary disabled:opacity-50"
        >
          {submitting ? "Création…" : "Créer le projet →"}
        </button>
      </div>
    </form>
  );
}
