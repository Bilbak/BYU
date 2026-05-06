"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import type { ModuleKind } from "@/types/db";
import { SERVICES } from "@/lib/constants";

type Props = {
  userId: string;
  initial: {
    bio: string;
    hourly_rate: number | null;
    kinds: ModuleKind[];
    stack: string[];
  };
};

const STEPS = ["Profil", "Types de missions", "Stack technique"] as const;

export default function OnboardingForm({ userId, initial }: Props) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [bio, setBio] = useState(initial.bio);
  const [hourlyRate, setHourlyRate] = useState<string>(
    initial.hourly_rate != null ? String(initial.hourly_rate) : "",
  );
  const [kinds, setKinds] = useState<ModuleKind[]>(initial.kinds);
  const [stack, setStack] = useState<string[]>(initial.stack);
  const [stackInput, setStackInput] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function toggleKind(k: ModuleKind) {
    setKinds((prev) =>
      prev.includes(k) ? prev.filter((x) => x !== k) : [...prev, k],
    );
  }

  function addTech() {
    const v = stackInput.trim();
    if (!v) return;
    if (stack.includes(v)) {
      setStackInput("");
      return;
    }
    setStack([...stack, v]);
    setStackInput("");
  }

  function removeTech(t: string) {
    setStack(stack.filter((x) => x !== t));
  }

  function next() {
    setErr(null);
    if (step === 0) {
      if (bio.trim().length < 20) {
        setErr("Une bio d'au moins 20 caractères.");
        return;
      }
      if (!hourlyRate || Number(hourlyRate) <= 0) {
        setErr("Un tarif horaire valide (en €).");
        return;
      }
    }
    if (step === 1 && kinds.length === 0) {
      setErr("Sélectionnez au moins un type de mission.");
      return;
    }
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
  }

  function prev() {
    setErr(null);
    setStep((s) => Math.max(s - 1, 0));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    if (stack.length === 0) {
      setErr("Ajoutez au moins une technologie.");
      return;
    }

    startTransition(async () => {
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase.from("dev_profiles").upsert(
        {
          profile_id: userId,
          bio: bio.trim(),
          hourly_rate: Number(hourlyRate),
          kinds,
          stack,
          accepts_missions: true,
        },
        { onConflict: "profile_id" },
      );
      if (error) {
        setErr(error.message);
        return;
      }
      router.push("/dev");
      router.refresh();
    });
  }

  return (
    <form onSubmit={submit} className="card p-6 md:p-8 space-y-6">
      {/* Terminal header */}
      <div className="flex items-center gap-2 pb-3 border-b border-border">
        <span className="h-2 w-2 rounded-full bg-rose/80" />
        <span className="h-2 w-2 rounded-full bg-amber/80" />
        <span className="h-2 w-2 rounded-full bg-teal/80" />
        <span className="ml-2 font-mono text-[11px] text-fg3">
          dev.onboarding · step {step + 1}/{STEPS.length}
        </span>
        <span className="ml-auto chip-glow">{STEPS[step]}</span>
      </div>

      {/* Steps nav */}
      <div className="flex items-center gap-2">
        {STEPS.map((s, i) => (
          <div
            key={s}
            className={`flex-1 h-1.5 rounded-full transition-colors ${
              i <= step ? "bg-violet" : "bg-elev border border-border"
            }`}
          />
        ))}
      </div>

      {/* Step 0 : profil */}
      {step === 0 && (
        <div className="space-y-5">
          <label className="block">
            <span className="block mono-label mb-1.5">dev.bio</span>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={5}
              placeholder="Dev full-stack, 6 ans d'XP. React / Next / Node. Attaché au code propre et aux délais."
              className="input-dark font-mono text-[13px] leading-relaxed"
              required
              minLength={20}
            />
            <p className="mt-1 font-mono text-[11px] text-fg4">
              // {bio.length} caractères · min 20
            </p>
          </label>

          <label className="block">
            <span className="block mono-label mb-1.5">hourly_rate (€/h)</span>
            <input
              type="number"
              min={0}
              step={5}
              value={hourlyRate}
              onChange={(e) => setHourlyRate(e.target.value)}
              placeholder="60"
              className="input-dark"
              required
            />
          </label>
        </div>
      )}

      {/* Step 1 : kinds */}
      {step === 1 && (
        <div className="space-y-4">
          <div>
            <p className="mono-label">dev.kinds</p>
            <p className="mt-1 text-[13px] text-fg3">
              Sélectionnez les types de modules que vous acceptez.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            {SERVICES.map((s) => {
              const active = kinds.includes(s.kind);
              return (
                <label
                  key={s.kind}
                  className={`card p-4 cursor-pointer transition-all ${
                    active
                      ? "border-violet/50 bg-violet/10"
                      : "hover:border-borderStrong"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={active}
                    onChange={() => toggleKind(s.kind)}
                    className="sr-only"
                  />
                  <div className="flex items-start gap-3">
                    <div className="text-2xl leading-none">{s.emoji}</div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-display font-bold text-[14px] text-fg">
                          {s.title}
                        </span>
                        <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-violet/10 border border-violet/30 text-violet uppercase tracking-wider">
                          /{s.kind}
                        </span>
                      </div>
                      <p className="mt-1 text-[12px] text-fg3 line-clamp-1">
                        {s.subtitle}
                      </p>
                    </div>
                    <div
                      className={`h-5 w-5 rounded border flex items-center justify-center shrink-0 ${
                        active
                          ? "bg-violet border-violet text-white"
                          : "border-border bg-elev"
                      }`}
                      aria-hidden
                    >
                      {active ? "✓" : ""}
                    </div>
                  </div>
                </label>
              );
            })}
          </div>
          <p className="font-mono text-[11px] text-fg4">
            // {kinds.length} sélectionné(s)
          </p>
        </div>
      )}

      {/* Step 2 : stack */}
      {step === 2 && (
        <div className="space-y-4">
          <div>
            <p className="mono-label">dev.stack</p>
            <p className="mt-1 text-[13px] text-fg3">
              Listez vos technologies principales (ex: Next.js, Node, Postgres).
            </p>
          </div>

          <div className="flex gap-2">
            <input
              value={stackInput}
              onChange={(e) => setStackInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addTech();
                }
              }}
              placeholder="Next.js, Tailwind, Supabase…"
              className="input-dark flex-1"
            />
            <button
              type="button"
              onClick={addTech}
              className="btn-secondary whitespace-nowrap"
            >
              + ajouter
            </button>
          </div>

          {stack.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {stack.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => removeTech(t)}
                  className="chip hover:border-rose/40 hover:text-rose transition-colors"
                  aria-label={`Retirer ${t}`}
                >
                  {t} ×
                </button>
              ))}
            </div>
          ) : (
            <p className="font-mono text-[11px] text-fg4">
              // vide — ajoutez au moins une techno
            </p>
          )}
        </div>
      )}

      {err && (
        <div className="rounded-byuS bg-rose/10 border border-rose/30 text-rose text-[13px] px-3 py-2 font-mono">
          ✗ {err}
        </div>
      )}

      <div className="flex items-center justify-between gap-4 pt-2 border-t border-border">
        <button
          type="button"
          onClick={prev}
          disabled={step === 0 || isPending}
          className="btn-ghost disabled:opacity-40"
        >
          ← Précédent
        </button>
        {step < STEPS.length - 1 ? (
          <button
            type="button"
            onClick={next}
            className="btn-primary"
            disabled={isPending}
          >
            Suivant →
          </button>
        ) : (
          <button
            type="submit"
            disabled={isPending}
            className="btn-primary disabled:opacity-50"
          >
            {isPending ? "Enregistrement…" : "Terminer →"}
          </button>
        )}
      </div>
    </form>
  );
}
