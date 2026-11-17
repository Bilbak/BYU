"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";

const HeroScene = dynamic(() => import("@/components/canvas/HeroScene"), { ssr: false });

gsap.registerPlugin();

export default function Hero() {
  const container = useRef<HTMLElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);

  useGSAP(() => {
    tl.current = gsap.timeline({ delay: 0.3 });
    tl.current
      .from(".hero-eyebrow",  { opacity: 0, y: 20, duration: 0.7, ease: "power3.out" })
      .from(".hero-title-1",  { opacity: 0, y: 40, duration: 0.8, ease: "power3.out" }, "-=0.4")
      .from(".hero-title-2",  { opacity: 0, y: 40, duration: 0.8, ease: "power3.out" }, "-=0.6")
      .from(".hero-sub",      { opacity: 0, y: 20, duration: 0.7, ease: "power3.out" }, "-=0.4")
      .from(".hero-cta",      { opacity: 0, y: 20, duration: 0.6, ease: "power3.out" }, "-=0.3")
      .from(".hero-chips",    { opacity: 0, y: 16, duration: 0.6, ease: "power3.out" }, "-=0.4")
      .from(".hero-scroll",   { opacity: 0, duration: 0.8, ease: "power2.out" }, "-=0.2");
  }, { scope: container });

  return (
    <section
      ref={container}
      className="relative flex min-h-screen items-center overflow-hidden"
    >
      {/* WebGL canvas */}
      <HeroScene />

      {/* Gradient overlays */}
      <div className="absolute inset-0 z-[1] bg-gradient-to-b from-bg/20 via-transparent to-bg pointer-events-none" />
      <div className="absolute inset-0 z-[1] bg-gradient-to-r from-bg/60 via-bg/20 to-transparent pointer-events-none" />

      {/* Grid bg */}
      <div className="absolute inset-0 z-[1] grid-bg opacity-20 pointer-events-none" />

      {/* Content */}
      <div className="container-xl relative z-10 pt-24 pb-16">
        <div className="max-w-3xl">
          {/* Eyebrow */}
          <div className="hero-eyebrow flex items-center gap-3 mb-6">
            <span className="live-dot" />
            <span className="eyebrow text-violet/80">marketplace IA · by you</span>
          </div>

          {/* Headline */}
          <h1 className="font-display font-black leading-[0.92] tracking-[-0.03em]">
            <span className="hero-title-1 block text-[clamp(56px,9vw,120px)] text-fg">
              Votre projet
            </span>
            <span className="hero-title-2 block text-[clamp(56px,9vw,120px)] gradient-text">
              BY YOU.
            </span>
          </h1>

          {/* Sub */}
          <p className="hero-sub mt-6 max-w-xl text-[clamp(15px,1.4vw,18px)] text-fg-2 leading-relaxed">
            Un brief, une IA qui décompose, des développeurs top-rated qui exécutent.
            Livraison en jours — pas en mois.
          </p>

          {/* CTAs */}
          <div className="hero-cta mt-8 flex flex-wrap items-center gap-4">
            <Link href="/nouveau-projet" className="btn-primary text-[15px] px-7 py-3.5">
              Décrire mon projet →
            </Link>
            <Link href="/comment-ca-marche" className="btn-ghost text-[15px]">
              Comment ça marche ?
            </Link>
          </div>

          {/* Chips */}
          <div className="hero-chips mt-8 flex flex-wrap gap-2">
            {["Site internet", "App mobile", "Landing page", "E-commerce", "Outil IA"].map((s) => (
              <span key={s} className="chip text-[12px]">{s}</span>
            ))}
            <span className="chip text-[12px] text-fg-4">+ 3 autres</span>
          </div>
        </div>

        {/* Stats row */}
        <div className="mt-16 grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-2xl">
          {[
            { v: "500+", l: "projets livrés" },
            { v: "98%",  l: "clients satisfaits" },
            { v: "72h",  l: "délai moyen MVP" },
            { v: "5%",   l: "commission" },
          ].map((s, i) => (
            <div key={i} className="hero-cta border border-border/60 rounded-byu p-4 bg-surface/40 backdrop-blur-sm">
              <div className="text-[26px] font-display font-black gradient-text leading-none">{s.v}</div>
              <div className="mt-1 text-[11px] font-mono text-fg-4 uppercase tracking-wider">{s.l}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="hero-scroll absolute bottom-8 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2">
        <span className="font-mono text-[10px] tracking-widest text-fg-4 uppercase">scroll</span>
        <div className="h-8 w-px bg-gradient-to-b from-violet/40 to-transparent animate-pulse" />
      </div>
    </section>
  );
}
