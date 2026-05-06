"use client";

import Link from "next/link";
import { useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export default function ResetForm() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setLoading(true);

    const supabase = createSupabaseBrowserClient();
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/reset`,
    });
    setLoading(false);

    if (error) {
      setErr(error.message);
      return;
    }
    setSent(true);
  }

  if (sent) {
    return (
      <div className="card p-6 md:p-8">
        <div className="flex items-center gap-2 pb-2 border-b border-border">
          <span className="h-2 w-2 rounded-full bg-teal/80" />
          <span className="ml-2 font-mono text-[11px] text-fg3">
            auth.recovery.sent
          </span>
        </div>

        <div className="mt-6 text-center">
          <div className="h-14 w-14 mx-auto rounded-byu border border-teal/30 bg-teal/10 flex items-center justify-center text-2xl">
            ✉️
          </div>
          <h2 className="mt-4 font-display text-[20px] font-bold text-fg">
            Email envoyé
          </h2>
          <p className="mt-2 text-fg2 text-[13.5px]">
            Si un compte existe avec{" "}
            <span className="font-mono text-fg">{email}</span>, vous recevrez un
            email contenant un lien de réinitialisation dans quelques secondes.
          </p>
          <p className="mt-3 font-mono text-[11.5px] text-fg4">
            // vérifiez aussi vos spams
          </p>

          <div className="mt-6 flex items-center justify-center gap-2">
            <Link href="/connexion" className="btn-ghost">
              ← Retour
            </Link>
            <button
              type="button"
              onClick={() => {
                setSent(false);
                setEmail("");
              }}
              className="btn-secondary"
            >
              Renvoyer
            </button>
          </div>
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
          auth.recovery.email
        </span>
      </div>

      <label className="block">
        <span className="block mono-label mb-1.5">email</span>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="input-dark"
        />
      </label>

      {err && (
        <div className="rounded-byuS bg-rose/10 border border-rose/30 text-rose text-[13px] px-3 py-2 font-mono">
          ✗ {err}
        </div>
      )}

      <button type="submit" disabled={loading} className="btn-primary w-full disabled:opacity-50">
        {loading ? "Envoi…" : "Envoyer le lien →"}
      </button>

      <p className="text-center font-mono text-[11px] text-fg4 pt-2">
        <Link href="/connexion" className="hover:text-fg transition-colors">
          ← Retour à la connexion
        </Link>
      </p>
    </form>
  );
}
