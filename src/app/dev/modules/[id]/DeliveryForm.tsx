"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { submitDelivery } from "../../actions";

export default function DeliveryForm({ moduleId }: { moduleId: string }) {
  const router = useRouter();
  const [repoUrl, setRepoUrl] = useState("");
  const [previewUrl, setPreviewUrl] = useState("");
  const [notes, setNotes] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setToast(null);

    if (!repoUrl.trim() && !previewUrl.trim()) {
      setErr("Fournissez au moins un lien (repo ou preview).");
      return;
    }

    startTransition(async () => {
      const res = await submitDelivery(moduleId, {
        repo_url: repoUrl,
        preview_url: previewUrl,
        notes,
      });
      if (!res.ok) {
        setErr(res.error ?? "Erreur lors de la soumission.");
        return;
      }
      setToast("Livraison envoyée.");
      setRepoUrl("");
      setPreviewUrl("");
      setNotes("");
      router.refresh();
      setTimeout(() => setToast(null), 3000);
    });
  }

  return (
    <form onSubmit={submit} className="mt-5 space-y-4">
      <label className="block">
        <span className="block mono-label mb-1.5">delivery.repo_url</span>
        <input
          type="url"
          value={repoUrl}
          onChange={(e) => setRepoUrl(e.target.value)}
          placeholder="https://github.com/…"
          className="input-dark font-mono text-[13px]"
        />
      </label>

      <label className="block">
        <span className="block mono-label mb-1.5">delivery.preview_url</span>
        <input
          type="url"
          value={previewUrl}
          onChange={(e) => setPreviewUrl(e.target.value)}
          placeholder="https://preview.vercel.app/…"
          className="input-dark font-mono text-[13px]"
        />
      </label>

      <label className="block">
        <span className="block mono-label mb-1.5">delivery.notes</span>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={4}
          placeholder="Ce que vous avez livré, points d'attention, reliquats éventuels…"
          className="input-dark font-mono text-[13px] leading-relaxed"
        />
      </label>

      {err && (
        <div className="rounded-byuS bg-rose/10 border border-rose/30 text-rose text-[13px] px-3 py-2 font-mono">
          ✗ {err}
        </div>
      )}

      {toast && (
        <div className="rounded-byuS bg-teal/10 border border-teal/30 text-teal text-[13px] px-3 py-2 font-mono flex items-center gap-2">
          <span className="live-dot" /> ✓ {toast}
        </div>
      )}

      <div className="flex items-center justify-between gap-4 pt-1">
        <p className="font-mono text-[11px] text-fg4">
          // le client est notifié immédiatement
        </p>
        <button
          type="submit"
          disabled={isPending}
          className="btn-primary disabled:opacity-50"
        >
          {isPending ? "Envoi…" : "Soumettre →"}
        </button>
      </div>
    </form>
  );
}
