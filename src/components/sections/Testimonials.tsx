"use client";

import { useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { TESTIMONIALS } from "@/lib/constants";

export default function Testimonials() {
  const container = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);

  useGSAP(() => {
    const { ScrollTrigger } = require("gsap/ScrollTrigger");
    gsap.registerPlugin(ScrollTrigger);
    gsap.from(".testimonial-section", {
      scrollTrigger: { trigger: container.current, start: "top 75%" },
      opacity: 0,
      y: 40,
      duration: 0.8,
      ease: "power3.out",
    });
  }, { scope: container });

  return (
    <section ref={container} className="section" id="temoignages">
      <div className="container-xl">
        <div className="testimonial-section max-w-3xl mx-auto text-center">
          <p className="eyebrow mb-4 justify-center">// clients · témoignages</p>
          <h2 className="text-[clamp(32px,4.5vw,56px)] font-display font-black leading-[0.95] tracking-[-0.02em] mb-12">
            Ce qu'ils en <span className="gradient-text">disent.</span>
          </h2>

          {/* Quote */}
          <div className="relative min-h-[180px]">
            {TESTIMONIALS.map((t, i) => (
              <div
                key={i}
                className="transition-all duration-500"
                style={{
                  opacity: i === active ? 1 : 0,
                  transform: i === active ? "translateY(0)" : "translateY(16px)",
                  position: i === active ? "relative" : "absolute",
                  inset: i === active ? "auto" : 0,
                  pointerEvents: i === active ? "auto" : "none",
                }}
              >
                <blockquote className="text-[clamp(16px,2vw,20px)] text-fg-2 leading-relaxed italic mb-6">
                  &ldquo;{t.text}&rdquo;
                </blockquote>
                <div className="flex items-center justify-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-gradient-to-br from-violet to-teal flex items-center justify-center text-white font-bold text-[13px]">
                    {t.name[0]}
                  </div>
                  <div className="text-left">
                    <div className="font-semibold text-[14px] text-fg">{t.name}</div>
                    <div className="font-mono text-[11px] text-fg-4">{t.role}</div>
                  </div>
                  <div className="ml-2 flex gap-0.5">
                    {Array.from({ length: 5 }).map((_, j) => (
                      <span key={j} className="text-amber text-[13px]">★</span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Dots */}
          <div className="flex items-center justify-center gap-2 mt-8">
            {TESTIMONIALS.map((_, i) => (
              <button
                key={i}
                onClick={() => setActive(i)}
                className="transition-all duration-300"
                aria-label={`Témoignage ${i + 1}`}
              >
                <span
                  className="block rounded-full transition-all duration-300"
                  style={{
                    width: i === active ? 24 : 6,
                    height: 6,
                    background: i === active ? "#7C5CFF" : "#3A4060",
                  }}
                />
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
