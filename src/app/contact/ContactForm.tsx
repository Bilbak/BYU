"use client";

import { useActionState } from "react";
import { sendContact, type ContactState } from "./actions";

export default function ContactForm() {
  const [state, action, pending] = useActionState<ContactState, FormData>(sendContact, null);

  if (state?.ok) {
    return (
      <div role="status" className="card p-8 text-center">
        <div className="text-4xl mb-3" aria-hidden>✉️</div>
        <h2 className="font-display font-bold text-[22px] text-fg">Message envoyé.</h2>
        <p className="mt-2 text-fg-3">Merci ! Nous vous répondons par email, en général dans la journée ouvrée.</p>
      </div>
    );
  }

  return (
    <form action={action} className="card p-7 space-y-4">
      <div className="hidden" aria-hidden>
        <label>Site web<input name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        <label className="block">
          <span className="mono-label block mb-2">nom *</span>
          <input name="name" required maxLength={100} className="input" autoComplete="name" />
        </label>
        <label className="block">
          <span className="mono-label block mb-2">email *</span>
          <input name="email" type="email" required maxLength={200} className="input" autoComplete="email" />
        </label>
      </div>
      <label className="block">
        <span className="mono-label block mb-2">sujet</span>
        <select name="topic" className="input" defaultValue="projet">
          <option value="projet">Une question sur un projet</option>
          <option value="devis">Un devis sur mesure</option>
          <option value="dev">Devenir développeur BYU</option>
          <option value="support">Support / problème technique</option>
          <option value="presse">Presse & partenariats</option>
          <option value="autre">Autre</option>
        </select>
      </label>
      <label className="block">
        <span className="mono-label block mb-2">message *</span>
        <textarea name="message" required minLength={20} maxLength={5000} rows={7} className="textarea text-[14px]" />
      </label>
      {state?.error && <p role="alert" className="font-mono text-[13px] text-rose">✗ {state.error}</p>}
      <button type="submit" disabled={pending} className="btn-primary px-8 py-3 disabled:opacity-50">
        {pending ? "Envoi…" : "Envoyer →"}
      </button>
    </form>
  );
}
