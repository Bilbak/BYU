"use client";

import { useState, useTransition } from "react";
import { deliverModule, respondToMission, startModule } from "./actions";

export function MissionButtons({ missionId }: { missionId: string }) {
  const [err, setErr] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const run = (accept: boolean) => start(async () => {
    setErr(null);
    const r = await respondToMission(missionId, accept);
    if (!r.ok) setErr(r.error);
  });
  return (
    <div className="flex flex-col items-end gap-1">
      <div className="flex gap-2">
        <button type="button" disabled={pending} onClick={() => run(false)} className="btn-ghost text-[12px] py-1.5 px-3 disabled:opacity-50">Refuser</button>
        <button type="button" disabled={pending} onClick={() => run(true)} className="btn-primary text-[12px] py-1.5 px-4 disabled:opacity-50">
          {pending ? "…" : "Accepter"}
        </button>
      </div>
      {err && <span role="alert" className="font-mono text-[11px] text-rose">{err}</span>}
    </div>
  );
}

export function StartButton({ moduleId }: { moduleId: string }) {
  const [err, setErr] = useState<string | null>(null);
  const [pending, start] = useTransition();
  return (
    <div>
      <button type="button" disabled={pending} className="btn-primary w-full justify-center disabled:opacity-50"
        onClick={() => start(async () => { const r = await startModule(moduleId); setErr(r.ok ? null : r.error); })}>
        {pending ? "…" : "▶ Démarrer le module"}
      </button>
      {err && <p role="alert" className="mt-2 font-mono text-[12px] text-rose">✗ {err}</p>}
    </div>
  );
}

export function DeliverForm({ moduleId, isRevision, defaultUrl }: { moduleId: string; isRevision: boolean; defaultUrl: string }) {
  const [url, setUrl] = useState(defaultUrl);
  const [note, setNote] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [pending, start] = useTransition();
  return (
    <form className="space-y-3" onSubmit={(e) => {
      e.preventDefault();
      setErr(null);
      start(async () => { const r = await deliverModule(moduleId, url, note); if (!r.ok) setErr(r.error); });
    }}>
      <label className="block">
        <span className="mono-label block mb-1">lien de livraison *</span>
        <input type="url" required value={url} onChange={(e) => setUrl(e.target.value)}
          placeholder="https://preprod… / github.com/… / figma.com/…" className="input text-[13px]" />
      </label>
      <label className="block">
        <span className="mono-label block mb-1">note au client *</span>
        <textarea required value={note} onChange={(e) => setNote(e.target.value)} rows={4} maxLength={3000}
          placeholder={isRevision ? "Ce qui a été corrigé suite à la demande de révision…" : "Ce qui est livré, comment tester, identifiants de démo…"}
          className="textarea text-[13px]" />
      </label>
      {err && <p role="alert" className="font-mono text-[12px] text-rose">✗ {err}</p>}
      <button type="submit" disabled={pending} className="btn-primary w-full justify-center disabled:opacity-50">
        {pending ? "Envoi…" : isRevision ? "Renvoyer la livraison →" : "Livrer au client →"}
      </button>
    </form>
  );
}
