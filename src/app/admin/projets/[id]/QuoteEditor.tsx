"use client";

import { useMemo, useState, useTransition } from "react";
import type { ModuleKind } from "@/types/db";
import { KIND_LABELS, formatEUR } from "@/lib/constants";
import { SERVICE_FEE_RATE } from "@/lib/catalog";
import { saveQuote, type QuoteModuleInput } from "../../actions";

const KINDS = Object.keys(KIND_LABELS) as ModuleKind[];
const blank = (): QuoteModuleInput => ({ kind: "site", title: "", description: "", price: 0, duration_days: 5 });

export default function QuoteEditor({
  projectId, initial, initialNote, locked,
}: { projectId: string; initial: QuoteModuleInput[]; initialNote: string; locked: boolean }) {
  const [rows, setRows] = useState<QuoteModuleInput[]>(initial.length ? initial : [blank()]);
  const [note, setNote] = useState(initialNote);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();

  const totals = useMemo(() => {
    const sub = rows.reduce((s, r) => s + (Number(r.price) || 0), 0);
    const fee = Math.round(sub * SERVICE_FEE_RATE);
    return { sub, fee, total: sub + fee, days: Math.max(0, ...rows.map((r) => Number(r.duration_days) || 0)) };
  }, [rows]);

  const update = (i: number, patch: Partial<QuoteModuleInput>) =>
    setRows((rs) => rs.map((r, j) => (j === i ? { ...r, ...patch } : r)));
  const move = (i: number, d: -1 | 1) =>
    setRows((rs) => {
      const j = i + d;
      if (j < 0 || j >= rs.length) return rs;
      const c = [...rs];
      [c[i], c[j]] = [c[j], c[i]];
      return c;
    });

  function submit() {
    setMsg(null);
    start(async () => {
      const res = await saveQuote(projectId, rows, note);
      setMsg(res.ok ? { ok: true, text: "Devis enregistré — le client peut maintenant payer." } : { ok: false, text: res.error });
    });
  }

  return (
    <div className="card p-6 space-y-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-display font-bold text-[18px] text-fg">Devis</h2>
        {locked && <span className="chip text-[11px]">verrouillé — projet payé</span>}
      </div>

      <fieldset disabled={locked || pending} className="space-y-3">
        {rows.map((r, i) => (
          <div key={i} className="rounded-byuS border border-border p-4 space-y-3">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[11px] text-fg-4 w-8">M{String(i + 1).padStart(2, "0")}</span>
              <select value={r.kind} onChange={(e) => update(i, { kind: e.target.value as ModuleKind })}
                className="input py-2 text-[13px] w-44" aria-label="Type de module">
                {KINDS.map((k) => <option key={k} value={k}>{KIND_LABELS[k].emoji} {KIND_LABELS[k].fr}</option>)}
              </select>
              <input value={r.title} onChange={(e) => update(i, { title: e.target.value })} maxLength={120}
                placeholder="Titre du module" className="input py-2 text-[13px] flex-1 min-w-0" aria-label="Titre" />
              <div className="flex shrink-0">
                <button type="button" onClick={() => move(i, -1)} className="btn-ghost px-2" aria-label="Monter">↑</button>
                <button type="button" onClick={() => move(i, 1)} className="btn-ghost px-2" aria-label="Descendre">↓</button>
                <button type="button" onClick={() => setRows((rs) => rs.filter((_, j) => j !== i))}
                  disabled={rows.length === 1} className="btn-ghost px-2 text-rose disabled:opacity-30" aria-label="Supprimer">✕</button>
              </div>
            </div>
            <textarea value={r.description} onChange={(e) => update(i, { description: e.target.value })} rows={2} maxLength={1000}
              placeholder="Périmètre : ce qui est inclus, livrables…" className="textarea text-[13px]" aria-label="Description" />
            <div className="flex gap-3">
              <label className="flex-1">
                <span className="mono-label block mb-1">prix dev (€ HT)</span>
                <input type="number" min={1} step={10} value={r.price || ""} onChange={(e) => update(i, { price: Number(e.target.value) })}
                  className="input py-2 text-[13px]" />
              </label>
              <label className="flex-1">
                <span className="mono-label block mb-1">délai (jours)</span>
                <input type="number" min={1} max={365} value={r.duration_days || ""} onChange={(e) => update(i, { duration_days: Number(e.target.value) })}
                  className="input py-2 text-[13px]" />
              </label>
            </div>
          </div>
        ))}
        <button type="button" onClick={() => setRows((rs) => [...rs, blank()])} className="btn-outline text-[13px] py-2 w-full justify-center">
          + Ajouter un module
        </button>

        <label className="block">
          <span className="mono-label block mb-1">note visible par le client (facultatif)</span>
          <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} maxLength={2000}
            placeholder="Hypothèses, ce qui n'est pas inclus, prochaines étapes…" className="textarea text-[13px]" />
        </label>
      </fieldset>

      <div className="rounded-byuS border border-border p-4 font-mono text-[13px] space-y-1">
        <div className="flex justify-between text-fg-3"><span>Sous-total devs</span><span>{formatEUR(totals.sub)}</span></div>
        <div className="flex justify-between text-fg-3"><span>Frais BYU ({Math.round(SERVICE_FEE_RATE * 100)} %)</span><span>{formatEUR(totals.fee)}</span></div>
        <div className="flex justify-between text-fg text-[15px] pt-1 border-t border-border"><span>Total client</span><span>{formatEUR(totals.total)}</span></div>
        <div className="flex justify-between text-fg-4"><span>Délai (modules en parallèle)</span><span>{totals.days} j</span></div>
      </div>

      {msg && <p role="status" className={`font-mono text-[12px] ${msg.ok ? "text-teal" : "text-rose"}`}>{msg.ok ? "✓" : "✗"} {msg.text}</p>}

      {!locked && (
        <button type="button" onClick={submit} disabled={pending} className="btn-primary w-full justify-center py-3 disabled:opacity-50">
          {pending ? "Enregistrement…" : "Enregistrer et envoyer le devis →"}
        </button>
      )}
    </div>
  );
}
