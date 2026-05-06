import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "BYU — La marketplace IA qui livre votre projet digital";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OG() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          backgroundColor: "#07080B",
          color: "#fff",
          padding: 80,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          position: "relative",
          fontFamily: "sans-serif",
        }}
      >
        {/* violet blob */}
        <div
          style={{
            position: "absolute",
            top: -100,
            left: -120,
            width: 600,
            height: 600,
            backgroundColor: "#7C5CFF",
            opacity: 0.35,
            borderRadius: 9999,
            filter: "blur(120px)",
            display: "flex",
          }}
        />
        {/* teal blob */}
        <div
          style={{
            position: "absolute",
            bottom: -140,
            right: -100,
            width: 600,
            height: 600,
            backgroundColor: "#00D4AA",
            opacity: 0.25,
            borderRadius: 9999,
            filter: "blur(120px)",
            display: "flex",
          }}
        />

        {/* Logo + wordmark */}
        <div style={{ display: "flex", alignItems: "center", gap: 16, position: "relative" }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 14,
              backgroundColor: "#0B0D12",
              border: "1px solid #2A3040",
              color: "#00D4AA",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 32,
              fontWeight: 900,
            }}
          >
            B
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 36, fontWeight: 900, letterSpacing: -1.5 }}>BYU</div>
            <div
              style={{
                fontSize: 14,
                color: "#9096A6",
                letterSpacing: 3,
                textTransform: "uppercase",
              }}
            >
              BY · YOU
            </div>
          </div>
        </div>

        {/* Main title */}
        <div style={{ display: "flex", flexDirection: "column", gap: 20, position: "relative" }}>
          <div
            style={{
              fontSize: 72,
              fontWeight: 800,
              lineHeight: 1.05,
              letterSpacing: -3,
              maxWidth: 900,
              display: "flex",
              flexDirection: "column",
            }}
          >
            <span>Votre projet digital,</span>
            <span style={{ color: "#9F82FF" }}>orchestré par l&apos;IA.</span>
          </div>
          <div
            style={{
              fontSize: 22,
              color: "#C2C7D2",
              maxWidth: 800,
              lineHeight: 1.4,
              display: "flex",
            }}
          >
            La marketplace où l&apos;IA décompose votre brief et affecte chaque
            module au meilleur dev disponible. En 60 secondes.
          </div>
        </div>

        {/* Footer badges */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontSize: 16,
            color: "#9096A6",
            position: "relative",
          }}
        >
          <div style={{ display: "flex", gap: 32 }}>
            <span>✓ Devis gratuit · 2 min</span>
            <span>✓ Escrow Stripe</span>
            <span>✓ 127 devs online</span>
          </div>
          <span style={{ color: "#00D4AA" }}>byu.dev →</span>
        </div>
      </div>
    ),
    size,
  );
}
