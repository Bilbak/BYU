"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export default function RegisterForm({ redirectTo, initialRole = "client" }: { redirectTo?: string; initialRole?: "client" | "dev" }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"client" | "dev">(initialRole);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const supabase = createSupabaseBrowserClient();
    const { error } = await supabase.auth.signUp({
      email, password,
      options: {
        data: { display_name: name.trim(), role },
        emailRedirectTo: `${window.location.origin}/auth/callback${redirectTo ? `?next=${encodeURIComponent(redirectTo)}` : ""}`,
      },
    });
    if (error) { setError(error.message); setLoading(false); return; }
    router.push(redirectTo ?? "/compte?welcome=1");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="card p-8 space-y-4">
      {/* Role toggle */}
      <div>
        <p className="mono-label mb-2">je suis</p>
        <div className="grid grid-cols-2 gap-2">
          {(["client", "dev"] as const).map((r) => (
            <button key={r} type="button" onClick={() => setRole(r)}
              className={`py-2.5 rounded-byuS border text-[13px] font-semibold transition-all ${role === r ? "bg-violet border-violet text-white" : "border-border text-fg-3 hover:border-border-strong"}`}>
              {r === "client" ? "👤 Client" : "💻 Développeur"}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block mono-label mb-2">nom complet</label>
        <input type="text" value={name} onChange={e => setName(e.target.value)}
          className="input" placeholder="Camille Dupont" required />
      </div>
      <div>
        <label className="block mono-label mb-2">email</label>
        <input type="email" value={email} onChange={e => setEmail(e.target.value)}
          className="input" placeholder="vous@exemple.com" required autoComplete="email" />
      </div>
      <div>
        <label className="block mono-label mb-2">mot de passe</label>
        <input type="password" value={password} onChange={e => setPassword(e.target.value)}
          className="input" placeholder="8 caractères minimum" required minLength={8} autoComplete="new-password" />
      </div>

      {error && (
        <div className="rounded-byuS border border-rose/30 bg-rose/10 text-rose text-[13px] px-4 py-2.5 font-mono">
          ✗ {error}
        </div>
      )}

      <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3 disabled:opacity-50">
        {loading ? "Création…" : "Créer mon compte →"}
      </button>
    </form>
  );
}
