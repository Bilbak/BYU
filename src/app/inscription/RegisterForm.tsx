"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export default function RegisterForm() {
  const router = useRouter();
  const params = useSearchParams();
  const initialRole = (params.get("role") === "dev" ? "dev" : "client") as "client" | "dev";

  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"client" | "dev">(initialRole);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setLoading(true);

    const supabase = createSupabaseBrowserClient();
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { display_name: displayName, role },
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (error) {
      setErr(error.message);
      setLoading(false);
      return;
    }

    if (data.user) {
      await supabase.from("profiles").upsert(
        { id: data.user.id, display_name: displayName, role, locale: "fr" },
        { onConflict: "id" },
      );
      if (role === "dev") {
        await supabase.from("dev_profiles").upsert(
          {
            profile_id: data.user.id,
            bio: "",
            stack: [],
            kinds: [],
            accepts_missions: true,
          },
          { onConflict: "profile_id" },
        );
      }
    }

    router.push(role === "dev" ? "/dev/onboarding" : "/compte?welcome=1");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="card p-6 md:p-8 space-y-4">
      <div className="flex items-center gap-2 pb-2 border-b border-border">
        <span className="h-2 w-2 rounded-full bg-rose/80" />
        <span className="h-2 w-2 rounded-full bg-amber/80" />
        <span className="h-2 w-2 rounded-full bg-teal/80" />
        <span className="ml-2 font-mono text-[11px] text-fg3">
          auth.sign_up
        </span>
      </div>

      <div>
        <span className="block mono-label mb-1.5">role</span>
        <div className="grid grid-cols-2 gap-2">
          {(["client", "dev"] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRole(r)}
              className={`rounded-byuS border px-4 py-3 text-[13px] font-semibold font-mono transition-colors ${
                role === r
                  ? "bg-violet/15 border-violet/40 text-violet shadow-glow"
                  : "bg-elev border-border text-fg3 hover:border-borderStrong hover:text-fg"
              }`}
            >
              {r === "client" ? "// CLIENT" : "// DEVELOPER"}
            </button>
          ))}
        </div>
      </div>

      <label className="block">
        <span className="block mono-label mb-1.5">display_name</span>
        <input
          type="text"
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          required
          minLength={2}
          className="input-dark"
        />
      </label>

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
        <p className="mt-1 font-mono text-[11px] text-fg4">// min 6 chars</p>
      </label>

      {err && (
        <div className="rounded-byuS bg-rose/10 border border-rose/30 text-rose text-[13px] px-3 py-2 font-mono">
          ✗ {err}
        </div>
      )}

      <button type="submit" disabled={loading} className="btn-primary w-full disabled:opacity-50">
        {loading ? "Création…" : "Créer mon compte →"}
      </button>

      <p className="font-mono text-[11px] text-fg4">
        // en créant votre compte, vous acceptez nos CGU.
      </p>
    </form>
  );
}
