"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import type { ModuleKind } from "@/types/db";
import { SERVICES, KIND_LABELS } from "@/lib/constants";

const EXAMPLES = [
  "Je veux un site vitrine + une identité pour mon studio de yoga à Lyon.",
  "On lance une appli mobile de covoiturage local. iOS + Android, avec paiement intégré.",
  "J'ai besoin d'une landing SaaS pour présenter mon produit + A/B tests.",
];

function detectKinds(brief: string): ModuleKind[] {
  const t = brief.toLowerCase();
  const map: Record<string, ModuleKind> = {
    "site ": "site", vitrine: "site", blog: "site",
    "app mobile": "app", appli: "app", application: "app", ios: "app", android: "app",
    landing: "landing",
    "e-commerce": "shop", ecommerce: "shop", shopify: "shop", boutique: "shop",
    dashboard: "dash", admin: "dash", crm: "dash",
    chatbot: "ai", "ia ": "ai", " ai ": "ai", llm: "ai",
    "identité": "brand", logo: "brand", branding: "brand",
    api: "api", "back-end": "api", backend: "api",
  };
  const kinds: ModuleKind[] = [];
  for (const [k, v] of Object.entries(map)) {
    if (t.includes(k) && !kinds.includes(v)) kinds.push(v);
  }
  return kinds.length ? kinds : ["site"];
}

function estimate(kinds: ModuleKind[]) {
  const pick = (k: ModuleKind) => SERVICES.find((s) => s.kind === k)!;
  const total = kinds.reduce((acc, k) => acc + pick(k).priceFrom, 0);
  const etaMax = Math.max(...kinds.map((k) => Number(pick(k).etaDays)));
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
    return { kinds, ...estimate(kinds) };
  }, [brief]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setSubmitting(true);
    const supabase = createSupabaseBrowserClient();
    const kinds = detectKinds(brief);
    const { total } = estimate(kinds);
    const { data, error } = await supabase
      .from("projects")
      .insert({
        client_id: userId,
        title: title.trim() || "Projet sans titre",
        brief: brief.trim(),
        detected_kinds: kinds,
        status: "draft",
        total_price: total,
        service_fee: Math.round(total * 0.05),
        currency: "EUR",
      })
      .select("id")
      .single();
    if (error) { setErr(error.message); setSubmitting(false); return; }
    router.push(`/compte?new=${data.id}`);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="card p-7 space-y-5">
      <div className="flex items-center gap-2 pb-4 border-b border-border">
        <span className="h-2 w-2 rounded-full bg-rose/70" />
        <span className="h-2 w-2 rounded-full bg-amber/70" />
        <span className="h-2 w-2 rounded-full bg-teal/70" />
        <span className="ml-2 font-mono text-[11px] text-fg-4">byu://brief/new</span>
        <span className="ml-auto chip-teal text-[10px]"><span className="live-dot" /> LIVE</span>
      </div>

      <div>
        <label className="block mono-label mb-2">project.title</label>
        <input value={title} onChange={e => setTitle(e.target.value)}
          placeholder="Site vitrine Studio Kairos" className="input" />
      </div>

      <div>
        <label className="block mono-label mb-2">project.brief</label>
        <textarea value={brief} onChange={e => setBrief(e.target.value)}
          required rows={8} placeholder="Décrivez votre projet comme si vous parliez à un ami dev…"
          className="textarea font-mono text-[13px] leading-relaxed" />
        <div className="mt-3 flex flex-wrap gap-2">
          {EXAMPLES.map((ex, i) => (
            <button key={i} type="button" onClick={() => setBrief(ex)}
              className="chip hover:border-violet/40 hover:text-violet transition-colors text-[10px]">
              example_{i + 1}
            </button>
          ))}
        </div>
      </div>

      {preview && (
        <div className="rounded-byu border border-violet/25 bg-violet-soft/40 p-5 relative overflow-hidden">
          <div className="absolute -top-10 -right-10 h-32 w-32 rounded-full bg-violet/15 blur-2xl" />
          <div className="relative">
            <div className="mono-label mb-3">ai.preview · live</div>
            <div className="flex flex-wrap gap-1.5 mb-4">
              {preview.kinds.map((k) => (
                <span key={k} className="chip-violet text-[10px]">
                  {KIND_LABELS[k].emoji} /{k}
                </span>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="mono-label">budget.estimate</div>
                <div className="text-[28px] font-display font-black gradient-text leading-none mt-1">
                  ≈ {preview.total.toLocaleString("fr-FR")} €
                </div>
              </div>
              <div>
                <div className="mono-label">eta.max</div>
                <div className="text-[28px] font-display font-black text-fg leading-none mt-1">
                  {preview.etaMax} j
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {err && (
        <div className="rounded-byuS border border-rose/30 bg-rose/10 text-rose text-[13px] px-4 py-2.5 font-mono">
          ✗ {err}
        </div>
      )}

      <div className="flex items-center justify-between gap-4 pt-1">
        <p className="font-mono text-[11px] text-fg-4">// brouillon · éditable avant paiement</p>
        <button type="submit" disabled={submitting || brief.trim().length < 10}
          className="btn-primary disabled:opacity-50">
          {submitting ? "Création…" : "Créer le projet →"}
        </button>
      </div>
    </form>
  );
}
