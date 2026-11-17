"use client";

import { useState, useTransition } from "react";
import clsx from "clsx";
import { acceptModule, requestRevision } from "./actions";

export default function ReviewDelivery({ moduleId, url, note, revisionsLeft }: {
  moduleId: string; url: string | null; note: string | null; revisionsLeft: number;
}) {
  const [mode, setMode] = useState<"idle" | "accept" | "revision">("idle");
  const [rating, setRating] = useState<number | null>(5);
  const [text, setText] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const submit = () => start(async () => {
    setErr(null);
    const r = mode === "accept" ? await acceptModule(moduleId, rating, text) : await requestRevision(moduleId, text);
    if (!r.ok) setErr(r.error);
    else { setMode("idle"); setText(""); }
  });

  return (
    <div className="mt-4 rounded-byuS border border-violet/30 bg-violet-soft/30 p-4 space-y-3">
      <div className="mono-label text-violet">livraison à valider</div>
      {url && <a href={url} target="_blank" rel="noreferrer" className="block text-violet hover:underline break-all text-[13px]">{url} ↗</a>}
      {note && <p className="text-[13px] text-fg-2 whitespace-pre-line">{note}</p>}

      {mode === "idle" && (
        <div className="flex flex-wrap gap-2 pt-1">
          <button type="button" onClick={() => setMode("accept")} className="btn-primary text-[13px] py-2 px-4">✓ Valider la livraison</button>
          {revisionsLeft > 0 ? (
            <button type="button" onClick={() => setMode("revision")} className="btn-outline text-[13px] py-2 px-4">
              Demander une révision <span className="text-fg-4">({revisionsLeft} restante{revisionsLeft > 1 ? "s" : ""})</span>
            </button>
          ) : (
            <span className="text-[12px] text-fg-3 self-center">Limite de révisions atteinte — contactez l'équipe BYU pour un arbitrage.</span>
          )}
        </div>
      )}

      {mode !== "idle" && (
        <div className="space-y-3 pt-1">
          {mode === "accept" ? (
            <>
              <p className="text-[13px] text-fg-3">En validant, le développeur est payé. Cette action est définitive.</p>
              <div className="flex items-center gap-1" role="radiogroup" aria-label="Note du développeur">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button key={n} type="button" role="radio" aria-checked={rating === n} aria-label={`${n} étoile${n > 1 ? "s" : ""}`}
                    onClick={() => setRating(n)}
                    className={clsx("text-[22px] leading-none transition-colors", rating != null && n <= rating ? "text-amber" : "text-fg-4")}>★</button>
                ))}
                <button type="button" onClick={() => setRating(null)} className="ml-3 font-mono text-[11px] text-fg-4 hover:text-fg-2">sans note</button>
              </div>
              <textarea value={text} onChange={(e) => setText(e.target.value)} rows={2} maxLength={1000}
                placeholder="Un mot pour le développeur (facultatif)" className="textarea text-[13px]" />
            </>
          ) : (
            <textarea value={text} onChange={(e) => setText(e.target.value)} rows={4} maxLength={3000} autoFocus
              placeholder="Ce qui ne va pas, précisément : page, élément, comportement attendu…" className="textarea text-[13px]" />
          )}
          {err && <p role="alert" className="font-mono text-[12px] text-rose">✗ {err}</p>}
          <div className="flex gap-2">
            <button type="button" disabled={pending} onClick={submit} className="btn-primary text-[13px] py-2 px-4 disabled:opacity-50">
              {pending ? "…" : mode === "accept" ? "Confirmer la validation" : "Envoyer la demande"}
            </button>
            <button type="button" onClick={() => { setMode("idle"); setErr(null); }} className="btn-ghost text-[13px]">Annuler</button>
          </div>
        </div>
      )}
    </div>
  );
}
