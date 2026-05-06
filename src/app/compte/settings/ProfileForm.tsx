"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import type { Profile } from "@/types/db";
import { updateProfile, deleteAccount } from "../actions";

export default function ProfileForm({
  email,
  profile,
}: {
  email: string;
  profile: Profile | null;
}) {
  const router = useRouter();
  const [displayName, setDisplayName] = useState(profile?.display_name ?? "");
  const [phone, setPhone] = useState(profile?.phone ?? "");
  const [locale, setLocale] = useState(profile?.locale ?? "fr");
  const [avatarUrl, setAvatarUrl] = useState(profile?.avatar_url ?? "");

  const [profileMsg, setProfileMsg] = useState<
    { kind: "ok" | "err"; text: string } | null
  >(null);
  const [isSaving, startSaving] = useTransition();

  // Password change
  const [newPwd, setNewPwd] = useState("");
  const [newPwd2, setNewPwd2] = useState("");
  const [pwdMsg, setPwdMsg] = useState<
    { kind: "ok" | "err"; text: string } | null
  >(null);
  const [isChangingPwd, setChangingPwd] = useState(false);

  // Delete account
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmText, setConfirmText] = useState("");
  const [delMsg, setDelMsg] = useState<string | null>(null);
  const [isDeleting, startDeleting] = useTransition();

  function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setProfileMsg(null);
    startSaving(async () => {
      const res = await updateProfile({
        display_name: displayName,
        phone,
        locale,
        avatar_url: avatarUrl,
      });
      if (!res.ok) {
        setProfileMsg({ kind: "err", text: res.error ?? "Erreur inconnue." });
      } else {
        setProfileMsg({ kind: "ok", text: "Profil mis à jour." });
        router.refresh();
      }
    });
  }

  async function changePassword(e: React.FormEvent) {
    e.preventDefault();
    setPwdMsg(null);

    if (newPwd.length < 6) {
      setPwdMsg({ kind: "err", text: "6 caractères minimum." });
      return;
    }
    if (newPwd !== newPwd2) {
      setPwdMsg({ kind: "err", text: "Les mots de passe ne correspondent pas." });
      return;
    }

    setChangingPwd(true);
    const supabase = createSupabaseBrowserClient();
    const { error } = await supabase.auth.updateUser({ password: newPwd });
    setChangingPwd(false);

    if (error) {
      setPwdMsg({ kind: "err", text: error.message });
      return;
    }
    setNewPwd("");
    setNewPwd2("");
    setPwdMsg({ kind: "ok", text: "Mot de passe mis à jour." });
  }

  function doDelete() {
    setDelMsg(null);
    if (confirmText !== "SUPPRIMER") {
      setDelMsg('Tapez "SUPPRIMER" pour confirmer.');
      return;
    }
    startDeleting(async () => {
      const res = await deleteAccount();
      if (!res.ok) {
        setDelMsg(res.error ?? "Erreur inconnue.");
        return;
      }
      // Signout côté client aussi
      const supabase = createSupabaseBrowserClient();
      await supabase.auth.signOut();
      router.push("/");
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      {/* Profil */}
      <form onSubmit={saveProfile} className="card p-6 md:p-8 space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-border">
          <span className="h-2 w-2 rounded-full bg-teal/80" />
          <span className="ml-2 font-mono text-[11px] text-fg3">
            profile.edit
          </span>
        </div>

        <label className="block">
          <span className="block mono-label mb-1.5">email</span>
          <input value={email} disabled className="input-dark opacity-60 cursor-not-allowed" />
          <p className="mt-1 font-mono text-[11px] text-fg4">
            // l'email ne peut pas être modifié ici
          </p>
        </label>

        <label className="block">
          <span className="block mono-label mb-1.5">display_name</span>
          <input
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            minLength={2}
            className="input-dark"
          />
        </label>

        <label className="block">
          <span className="block mono-label mb-1.5">phone</span>
          <input
            value={phone ?? ""}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+33 6 12 34 56 78"
            className="input-dark"
          />
        </label>

        <label className="block">
          <span className="block mono-label mb-1.5">locale</span>
          <select
            value={locale}
            onChange={(e) => setLocale(e.target.value)}
            className="input-dark"
          >
            <option value="fr">fr — Français</option>
            <option value="en">en — English</option>
          </select>
        </label>

        <label className="block">
          <span className="block mono-label mb-1.5">avatar_url</span>
          <input
            value={avatarUrl ?? ""}
            onChange={(e) => setAvatarUrl(e.target.value)}
            placeholder="https://…"
            className="input-dark"
          />
        </label>

        {profileMsg && (
          <div
            className={
              profileMsg.kind === "ok"
                ? "rounded-byuS bg-teal/10 border border-teal/30 text-teal text-[13px] px-3 py-2 font-mono"
                : "rounded-byuS bg-rose/10 border border-rose/30 text-rose text-[13px] px-3 py-2 font-mono"
            }
          >
            {profileMsg.kind === "ok" ? "✓ " : "✗ "}
            {profileMsg.text}
          </div>
        )}

        <div className="flex justify-end">
          <button type="submit" disabled={isSaving} className="btn-primary disabled:opacity-50">
            {isSaving ? "Enregistrement…" : "Enregistrer"}
          </button>
        </div>
      </form>

      {/* Password */}
      <form onSubmit={changePassword} className="card p-6 md:p-8 space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-border">
          <span className="h-2 w-2 rounded-full bg-amber/80" />
          <span className="ml-2 font-mono text-[11px] text-fg3">
            auth.password.change
          </span>
        </div>

        <label className="block">
          <span className="block mono-label mb-1.5">new_password</span>
          <input
            type="password"
            value={newPwd}
            onChange={(e) => setNewPwd(e.target.value)}
            minLength={6}
            className="input-dark"
          />
        </label>

        <label className="block">
          <span className="block mono-label mb-1.5">confirm_password</span>
          <input
            type="password"
            value={newPwd2}
            onChange={(e) => setNewPwd2(e.target.value)}
            minLength={6}
            className="input-dark"
          />
        </label>

        {pwdMsg && (
          <div
            className={
              pwdMsg.kind === "ok"
                ? "rounded-byuS bg-teal/10 border border-teal/30 text-teal text-[13px] px-3 py-2 font-mono"
                : "rounded-byuS bg-rose/10 border border-rose/30 text-rose text-[13px] px-3 py-2 font-mono"
            }
          >
            {pwdMsg.kind === "ok" ? "✓ " : "✗ "}
            {pwdMsg.text}
          </div>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isChangingPwd || newPwd.length < 6}
            className="btn-secondary disabled:opacity-50"
          >
            {isChangingPwd ? "Mise à jour…" : "Changer le mot de passe"}
          </button>
        </div>
      </form>

      {/* Danger zone */}
      <div className="card p-6 md:p-8 border-rose/30">
        <div className="flex items-center gap-2 pb-3 border-b border-border">
          <span className="h-2 w-2 rounded-full bg-rose/80" />
          <span className="ml-2 font-mono text-[11px] text-rose">
            danger.zone
          </span>
        </div>

        <h3 className="mt-4 font-display text-[18px] font-bold text-fg">
          Supprimer mon compte
        </h3>
        <p className="mt-2 text-[13.5px] text-fg2">
          Cette action supprime votre profil et vos projets en brouillon. Les
          projets payés sont conservés pour des raisons comptables.
        </p>

        {!confirmOpen ? (
          <div className="mt-5">
            <button
              type="button"
              onClick={() => setConfirmOpen(true)}
              className="btn-danger"
            >
              Supprimer mon compte
            </button>
          </div>
        ) : (
          <div className="mt-5 space-y-3">
            <label className="block">
              <span className="block mono-label mb-1.5">
                type "SUPPRIMER" pour confirmer
              </span>
              <input
                value={confirmText}
                onChange={(e) => setConfirmText(e.target.value)}
                className="input-dark font-mono"
                placeholder="SUPPRIMER"
              />
            </label>

            {delMsg && (
              <div className="rounded-byuS bg-rose/10 border border-rose/30 text-rose text-[13px] px-3 py-2 font-mono">
                ✗ {delMsg}
              </div>
            )}

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setConfirmOpen(false);
                  setConfirmText("");
                  setDelMsg(null);
                }}
                disabled={isDeleting}
                className="btn-ghost disabled:opacity-50"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={doDelete}
                disabled={isDeleting || confirmText !== "SUPPRIMER"}
                className="btn-danger disabled:opacity-50"
              >
                {isDeleting ? "Suppression…" : "Supprimer définitivement"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
