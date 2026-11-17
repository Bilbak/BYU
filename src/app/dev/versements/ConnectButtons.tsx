"use client";

import { useState, useTransition } from "react";
import { openStripeDashboard, startConnectOnboarding } from "../actions";

export default function ConnectButton({ mode }: { mode: "onboard" | "resume" | "dashboard" }) {
  const [err, setErr] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const label = mode === "onboard" ? "Activer mes versements →" : mode === "resume" ? "Terminer la configuration →" : "Ouvrir mon espace Stripe ↗";
  return (
    <div>
      <button type="button" disabled={pending}
        className={`${mode === "dashboard" ? "btn-outline" : "btn-primary"} disabled:opacity-50`}
        onClick={() => start(async () => {
          setErr(null);
          const r = mode === "dashboard" ? await openStripeDashboard() : await startConnectOnboarding();
          if (r && !r.ok) setErr(r.error);
        })}>
        {pending ? "Redirection vers Stripe…" : label}
      </button>
      {err && <p role="alert" className="mt-2 font-mono text-[12px] text-rose">✗ {err}</p>}
    </div>
  );
}
