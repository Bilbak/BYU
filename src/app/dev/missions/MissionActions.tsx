"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { acceptMission, rejectMission } from "../actions";

type Props = {
  missionId: string;
  offeredAt: string | null;
  expiresAt: string | null;
};

const DEFAULT_WINDOW_MS = 60_000; // 60s

export default function MissionActions({
  missionId,
  offeredAt,
  expiresAt,
}: Props) {
  const router = useRouter();
  const [err, setErr] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [now, setNow] = useState<number>(() => Date.now());

  // Calcul du deadline — priorise expires_at si fourni, sinon offered_at + 60s
  const deadline = (() => {
    if (expiresAt) return new Date(expiresAt).getTime();
    if (offeredAt) return new Date(offeredAt).getTime() + DEFAULT_WINDOW_MS;
    return Date.now() + DEFAULT_WINDOW_MS;
  })();

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, []);

  const remainingMs = Math.max(0, deadline - now);
  const totalMs = offeredAt
    ? deadline - new Date(offeredAt).getTime()
    : DEFAULT_WINDOW_MS;
  const pct = Math.max(0, Math.min(100, (remainingMs / totalMs) * 100));
  const expired = remainingMs <= 0;

  function onAccept() {
    setErr(null);
    startTransition(async () => {
      const res = await acceptMission(missionId);
      if (!res.ok) {
        setErr(res.error ?? "Erreur lors de l'acceptation.");
        return;
      }
      router.refresh();
    });
  }

  function onReject() {
    setErr(null);
    startTransition(async () => {
      const res = await rejectMission(missionId);
      if (!res.ok) {
        setErr(res.error ?? "Erreur lors du refus.");
        return;
      }
      router.refresh();
    });
  }

  const mm = Math.floor(remainingMs / 60000);
  const ss = Math.floor((remainingMs % 60000) / 1000);

  return (
    <div className="mt-4 space-y-3">
      <div className="flex items-center justify-between">
        <span className="mono-label">
          {expired ? "expiré" : "temps restant"}
        </span>
        <span
          className={`font-mono text-[13px] font-bold ${
            expired ? "text-rose" : remainingMs < 15000 ? "text-amber" : "text-fg"
          }`}
        >
          {String(mm).padStart(2, "0")}:{String(ss).padStart(2, "0")}
        </span>
      </div>
      <div className="h-1 w-full rounded-full bg-elev border border-border overflow-hidden">
        <div
          className={`h-full transition-all ${
            expired
              ? "bg-rose"
              : remainingMs < 15000
                ? "bg-amber"
                : "bg-violet"
          }`}
          style={{ width: `${pct}%` }}
        />
      </div>

      {err && (
        <div className="rounded-byuS bg-rose/10 border border-rose/30 text-rose text-[12px] px-2.5 py-1.5 font-mono">
          ✗ {err}
        </div>
      )}

      <div className="flex items-center gap-2 pt-1">
        <button
          type="button"
          onClick={onAccept}
          disabled={isPending || expired}
          className="btn-primary flex-1 disabled:opacity-40"
        >
          {isPending ? "…" : "Accepter"}
        </button>
        <button
          type="button"
          onClick={onReject}
          disabled={isPending || expired}
          className="btn-danger flex-1 disabled:opacity-40"
        >
          {isPending ? "…" : "Refuser"}
        </button>
      </div>
    </div>
  );
}
