"use client";

import { useState, useTransition } from "react";
import { retryPayout } from "../actions";

export default function RetryButton({ payoutId }: { payoutId: string }) {
  const [err, setErr] = useState<string | null>(null);
  const [pending, start] = useTransition();
  return (
    <span className="inline-flex flex-col items-end">
      <button type="button" disabled={pending} className="btn-outline text-[12px] py-1.5 px-3 disabled:opacity-50"
        onClick={() => start(async () => { const r = await retryPayout(payoutId); setErr(r.ok ? null : r.error); })}>
        {pending ? "…" : "Verser maintenant"}
      </button>
      {err && <span className="font-mono text-[11px] text-rose mt-1 max-w-[220px] text-right">{err}</span>}
    </span>
  );
}
