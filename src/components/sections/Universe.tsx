"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { PLANETS } from "@/lib/planets";
import type { UniverseSceneHandle } from "@/components/canvas/UniverseScene";

const UniverseScene = dynamic(() => import("@/components/canvas/UniverseScene"), {
  ssr: false,
  loading: () => (
    <div className="fixed inset-0 flex items-center justify-center" style={{ background: "#010108" }}>
      <div className="flex flex-col items-center gap-4">
        <div className="h-12 w-12 rounded-full border-2 border-violet border-t-transparent animate-spin" />
        <p className="font-mono text-[12px] text-fg-3">Chargement de l'univers…</p>
      </div>
    </div>
  ),
});

export default function Universe() {
  const sceneRef = useRef<UniverseSceneHandle>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [activePlanet, setActivePlanet] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [modalPlanet, setModalPlanet] = useState<number | null>(null);
  const rafRef = useRef<number>(0);
  const lastProgress = useRef(0);

  const handlePlanetClick = useCallback((idx: number) => {
    setModalPlanet(idx);
  }, []);

  const closeModal = useCallback(() => setModalPlanet(null), []);

  const totalSections = PLANETS.length;
  const sectionHeight = typeof window !== "undefined" ? window.innerHeight : 800;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const onScroll = () => {
      const scrollable = container.scrollHeight - window.innerHeight;
      const progress = Math.max(0, Math.min(1, window.scrollY / scrollable));

      cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        sceneRef.current?.setScroll(progress);
        lastProgress.current = progress;

        const active = Math.round(progress * (totalSections - 1));
        setActivePlanet(active);
        setScrollProgress(progress);
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(rafRef.current);
    };
  }, [totalSections]);

  const planet = PLANETS[activePlanet];

  return (
    <>
      {/* Scroll container — height drives camera */}
      <div
        ref={containerRef}
        style={{ height: `${totalSections * 100}vh` }}
        className="relative"
      >
        {/* Fixed canvas — fills viewport */}
        <div className="fixed inset-0 z-0">
          <UniverseScene ref={sceneRef} onPlanetClick={handlePlanetClick} />
        </div>

        {/* Fixed UI overlays */}
        <div className="fixed inset-0 z-10 pointer-events-none flex flex-col justify-between pb-[42px]">
          {/* Top hint (intro only) */}
          {activePlanet === 0 && (
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <div
                className="text-center px-6 transition-all duration-700"
                style={{ opacity: Math.max(0, 1 - scrollProgress * 8) }}
              >
                <p className="font-mono text-[11px] text-fg-3 tracking-[0.25em] uppercase mb-4 animate-fade-up">
                  <span className="live-dot mr-2" />marketplace IA · by you
                </p>
                <h1 className="font-display font-black text-[clamp(52px,10vw,130px)] leading-[0.88] tracking-[-0.04em] text-white mb-6 animate-fade-up">
                  BY YOU.
                </h1>
                <p className="text-[clamp(14px,1.5vw,18px)] text-fg-2 max-w-lg mx-auto mb-8 animate-fade-up">
                  Un brief, une IA qui décompose, des développeurs qui exécutent.
                </p>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pointer-events-auto">
                  <Link href="/nouveau-projet" className="btn-primary text-[15px] px-8 py-3.5">
                    Décrire mon projet →
                  </Link>
                  <span className="font-mono text-[12px] text-fg-4">
                    Scroll pour explorer l'univers ↓
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Planet info HUD (planets 1-8) */}
          {activePlanet > 0 && (
            <div
              className="absolute bottom-16 left-0 right-0 flex flex-col items-center gap-3 pointer-events-none transition-all duration-500"
              style={{ opacity: Math.min(1, (scrollProgress * (totalSections - 1) - activePlanet + 1) * 4) }}
            >
              <div className="text-center max-w-2xl px-6">
                <p className="font-mono text-[11px] text-fg-3 uppercase tracking-[0.2em] mb-2">
                  {planet.priceFrom
                    ? `À partir de ${(planet.priceFrom as number).toLocaleString("fr-FR")} € · ${planet.etaDays}`
                    : "BY YOU"}
                </p>
                <h2 className="font-display font-black text-[clamp(32px,6vw,72px)] text-white leading-[0.92] tracking-[-0.02em]">
                  {planet.name}
                </h2>
                <p className="mt-3 text-[clamp(13px,1.5vw,16px)] text-fg-2">{planet.tagline}</p>
                <p className="mt-2 font-mono text-[11px] text-fg-4">{planet.sub}</p>
                {activePlanet > 0 && (
                  <Link
                    href={`/nouveau-projet?kind=${planet.id}`}
                    className="btn-primary mt-5 inline-flex text-[14px] pointer-events-auto"
                  >
                    Commander ce service →
                  </Link>
                )}
              </div>
            </div>
          )}

          {/* Progress dots */}
          <div className="absolute right-6 top-1/2 -translate-y-1/2 flex flex-col gap-2.5">
            {PLANETS.map((_, i) => (
              <button
                key={i}
                className="pointer-events-auto transition-all duration-300"
                onClick={() => {
                  const scrollable = document.body.scrollHeight - window.innerHeight;
                  const target = (i / (totalSections - 1)) * scrollable;
                  window.scrollTo({ top: target, behavior: "smooth" });
                }}
                aria-label={PLANETS[i].name}
              >
                <span
                  className="block rounded-full transition-all duration-300"
                  style={{
                    width: i === activePlanet ? 8 : 4,
                    height: i === activePlanet ? 8 : 4,
                    background: i === activePlanet ? "#7C5CFF" : "rgba(255,255,255,0.2)",
                    boxShadow: i === activePlanet ? "0 0 8px #7C5CFF" : "none",
                  }}
                />
              </button>
            ))}
          </div>

          {/* Planet counter */}
          <div className="absolute bottom-12 right-6 font-mono text-[11px] text-fg-4 text-right">
            <div className="text-fg-2 font-bold text-[13px]">
              {String(activePlanet).padStart(2, "0")}
            </div>
            <div>/ {String(PLANETS.length - 1).padStart(2, "0")}</div>
          </div>

          {/* Drag hint */}
          {activePlanet > 0 && (
            <div className="absolute bottom-12 left-6 font-mono text-[10px] text-fg-4 flex items-center gap-2">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <circle cx="7" cy="7" r="6" stroke="currentColor" strokeOpacity="0.4" />
                <path d="M7 4v6M4 7h6" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
              Glisser pour tourner
            </div>
          )}
        </div>
      </div>

      {/* ── Planet modal ─────────────────────────────────────────────────── */}
      {modalPlanet !== null && (() => {
        const mp = PLANETS[modalPlanet];
        return (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            onClick={closeModal}
          >
            {/* Backdrop */}
            <div
              className="absolute inset-0"
              style={{
                background: "radial-gradient(ellipse at center, rgba(1,1,8,0.85) 0%, rgba(1,1,8,0.97) 100%)",
                backdropFilter: "blur(12px)",
                WebkitBackdropFilter: "blur(12px)",
              }}
            />

            {/* Stars overlay (pure CSS) */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
              {Array.from({ length: 60 }).map((_, i) => (
                <span
                  key={i}
                  className="absolute rounded-full bg-white"
                  style={{
                    width: Math.random() > 0.7 ? 2 : 1,
                    height: Math.random() > 0.7 ? 2 : 1,
                    top: `${Math.random() * 100}%`,
                    left: `${Math.random() * 100}%`,
                    opacity: 0.2 + Math.random() * 0.5,
                  }}
                />
              ))}
            </div>

            {/* Card */}
            <div
              className="relative w-full max-w-lg rounded-2xl p-8 overflow-hidden"
              style={{
                background: "linear-gradient(135deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.02) 100%)",
                border: `1px solid ${mp.atmosphereColor}30`,
                boxShadow: `0 0 80px ${mp.atmosphereColor}18, 0 0 200px ${mp.color}10, inset 0 1px 0 rgba(255,255,255,0.08)`,
              }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Planet glow */}
              <div
                className="absolute -top-20 -right-20 h-64 w-64 rounded-full blur-[80px] pointer-events-none"
                style={{ background: `${mp.atmosphereColor}20` }}
              />
              <div
                className="absolute -bottom-16 -left-16 h-48 w-48 rounded-full blur-[60px] pointer-events-none"
                style={{ background: `${mp.color}15` }}
              />

              {/* Close */}
              <button
                onClick={closeModal}
                className="absolute top-4 right-4 h-8 w-8 rounded-full flex items-center justify-center transition-colors"
                style={{
                  background: "rgba(255,255,255,0.05)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  color: "rgba(255,255,255,0.5)",
                }}
              >
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                  <path d="M1 1l10 10M11 1L1 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
              </button>

              {/* Planet orbit indicator */}
              <div className="flex items-center gap-3 mb-6">
                <div className="relative h-10 w-10 flex-shrink-0">
                  <div
                    className="absolute inset-0 rounded-full animate-ping opacity-20"
                    style={{ background: mp.atmosphereColor }}
                  />
                  <div
                    className="relative h-full w-full rounded-full flex items-center justify-center text-[10px] font-mono font-bold"
                    style={{
                      background: `radial-gradient(circle, ${mp.color}, ${mp.emissive})`,
                      boxShadow: `0 0 20px ${mp.atmosphereColor}60`,
                      color: "rgba(255,255,255,0.9)",
                    }}
                  >
                    {String(modalPlanet).padStart(2, "0")}
                  </div>
                </div>
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.25em]" style={{ color: mp.atmosphereColor }}>
                    ✦ Service BYU · Planète {String(modalPlanet).padStart(2, "0")}
                  </p>
                  <h2 className="font-display font-black text-[28px] leading-tight tracking-[-0.02em] text-white">
                    {mp.name}
                  </h2>
                </div>
              </div>

              {/* Divider */}
              <div className="h-px mb-6" style={{ background: `linear-gradient(90deg, ${mp.atmosphereColor}40, transparent)` }} />

              {/* Description */}
              <p className="text-[15px] text-fg-1 leading-relaxed mb-2">{mp.tagline}</p>
              <p className="font-mono text-[11px] text-fg-4 mb-6">{mp.sub}</p>

              {/* Stats */}
              {mp.priceFrom && (
                <div className="flex items-center gap-6 mb-7 p-4 rounded-xl" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
                  <div>
                    <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-fg-4 mb-1">Prix</p>
                    <p className="font-display font-bold text-[22px] text-white">
                      {(mp.priceFrom as number).toLocaleString("fr-FR")} €
                    </p>
                    <p className="font-mono text-[9px] text-fg-4">à partir de</p>
                  </div>
                  <div className="h-10 w-px" style={{ background: "rgba(255,255,255,0.08)" }} />
                  <div>
                    <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-fg-4 mb-1">Délai</p>
                    <p className="font-display font-bold text-[22px] text-white">{mp.etaDays as string}</p>
                    <p className="font-mono text-[9px] text-fg-4">livraison garantie</p>
                  </div>
                  <div className="h-10 w-px" style={{ background: "rgba(255,255,255,0.08)" }} />
                  <div>
                    <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-fg-4 mb-1">Qualité</p>
                    <p className="font-display font-bold text-[22px] text-white">★★★★★</p>
                    <p className="font-mono text-[9px] text-fg-4">satisfait ou remboursé</p>
                  </div>
                </div>
              )}

              {/* CTA */}
              <div className="flex gap-3">
                <Link
                  href={`/nouveau-projet?kind=${mp.id}`}
                  className="flex-1 text-center py-3.5 px-6 rounded-xl font-mono font-bold text-[13px] text-white transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
                  style={{
                    background: `linear-gradient(135deg, ${mp.color}, ${mp.emissive})`,
                    boxShadow: `0 4px 24px ${mp.atmosphereColor}40`,
                  }}
                  onClick={closeModal}
                >
                  Démarrer ce projet →
                </Link>
                <button
                  onClick={closeModal}
                  className="py-3.5 px-5 rounded-xl font-mono text-[12px] text-fg-3 transition-colors hover:text-white"
                  style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }}
                >
                  Continuer l'exploration
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </>
  );
}
