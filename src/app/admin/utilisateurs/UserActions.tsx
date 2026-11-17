"use client";

import { useState, useTransition } from "react";
import type { UserRole } from "@/types/db";
import { setDevVerified, setUserRole } from "../actions";

export function VerifyToggle({ profileId, verified }: { profileId: string; verified: boolean }) {
  const [err, setErr] = useState<string | null>(null);
  const [pending, start] = useTransition();
  return (
    <span className="inline-flex flex-col items-end">
      <button type="button" disabled={pending}
        onClick={() => start(async () => { const r = await setDevVerified(profileId, !verified); setErr(r.ok ? null : r.error); })}
        className={`${verified ? "btn-ghost text-fg-3" : "btn-primary"} text-[12px] py-1.5 px-3 disabled:opacity-50`}>
        {pending ? "…" : verified ? "Retirer la vérif." : "✓ Vérifier"}
      </button>
      {err && <span className="font-mono text-[11px] text-rose mt-1">{err}</span>}
    </span>
  );
}

export function RoleSelect({ profileId, role, self }: { profileId: string; role: UserRole; self: boolean }) {
  const [value, setValue] = useState(role);
  const [err, setErr] = useState<string | null>(null);
  const [pending, start] = useTransition();
  return (
    <span className="inline-flex flex-col">
      <select value={value} disabled={pending || self} aria-label="Rôle"
        onChange={(e) => {
          const next = e.target.value as UserRole;
          if (next === "admin" && !window.confirm("Donner l'accès complet au back-office à cet utilisateur ?")) return;
          const prev = value;
          setValue(next);
          start(async () => {
            const r = await setUserRole(profileId, next);
            if (!r.ok) { setErr(r.error); setValue(prev); } else setErr(null);
          });
        }}
        className="input py-1.5 text-[12px] w-28">
        <option value="client">client</option>
        <option value="dev">dev</option>
        <option value="admin">admin</option>
      </select>
      {err && <span className="font-mono text-[11px] text-rose mt-1">{err}</span>}
    </span>
  );
}
