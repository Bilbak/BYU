"use client";

import { useRef } from "react";
import Link from "next/link";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { SERVICES } from "@/lib/constants";

const FEATURES: Record<string, string[]> = {
  site:    ["Design sur-mesure", "CMS & SEO", "Responsive", "Hébergement 1 an"],
  app:     ["iOS & Android", "Push notifications", "Auth & paiement", "Publication stores"],
  landing: ["1 page convertissante", "A/B tests", "Analytics", "Copy pro inclus"],
  shop:    ["Catalogue produits", "Paiement Stripe", "Dashboard admin", "Suivi commandes"],
  dash:    ["Auth & rôles", "Graphiques temps-réel", "Exports", "API connectée"],
  ai:      ["OpenAI / Claude", "RAG & mémoire", "Intégration Slack", "Analytics d'usage"],
  brand:   ["Logo SVG + variantes", "Charte complète", "Templates Canva", "Guidelines PDF"],
  api:     ["Node / Go / Python", "Postgres / Supabase", "Auth & webhooks", "Docs Swagger"],
};

export default function Services() {
  const container = useRef<HTMLElement>(null);

  useGSAP(() => {
    const { ScrollTrigger } = require("gsap/ScrollTrigger");
    gsap.registerPlugin(ScrollTrigger);
    gsap.from(".service-card", {
      scrollTrigger: { trigger: container.current, start: "top 75%" },
      opacity: 0,
      y: 50,
      duration: 0.7,
      stagger: 0.08,
      ease: "power3.out",
    });
  }, { scope: container });

  return (
    <section ref={container} className="section" id="services">
      <div className="container-xl">
        <div className="flex items-end justify-between gap-6 mb-14 flex-wrap">
          <div>
            <p className="eyebrow mb-4">// services · 8 catégories</p>
            <h2 className="text-[clamp(36px,5vw,64px)] font-display font-black leading-[0.95] tracking-[-0.02em]">
              Ce qu'on <span className="gradient-text">livre.</span>
            </h2>
          </div>
          <Link href="/services" className="btn-outline">
            Voir les détails →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {SERVICES.map((s) => (
            <Link
              key={s.kind}
              href={`/nouveau-projet?kind=${s.kind}`}
              className="service-card group card card-hover p-6 flex flex-col gap-4 relative overflow-hidden"
            >
              {/* Accent glow on hover */}
              <div
                className="absolute -top-16 -right-16 h-32 w-32 rounded-full opacity-0 group-hover:opacity-20 transition-opacity duration-500 blur-2xl pointer-events-none"
                style={{ background: s.accentColor }}
              />

              <div className="flex items-start justify-between">
                <span
                  className="font-mono text-[10px] uppercase tracking-[0.2em] px-2 py-1 rounded-full border"
                  style={{ color: s.accentColor, borderColor: `${s.accentColor}40`, background: `${s.accentColor}15` }}
                >
                  /{s.kind}
                </span>
                <span className="font-mono text-[10px] text-fg-4">
                  {s.etaDays}j
                </span>
              </div>

              <div>
                <h3 className="font-display font-bold text-[16px] text-fg">{s.title}</h3>
                <p className="mt-1.5 text-[12.5px] text-fg-3 leading-relaxed">{s.subtitle}</p>
              </div>

              <ul className="mt-auto space-y-1.5">
                {FEATURES[s.kind].map((f) => (
                  <li key={f} className="flex items-center gap-2 text-[12px] text-fg-3">
                    <span className="h-px w-3 shrink-0" style={{ background: s.accentColor }} />
                    {f}
                  </li>
                ))}
              </ul>

              <div className="pt-4 border-t border-border flex items-center justify-between">
                <div>
                  <div className="text-[11px] font-mono text-fg-4">À partir de</div>
                  <div className="text-[17px] font-display font-bold text-fg">{s.priceFrom.toLocaleString("fr-FR")} €</div>
                </div>
                <span className="text-fg-4 group-hover:text-fg group-hover:translate-x-1 transition-all duration-300 text-lg">→</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
