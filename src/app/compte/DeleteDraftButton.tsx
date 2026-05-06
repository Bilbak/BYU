"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { deleteDraftFromAccount } from "./actions";

export default function DeleteDraftButton({ projectId }: { projectId: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function doDelete(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    setErr(null);
    startTransition(async () => {
      const res = await deleteDraftFromAccount(projectId);
      if (!res.ok) {
        setErr(res.error ?? "Erreur inconnue.");
      } else {
        setOpen(false);
        router.refresh();
      }
    });
  }

  return (
    <>
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOpen(true);
        }}
        className="text-[11px] font-mono text-fg4 hover:text-rose transition-colors"
        title="Supprimer le brouillon"
      >
        // supprimer
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          onClick={(e) => {
            e.preventDefault();
            if (!isPending) setOpen(false);
          }}
        >
          <div
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
            className="card max-w-md w-full p-6 md:p-8 animate-rise"
          >
            <div className="flex items-center gap-2 pb-3 border-b border-border">
              <span className="h-2 w-2 rounded-full bg-rose/80" />
              <span className="ml-2 font-mono text-[11px] text-rose">
                danger.zone
              </span>
            </div>

            <h2 className="mt-5 font-display text-[18px] font-bold text-fg">
              Supprimer ce brouillon ?
            </h2>
            <p className="mt-2 text-fg2 text-[13px]">
              Action irréversible.
            </p>

            {err && (
              <div className="mt-4 rounded-byuS bg-rose/10 border border-rose/30 text-rose text-[13px] px-3 py-2 font-mono">
                ✗ {err}
              </div>
            )}

            <div className="mt-6 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  setOpen(false);
                }}
                disabled={isPending}
                className="btn-ghost disabled:opacity-50"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={doDelete}
                disabled={isPending}
                className="btn-danger disabled:opacity-50"
              >
                {isPending ? "Suppression…" : "Supprimer"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
