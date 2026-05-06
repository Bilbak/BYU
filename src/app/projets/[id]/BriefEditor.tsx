"use client";

import { useState, useTransition } from "react";
import { updateBrief } from "./actions";

export default function BriefEditor({
  projectId,
  initialTitle,
  initialBrief,
}: {
  projectId: string;
  initialTitle: string;
  initialBrief: string;
}) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(initialTitle);
  const [brief, setBrief] = useState(initialBrief);
  const [err, setErr] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function save() {
    setErr(null);
    startTransition(async () => {
      const res = await updateBrief(projectId, { title, brief });
      if (!res.ok) {
        setErr(res.error ?? "Erreur inconnue.");
      } else {
        setEditing(false);
      }
    });
  }

  if (!editing) {
    return (
      <div>
        <div className="whitespace-pre-wrap font-mono text-[13px] leading-relaxed text-fg2">
          {initialBrief || (
            <span className="text-fg4">// brief vide</span>
          )}
        </div>
        <div className="mt-4 pt-4 border-t border-border">
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="btn-ghost"
          >
            Modifier le brief
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <label className="block">
        <span className="block mono-label mb-1.5">project.title</span>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="input-dark"
        />
      </label>
      <label className="block">
        <span className="block mono-label mb-1.5">project.brief</span>
        <textarea
          value={brief}
          onChange={(e) => setBrief(e.target.value)}
          rows={8}
          className="input-dark font-mono text-[13px] leading-relaxed"
        />
      </label>

      {err && (
        <div className="rounded-byuS bg-rose/10 border border-rose/30 text-rose text-[13px] px-3 py-2 font-mono">
          ✗ {err}
        </div>
      )}

      <div className="flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => {
            setEditing(false);
            setTitle(initialTitle);
            setBrief(initialBrief);
            setErr(null);
          }}
          disabled={isPending}
          className="btn-ghost disabled:opacity-50"
        >
          Annuler
        </button>
        <button
          type="button"
          onClick={save}
          disabled={isPending || (title === initialTitle && brief === initialBrief)}
          className="btn-primary disabled:opacity-50"
        >
          {isPending ? "Enregistrement…" : "Enregistrer"}
        </button>
      </div>
    </div>
  );
}
