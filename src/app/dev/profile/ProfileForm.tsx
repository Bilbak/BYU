"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import type { ModuleKind } from "@/types/db";
import { SERVICES } from "@/lib/constants";
import { updateDevProfile } from "../actions";

type Props = {
  initial: {
    display_name: string;
    bio: string;
    hourly_rate: number | null;
    kinds: ModuleKind[];
    stack: string[];
    accepts_missions: boolean;
  };
};

export default function ProfileForm({ initial }: Props) {
  const router = useRouter();
  const [displayName, setDisplayName] = useState(initial.display_name);
  const [bio, setBio] = useState(initial.bio);
  const [hourlyRate, setHourlyRate] = useState<string>(
    initial.hourly_rate != null ? String(initial.hourly_rate) : "",
  );
  const [kinds, setKinds] = useState<ModuleKind[]>(initial.kinds);
  const [stack, setStack] = useState<string[]>(initial.stack);
  const [stackInput, setStackInput] = useState("");
  const [acceptsMissions, setAcceptsMissions] = useState(
    initial.accepts_missions,
  );

  const [err, setErr] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function toggleKind(k: ModuleKind) {
    setKinds((prev) =>
      prev.includes(k) ? prev.filter((x) => x !== k) : [...prev, k],
    );
  }
  function addTech() {
    const v = stackInput.trim();
    if (!v) return;
    if (stack.includes(v)) return setStackInput("");
    setStack([...stack, v]);
    setStackInput("");
  }
  function removeTech(t: string) {
    setStack(stack.filter((x) => x !== t));
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setToast(null);

    startTransition(async () => {
      const res = await updateDevProfile({
        display_name: displayName.trim(),
        bio: bio.trim(),
        hourly_rate: hourlyRate ? Number(hourlyRate) : null,
        kinds,
        stack,
        accepts_missions: acceptsMissions,
      });
      if (!res.ok) {
        setErr(res.error ?? "Une erreur est survenue.");
        return;
      }
      setToast("Profil mis à jour.");
      router.refresh();
      setTimeout(() => setToast(null), 3000);
    });
  }

  return (
    <form onSubmit={submit} className="card p-6 md:p-8 space-y-6">
      <div className="flex items-center gap-2 pb-3 border-b border-border">
        <span className="h-2 w-2 rounded-full bg-rose/80" />
        <span className="h-2 w-2 rounded-full bg-amber/80" />
        <span className="h-2 w-2 rounded-full bg-teal/80" />
        <span className="ml-2 font-mono text-[11px] text-fg3">
          dev.profile · edit
        </span>
        <label className="ml-auto flex items-center gap-2 cursor-pointer">
          <span className="mono-label">accepts_missions</span>
          <span
            className={`relative inline-flex h-6 w-11 items-center rounded-full border transition-colors ${
              acceptsMissions
                ? "bg-teal/20 border-teal/40"
                : "bg-elev border-border"
            }`}
          >
            <input
              type="checkbox"
              checked={acceptsMissions}
              onChange={(e) => setAcceptsMissions(e.target.checked)}
              className="sr-only"
            />
            <span
              className={`inline-block h-5 w-5 rounded-full transition-transform ${
                acceptsMissions
                  ? "bg-teal translate-x-5"
                  : "bg-fg4 translate-x-0.5"
              }`}
            />
          </span>
        </label>
      </div>

      <label className="block">
        <span className="block mono-label mb-1.5">display_name</span>
        <input
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          placeholder="Yasmine K."
          className="input-dark"
          required
          minLength={2}
        />
      </label>

      <label className="block">
        <span className="block mono-label mb-1.5">dev.bio</span>
        <textarea
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          rows={5}
          placeholder="Présentation courte, spécialités, années d'XP…"
          className="input-dark font-mono text-[13px] leading-relaxed"
        />
        <p className="mt-1 font-mono text-[11px] text-fg4">
          // {bio.length} caractères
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
        />
      </label>

      <div>
        <span className="block mono-label mb-2">dev.kinds</span>
        <div className="grid sm:grid-cols-2 gap-2.5">
          {SERVICES.map((s) => {
            const active = kinds.includes(s.kind);
            return (
              <label
                key={s.kind}
                className={`card p-3 cursor-pointer transition-all ${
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
                <div className="flex items-center gap-2.5">
                  <span className="text-xl">{s.emoji}</span>
                  <div className="flex-1 min-w-0">
                    <span className="font-display font-bold text-[13px] text-fg block truncate">
                      {s.title}
                    </span>
                    <span className="font-mono text-[10px] text-violet">
                      /{s.kind}
                    </span>
                  </div>
                  <div
                    className={`h-4 w-4 rounded border flex items-center justify-center shrink-0 text-[10px] ${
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
      </div>

      <div>
        <span className="block mono-label mb-2">dev.stack</span>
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
            placeholder="React, Node, Postgres…"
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
          <div className="mt-3 flex flex-wrap gap-1.5">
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
          <p className="mt-2 font-mono text-[11px] text-fg4">
            // aucune techno ajoutée
          </p>
        )}
      </div>

      {err && (
        <div className="rounded-byuS bg-rose/10 border border-rose/30 text-rose text-[13px] px-3 py-2 font-mono">
          ✗ {err}
        </div>
      )}

      {toast && (
        <div className="rounded-byuS bg-teal/10 border border-teal/30 text-teal text-[13px] px-3 py-2 font-mono flex items-center gap-2">
          <span className="live-dot" /> ✓ {toast}
        </div>
      )}

      <div className="flex items-center justify-between gap-4 pt-3 border-t border-border">
        <p className="font-mono text-[11px] text-fg4">
          // les modifications sont visibles immédiatement.
        </p>
        <button
          type="submit"
          disabled={isPending}
          className="btn-primary disabled:opacity-50"
        >
          {isPending ? "Enregistrement…" : "Enregistrer →"}
        </button>
      </div>
    </form>
  );
}
