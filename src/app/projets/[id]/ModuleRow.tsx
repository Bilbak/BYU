"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import type { Module, ModuleStatus } from "@/types/db";
import { formatEUR } from "@/lib/constants";
import { validateDelivery, requestRevision } from "./actions";

const STATUS_LABEL: Record<ModuleStatus, { label: string; cls: string }> = {
  pending: { label: "PENDING", cls: "bg-fg4/20 text-fg2 border-fg4/30" },
  offered: { label: "OFFERED", cls: "bg-violet/10 text-violet border-violet/30" },
  assigned: { label: "ASSIGNED", cls: "bg-violet/10 text-violet border-violet/30" },
  in_progress: { label: "IN_PROGRESS", cls: "bg-amber/10 text-amber border-amber/30" },
  submitted: { label: "SUBMITTED", cls: "bg-cyan/10 text-cyan border-cyan/30" },
  revision: { label: "REVISION", cls: "bg-rose/10 text-rose border-rose/30" },
  accepted: { label: "ACCEPTED", cls: "bg-teal/10 text-teal border-teal/30" },
  cancelled: { label: "CANCELLED", cls: "bg-rose/10 text-rose border-rose/30" },
};

type DevInfo = { id: string; display_name: string | null } | null;

export default function ModuleRow({
  module: mod,
  dev,
}: {
  module: Module;
  dev: DevInfo;
}) {
  const [isPending, startTransition] = useTransition();
  const [err, setErr] = useState<string | null>(null);
  const [showRevision, setShowRevision] = useState(false);
  const [reason, setReason] = useState("");

  const status = STATUS_LABEL[mod.status];
  const canAct = mod.status === "submitted";

  function doValidate() {
    setErr(null);
    startTransition(async () => {
      const res = await validateDelivery(mod.id);
      if (!res.ok) setErr(res.error ?? "Erreur inconnue.");
    });
  }

  function doRevision() {
    setErr(null);
    startTransition(async () => {
      const res = await requestRevision(mod.id, reason);
      if (!res.ok) {
        setErr(res.error ?? "Erreur inconnue.");
      } else {
        setShowRevision(false);
        setReason("");
      }
    });
  }

  return (
    <div className="rounded-byuS border border-border bg-bg/40 p-4 font-mono text-[12.5px]">
      <div className="flex items-start gap-4 flex-wrap">
        <div className="flex items-center gap-2 shrink-0">
          <span className="chip">{mod.code}</span>
          <span className="chip-glow">/{mod.kind}</span>
        </div>

        <div className="flex-1 min-w-[200px]">
          <div className="text-fg font-semibold font-sans text-[14px]">
            {mod.title}
          </div>
          {mod.description && (
            <div className="mt-1 text-fg3 text-[12px] leading-relaxed font-sans line-clamp-2">
              {mod.description}
            </div>
          )}
          <div className="mt-2 flex flex-wrap items-center gap-3 text-[11.5px] text-fg3">
            <span>
              <span className="text-fg4">price:</span>{" "}
              <span className="text-fg">
                {mod.price != null ? formatEUR(Number(mod.price)) : "—"}
              </span>
            </span>
            <span>
              <span className="text-fg4">eta:</span>{" "}
              <span className="text-fg">
                {mod.duration_days != null ? `${mod.duration_days}j` : "—"}
              </span>
            </span>
            {mod.revision_count > 0 && (
              <span className="text-amber">
                revisions: {mod.revision_count}
              </span>
            )}
            {mod.delivered_at && (
              <span>
                <span className="text-fg4">delivered:</span>{" "}
                <span className="text-fg">
                  {new Date(mod.delivered_at).toLocaleDateString("fr-FR")}
                </span>
              </span>
            )}
          </div>
          {dev && (
            <div className="mt-2 text-[11.5px]">
              <span className="text-fg4">dev:</span>{" "}
              <Link
                href={`/devs/${dev.id}`}
                className="text-violet hover:underline"
              >
                {dev.display_name ?? "—"}
              </Link>
            </div>
          )}
        </div>

        <div className="flex flex-col items-end gap-2 shrink-0">
          <span
            className={`inline-flex rounded border px-2 py-0.5 text-[10px] font-mono font-bold tracking-[0.15em] ${status.cls}`}
          >
            {status.label}
          </span>
          {canAct && (
            <div className="flex gap-2">
              <button
                type="button"
                onClick={doValidate}
                disabled={isPending}
                className="btn-primary px-3 py-1.5 text-[12px] disabled:opacity-50"
              >
                {isPending ? "…" : "Valider"}
              </button>
              <button
                type="button"
                onClick={() => setShowRevision((v) => !v)}
                disabled={isPending}
                className="btn-ghost px-3 py-1.5 text-[12px] disabled:opacity-50"
              >
                Révision
              </button>
            </div>
          )}
        </div>
      </div>

      {showRevision && (
        <div className="mt-3 pt-3 border-t border-border">
          <label className="block">
            <span className="block mono-label mb-1.5">revision.reason</span>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={3}
              placeholder="Expliquez ce qui doit être corrigé…"
              className="input-dark font-mono text-[12.5px]"
            />
          </label>
          <div className="mt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setShowRevision(false);
                setReason("");
                setErr(null);
              }}
              className="btn-ghost px-3 py-1.5 text-[12px]"
            >
              Annuler
            </button>
            <button
              type="button"
              onClick={doRevision}
              disabled={isPending || reason.trim().length < 3}
              className="btn-danger px-3 py-1.5 text-[12px] disabled:opacity-50"
            >
              {isPending ? "…" : "Demander révision"}
            </button>
          </div>
        </div>
      )}

      {err && (
        <div className="mt-2 rounded-byuS bg-rose/10 border border-rose/30 text-rose text-[12px] px-3 py-2 font-mono">
          ✗ {err}
        </div>
      )}
    </div>
  );
}
