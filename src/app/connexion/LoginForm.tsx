"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export default function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const redirect = params.get("redirect") || "/compte";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setLoading(true);

    const supabase = createSupabaseBrowserClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      setErr(error.message);
      setLoading(false);
      return;
    }
    router.push(redirect);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="card p-6 md:p-8 space-y-4">
      <div className="flex items-center gap-2 pb-2 border-b border-border">
        <span className="h-2 w-2 rounded-full bg-rose/80" />
        <span className="h-2 w-2 rounded-full bg-amber/80" />
        <span className="h-2 w-2 rounded-full bg-teal/80" />
        <span className="ml-2 font-mono text-[11px] text-fg3">
          auth.sign_in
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

      <label className="block">
        <span className="block mono-label mb-1.5">password</span>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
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
        {loading ? "Connexion…" : "Se connecter →"}
      </button>

      <p className="text-center pt-1">
        <Link
          href="/mot-de-passe-oublie"
          className="font-mono text-[11.5px] text-fg4 hover:text-violet transition-colors"
        >
          // mot de passe oublié ?
        </Link>
      </p>
    </form>
  );
}
