"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export default function LoginForm({ redirectTo }: { redirectTo?: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const supabase = createSupabaseBrowserClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) { setError(error.message); setLoading(false); return; }
    router.push(redirectTo ?? "/compte");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="card p-8 space-y-4">
      <div>
        <label className="block mono-label mb-2">email</label>
        <input type="email" value={email} onChange={e => setEmail(e.target.value)}
          className="input" placeholder="vous@exemple.com" required autoComplete="email" />
      </div>
      <div>
        <label className="block mono-label mb-2">password</label>
        <input type="password" value={password} onChange={e => setPassword(e.target.value)}
          className="input" placeholder="••••••••" required autoComplete="current-password" />
        <div className="mt-2 text-right">
          <Link href="/mot-de-passe-oublie" className="font-mono text-[11px] text-fg-4 hover:text-fg-2">
            Mot de passe oublié ?
          </Link>
        </div>
      </div>
      {error && (
        <div className="rounded-byuS border border-rose/30 bg-rose/10 text-rose text-[13px] px-4 py-2.5 font-mono">
          ✗ {error}
        </div>
      )}
      <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3 disabled:opacity-50">
        {loading ? "Connexion…" : "Se connecter →"}
      </button>
    </form>
  );
}
