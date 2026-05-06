"use client";

import { useState, useTransition } from "react";
import { formatEUR } from "@/lib/constants";
import { payProject } from "./actions";

export default function PayButton({
  projectId,
  amount,
}: {
  projectId: string;
  amount: number;
}) {
  const [open, setOpen] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function doPay() {
    setErr(null);
    startTransition(async () => {
      const res = await payProject(projectId);
      if (!res.ok) {
        setErr(res.error ?? "Erreur inconnue.");
      } else {
        setOpen(false);
      }
    });
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="btn-primary"
      >
        Procéder au paiement (simulé) →
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          onClick={() => !isPending && setOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="card max-w-md w-full p-6 md:p-8 animate-rise"
          >
            <div className="flex items-center gap-2 pb-3 border-b border-border">
              <span className="h-2 w-2 rounded-full bg-rose/80" />
              <span className="h-2 w-2 rounded-full bg-amber/80" />
              <span className="h-2 w-2 rounded-full bg-teal/80" />
              <span className="ml-2 font-mono text-[11px] text-fg3">
                stripe.simulation
              </span>
            </div>

            <h2 className="mt-5 font-display text-[20px] font-bold text-fg">
              Confirmer le paiement
            </h2>
            <p className="mt-2 text-fg2 text-[13.5px]">
              Cette démo simule un paiement Stripe. Les fonds seront placés en
              <span className="font-mono text-teal"> escrow</span> jusqu'à validation
              des livraisons.
            </p>

            <div className="mt-5 rounded-byuS border border-violet/30 bg-violet/5 p-4 font-mono text-[12.5px]">
              <div className="flex justify-between">
                <span className="text-fg3">payment.amount</span>
                <span className="text-fg font-bold">{formatEUR(amount)}</span>
              </div>
              <div className="mt-1 flex justify-between">
                <span className="text-fg3">payment.status</span>
                <span className="text-teal">→ held</span>
              </div>
            </div>

            {err && (
              <div className="mt-4 rounded-byuS bg-rose/10 border border-rose/30 text-rose text-[13px] px-3 py-2 font-mono">
                ✗ {err}
              </div>
            )}

            <div className="mt-6 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setOpen(false)}
                disabled={isPending}
                className="btn-ghost disabled:opacity-50"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={doPay}
                disabled={isPending}
                className="btn-primary disabled:opacity-50"
              >
                {isPending ? "Paiement…" : "Confirmer"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
