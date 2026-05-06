"use client";

import { useState } from "react";

export default function ContactForm() {
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErr(null);
    setSending(true);

    const fd = new FormData(e.currentTarget);
    const payload = {
      name: String(fd.get("name") ?? ""),
      email: String(fd.get("email") ?? ""),
      subject: String(fd.get("subject") ?? ""),
      message: String(fd.get("message") ?? ""),
    };

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        setErr(data.error || "Erreur d'envoi. Réessayez dans un instant.");
        setSending(false);
        return;
      }
      setSent(true);
    } catch {
      setErr("Erreur réseau. Vérifiez votre connexion.");
    } finally {
      setSending(false);
    }
  }

  if (sent) {
    return (
      <div className="card p-10 flex flex-col items-center text-center">
        <div className="h-14 w-14 rounded-full bg-teal/20 border border-teal/40 text-teal flex items-center justify-center text-2xl">
          ✓
        </div>
        <h2 className="mt-4 text-2xl font-display font-bold text-fg">
          Message reçu.
        </h2>
        <p className="mt-2 text-fg3">
          On vous répond dans moins de 2h ouvrées.
        </p>
        <button
          type="button"
          onClick={() => setSent(false)}
          className="btn-ghost mt-6"
        >
          Envoyer un autre message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="card p-6 md:p-8 space-y-4" noValidate>
      <div className="flex items-center gap-2 pb-2 border-b border-border">
        <span className="h-2 w-2 rounded-full bg-rose/80" aria-hidden />
        <span className="h-2 w-2 rounded-full bg-amber/80" aria-hidden />
        <span className="h-2 w-2 rounded-full bg-teal/80" aria-hidden />
        <span className="ml-2 font-mono text-[11px] text-fg3">compose.msg</span>
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        <Field label="Nom" name="name" required minLength={2} maxLength={120} />
        <Field label="Email" name="email" type="email" required maxLength={160} />
      </div>
      <Field label="Sujet (optionnel)" name="subject" maxLength={160} />
      <div>
        <label htmlFor="message" className="block mono-label mb-1.5">
          Message
        </label>
        <textarea
          id="message"
          name="message"
          required
          minLength={10}
          maxLength={4000}
          rows={6}
          className="input-dark font-mono"
        />
      </div>
      {err && (
        <div
          role="alert"
          className="rounded-byuS bg-rose/10 border border-rose/30 text-rose text-[13px] px-3 py-2 font-mono"
        >
          ✗ {err}
        </div>
      )}
      <button
        type="submit"
        disabled={sending}
        className="btn-primary w-full disabled:opacity-50"
      >
        {sending ? "Envoi…" : "Envoyer →"}
      </button>
      <p className="font-mono text-[11px] text-fg4">
        // en envoyant, vous acceptez d'être recontacté à propos de votre demande.
      </p>
    </form>
  );
}

function Field({
  label,
  name,
  type = "text",
  required,
  minLength,
  maxLength,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  minLength?: number;
  maxLength?: number;
}) {
  const id = `field-${name}`;
  return (
    <div>
      <label htmlFor={id} className="block mono-label mb-1.5">
        {label}
      </label>
      <input
        id={id}
        name={name}
        type={type}
        required={required}
        minLength={minLength}
        maxLength={maxLength}
        className="input-dark"
      />
    </div>
  );
}
