"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import clsx from "clsx";
import type { ModuleKind } from "@/types/db";
import { KIND_LABELS, TECH_STACKS } from "@/lib/constants";
import { saveDevProfile, type DevProfileInput } from "../actions";

const KINDS = Object.keys(KIND_LABELS) as ModuleKind[];

export default function DevProfileForm({ initial, onboarding }: { initial: DevProfileInput; onboarding: boolean }) {
  const router = useRouter();
  const [f, setF] = useState(initial);
  const [custom, setCustom] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();
  const set = (patch: Partial<DevProfileInput>) => setF((p) => ({ ...p, ...patch }));
  const toggle = <T,>(arr: T[], v: T) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

  function addCustom() {
    const v = custom.trim();
    if (v && !f.stack.includes(v)) set({ stack: [...f.stack, v] });
    setCustom("");
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    start(async () => {
      const res = await saveDevProfile(f);
      if (!res.ok) { setMsg({ ok: false, text: res.error }); return; }
      if (onboarding) router.push("/dev?bienvenue=1");
      else setMsg({ ok: true, text: "Profil enregistré." });
    });
  }

  return (
    <form onSubmit={submit} className="space-y-6">
      <section className="card p-6">
        <h2 className="font-display font-bold text-[18px] text-fg">Vos spécialités *</h2>
        <p className="text-[13px] text-fg-3 mt-1 mb-4">Vous ne recevrez que les missions de ces catégories.</p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {KINDS.map((k) => {
            const on = f.kinds.includes(k);
            return (
              <button key={k} type="button" aria-pressed={on} onClick={() => set({ kinds: toggle(f.kinds, k) })}
                className={clsx("rounded-byuS border p-3 text-left text-[13px] transition-colors",
                  on ? "border-violet bg-violet-soft/40 text-fg" : "border-border text-fg-3 hover:border-border-strong")}>
                <span className="block text-lg" aria-hidden>{KIND_LABELS[k].emoji}</span>
                {KIND_LABELS[k].fr}
              </button>
            );
          })}
        </div>
      </section>

      <section className="card p-6">
        <h2 className="font-display font-bold text-[18px] text-fg">Votre stack</h2>
        <p className="text-[13px] text-fg-3 mt-1 mb-4">Cliquez pour ajouter / retirer.</p>
        <div className="flex flex-wrap gap-1.5">
          {[...new Set([...TECH_STACKS, ...f.stack])].map((t) => {
            const on = f.stack.includes(t);
            return (
              <button key={t} type="button" aria-pressed={on} onClick={() => set({ stack: toggle(f.stack, t) })}
                className={clsx("chip text-[11px] transition-colors", on ? "chip-teal" : "hover:text-fg")}>{t}</button>
            );
          })}
        </div>
        <div className="flex gap-2 mt-4">
          <input value={custom} onChange={(e) => setCustom(e.target.value)} maxLength={30}
            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addCustom(); } }}
            placeholder="Autre techno…" className="input py-2 text-[13px] max-w-xs" aria-label="Ajouter une techno" />
          <button type="button" onClick={addCustom} className="btn-outline text-[13px] py-2 px-4">Ajouter</button>
        </div>
      </section>

      <section className="card p-6 space-y-4">
        <h2 className="font-display font-bold text-[18px] text-fg">Présentation</h2>
        <label className="block">
          <span className="mono-label block mb-2">bio</span>
          <textarea value={f.bio} onChange={(e) => set({ bio: e.target.value })} rows={5} maxLength={1500}
            placeholder="Votre parcours, vos projets marquants, ce que vous aimez construire…" className="textarea text-[14px]" />
        </label>
        <div className="grid sm:grid-cols-2 gap-4">
          <label className="block">
            <span className="mono-label block mb-2">portfolio / github</span>
            <input type="url" value={f.portfolio} onChange={(e) => set({ portfolio: e.target.value })}
              placeholder="https://github.com/vous" className="input" />
          </label>
          <label className="block">
            <span className="mono-label block mb-2">taux horaire indicatif (€)</span>
            <input type="number" min={10} max={1000} value={f.hourly_rate ?? ""}
              onChange={(e) => set({ hourly_rate: e.target.value ? Number(e.target.value) : null })} className="input" />
          </label>
        </div>
        <label className="flex items-center gap-3 cursor-pointer">
          <input type="checkbox" checked={f.accepts_missions} onChange={(e) => set({ accepts_missions: e.target.checked })}
            className="accent-[#00D4AA] h-4 w-4" />
          <span className="text-[14px] text-fg">Je suis disponible pour recevoir des missions</span>
        </label>
      </section>

      {msg && <p role="status" className={`font-mono text-[13px] ${msg.ok ? "text-teal" : "text-rose"}`}>{msg.ok ? "✓" : "✗"} {msg.text}</p>}

      <button type="submit" disabled={pending} className="btn-primary px-8 py-3 disabled:opacity-50">
        {pending ? "Enregistrement…" : onboarding ? "Valider mon profil →" : "Enregistrer"}
      </button>
    </form>
  );
}
