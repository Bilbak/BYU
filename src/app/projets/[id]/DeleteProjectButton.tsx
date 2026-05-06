"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { deleteDraftProject } from "./actions";

export default function DeleteProjectButton({
  projectId,
  redirectTo = "/compte",
}: {
  projectId: string;
  redirectTo?: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function doDelete() {
    setErr(null);
    startTransition(async () => {
      const res = await deleteDraftProject(projectId);
      if (!res.ok) {
        setErr(res.error ?? "Erreur inconnue.");
      } else {
        setOpen(false);
        router.push(redirectTo);
        router.refresh();
      }
    });
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="btn-danger"
      >
        Supprimer ce projet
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
              <span className="ml-2 font-mono text-[11px] text-rose">
                danger.zone
              </span>
            </div>

            <h2 className="mt-5 font-display text-[20px] font-bold text-fg">
              Supprimer ce brouillon ?
            </h2>
            <p className="mt-2 text-fg2 text-[13.5px]">
              Cette action est irréversible. Le projet sera définitivement supprimé.
            </p>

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
