"use client";

import { useState, useTransition } from "react";
import type { ProjectStatus } from "@/types/db";
import { setProjectStatus } from "../../actions";

const NEXT: Partial<Record<ProjectStatus, { to: ProjectStatus; label: string; danger?: boolean }[]>> = {
  draft:    [{ to: "quoting", label: "Passer en « à chiffrer »" }, { to: "cancelled", label: "Annuler", danger: true }],
  quoting:  [{ to: "cancelled", label: "Refuser / annuler", danger: true }],
  quoted:   [{ to: "quoting", label: "Retirer le devis" }, { to: "cancelled", label: "Annuler", danger: true }],
  paid:     [{ to: "building", label: "Marquer en cours" }],
  building: [{ to: "delivered", label: "Marquer livré" }],
};

export default function StatusControls({ projectId, status }: { projectId: string; status: ProjectStatus }) {
  const [err, setErr] = useState<string | null>(null);
  const [confirming, setConfirming] = useState<ProjectStatus | null>(null);
  const [pending, start] = useTransition();
  const options = NEXT[status] ?? [];
  if (!options.length) return <p className="text-[13px] text-fg-4">Aucune action disponible.</p>;

  return (
    <div className="space-y-2">
      {options.map((o) => (
        <button key={o.to} type="button" disabled={pending}
          onClick={() => {
            if (o.danger && confirming !== o.to) { setConfirming(o.to); return; }
            setErr(null);
            start(async () => {
              const res = await setProjectStatus(projectId, o.to);
              if (!res.ok) setErr(res.error);
              setConfirming(null);
            });
          }}
          className={`w-full justify-center text-[13px] py-2 ${o.danger ? "btn-ghost text-rose" : "btn-outline"} disabled:opacity-50`}>
          {confirming === o.to ? "Cliquer à nouveau pour confirmer" : o.label}
        </button>
      ))}
      {err && <p role="alert" className="font-mono text-[12px] text-rose">✗ {err}</p>}
    </div>
  );
}
