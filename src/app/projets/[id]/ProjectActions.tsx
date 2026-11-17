"use client";

import { useState, useTransition } from "react";
import { cancelProject, startCheckout } from "@/app/commander/actions";

export function PayButton({ projectId, label }: { projectId: string; label: string }) {
  const [err, setErr] = useState<string | null>(null);
  const [pending, start] = useTransition();
  return (
    <div>
      <button type="button" disabled={pending} className="btn-primary w-full justify-center py-3 disabled:opacity-50"
        onClick={() => start(async () => {
          setErr(null);
          const res = await startCheckout(projectId);
          if (res && !res.ok) setErr(res.error);
        })}>
        {pending ? "Redirection vers Stripe…" : label}
      </button>
      {err && <p role="alert" className="mt-3 text-[12px] font-mono text-rose">✗ {err}</p>}
    </div>
  );
}

export function CancelButton({ projectId }: { projectId: string }) {
  const [confirm, setConfirm] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [pending, start] = useTransition();
  if (!confirm) {
    return (
      <button type="button" onClick={() => setConfirm(true)} className="text-[12px] font-mono text-fg-4 hover:text-rose transition-colors">
        Annuler ce projet
      </button>
    );
  }
  return (
    <div className="text-[12px] font-mono flex items-center gap-3 flex-wrap">
      <span className="text-fg-3">Confirmer l'annulation ?</span>
      <button type="button" disabled={pending} className="text-rose hover:underline"
        onClick={() => start(async () => {
          const res = await cancelProject(projectId);
          if (!res.ok) setErr(res.error);
        })}>{pending ? "…" : "Oui, annuler"}</button>
      <button type="button" onClick={() => setConfirm(false)} className="text-fg-3 hover:text-fg">Non</button>
      {err && <span className="text-rose w-full">✗ {err}</span>}
    </div>
  );
}
