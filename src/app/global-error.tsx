"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="fr">
      <body style={{ background: "#07080B", color: "#E9ECF2", fontFamily: "system-ui, sans-serif", margin: 0, padding: "80px 20px" }}>
        <div style={{ maxWidth: 560, margin: "0 auto" }}>
          <div style={{ fontFamily: "monospace", fontSize: 11, color: "#FF6B8A", letterSpacing: "0.2em", textTransform: "uppercase" }}>
            $ global.error · fatal
          </div>
          <h1 style={{ fontSize: 48, fontWeight: 900, margin: "20px 0 10px", letterSpacing: "-0.04em" }}>
            Erreur fatale.
          </h1>
          <p style={{ color: "#C2C7D2", fontSize: 16, lineHeight: 1.6 }}>
            L'application a rencontré une erreur. Rafraîchissez la page ou réessayez plus tard.
          </p>
          <button
            onClick={reset}
            style={{
              marginTop: 24,
              background: "#7C5CFF",
              color: "#fff",
              border: "none",
              padding: "12px 20px",
              borderRadius: 10,
              fontWeight: 600,
              cursor: "pointer",
              fontSize: 14,
            }}
          >
            Rafraîchir
          </button>
          {error.digest && (
            <p style={{ marginTop: 40, fontFamily: "monospace", fontSize: 12, color: "#70768A" }}>
              digest: {error.digest}
            </p>
          )}
        </div>
      </body>
    </html>
  );
}
