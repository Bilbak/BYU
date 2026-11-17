"use client";

import { useRef } from "react";
import Link from "next/link";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";

export default function CTA() {
  const container = useRef<HTMLElement>(null);

  useGSAP(() => {
    const { ScrollTrigger } = require("gsap/ScrollTrigger");
    gsap.registerPlugin(ScrollTrigger);
    gsap.from(".cta-content > *", {
      scrollTrigger: { trigger: container.current, start: "top 75%" },
      opacity: 0,
      y: 30,
      duration: 0.7,
      stagger: 0.12,
      ease: "power3.out",
    });
  }, { scope: container });

  return (
    <section ref={container} className="section relative overflow-hidden">
      {/* Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[400px] w-[600px] rounded-full bg-violet/10 blur-[100px] pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[200px] w-[300px] rounded-full bg-teal/8 blur-[80px] pointer-events-none" />

      <div className="container-xl relative">
        <div className="cta-content max-w-2xl mx-auto text-center">
          <p className="eyebrow mb-4 justify-center">// prêt à démarrer</p>
          <h2 className="text-[clamp(40px,6vw,80px)] font-display font-black leading-[0.92] tracking-[-0.03em]">
            Votre projet,<br />
            <span className="gradient-text">BY YOU.</span>
          </h2>
          <p className="mt-6 text-[16px] text-fg-2 leading-relaxed max-w-lg mx-auto">
            Décrivez votre idée en quelques lignes. L'IA décompose, les devs exécutent.
            Livraison garantie en jours.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/nouveau-projet" className="btn-primary text-[15px] px-8 py-4 w-full sm:w-auto">
              Démarrer gratuitement →
            </Link>
            <Link href="/developpeurs" className="btn-outline text-[15px] px-8 py-4 w-full sm:w-auto">
              Je suis développeur
            </Link>
          </div>
          <p className="mt-4 font-mono text-[11px] text-fg-4">
            // gratuit de déposer un brief · aucun engagement
          </p>
        </div>
      </div>
    </section>
  );
}
