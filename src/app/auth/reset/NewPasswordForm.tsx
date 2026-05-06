"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export default function NewPasswordForm() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [password2, setPassword2] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [ok, setOk] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);

    if (password.length < 6) {
      setErr("6 caractères minimum.");
      return;
    }
    if (password !== password2) {
      setErr("Les mots de passe ne correspondent pas.");
      return;
    }

    setLoading(true);
    const supabase = createSupabaseBrowserClient();
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);

    if (error) {
      setErr(error.message);
      return;
    }

    setOk(true);
    await supabase.auth.signOut();

    setTimeout(() => {
      router.push("/connexion?reset=1");
      router.refresh();
    }, 1200);
  }

  if (ok) {
    return (
      <div className="card p-6 md:p-8 text-center">
        <div className="flex items-center gap-2 pb-2 border-b border-border">
          <span className="h-2 w-2 rounded-full bg-teal/80" />
          <span className="ml-2 font-mono text-[11px] text-teal">
            auth.recovery.ok
          </span>
        </div>
        <div className="mt-6">
          <div className="h-14 w-14 mx-auto rounded-byu border border-teal/30 bg-teal/10 flex items-center justify-center text-2xl">
            ✓
          </div>
          <h2 className="mt-4 font-display text-[20px] font-bold text-fg">
            Mot de passe mis à jour
          </h2>
          <p className="mt-2 text-fg2 text-[13.5px]">
            Redirection vers la page de connexion…
          </p>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="card p-6 md:p-8 space-y-4">
      <div className="flex items-center gap-2 pb-2 border-b border-border">
        <span className="h-2 w-2 rounded-full bg-rose/80" />
        <span className="h-2 w-2 rounded-full bg-amber/80" />
        <span className="h-2 w-2 rounded-full bg-teal/80" />
        <span className="ml-2 font-mono text-[11px] text-fg3">
          auth.recovery.set
        </span>
      </div>

      <label className="block">
        <span className="block mono-label mb-1.5">new_password</span>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={6}
          className="input-dark"
        />
        <p className="mt-1 font-mono text-[11px] text-fg4">// min 6 chars</p>
      </label>

      <label className="block">
        <span className="block mono-label mb-1.5">confirm_password</span>
        <input
          type="password"
          value={password2}
          onChange={(e) => setPassword2(e.target.value)}
          required
          minLength={6}
          className="input-dark"
        />
      </label>

      {err && (
        <div className="rounded-byuS bg-rose/10 border border-rose/30 text-rose text-[13px] px-3 py-2 font-mono">
          ✗ {err}
        </div>
      )}

      <button type="submit" disabled={loading} className="btn-primary w-full disabled:opacity-50">
        {loading ? "Mise à jour…" : "Mettre à jour le mot de passe →"}
      </button>
    </form>
  );
}
