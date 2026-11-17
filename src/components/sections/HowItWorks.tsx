"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { STEPS } from "@/lib/constants";

export default function HowItWorks() {
  const container = useRef<HTMLElement>(null);

  useGSAP(() => {
    const { ScrollTrigger } = require("gsap/ScrollTrigger");
    gsap.registerPlugin(ScrollTrigger);
    gsap.from(".step-item", {
      scrollTrigger: { trigger: container.current, start: "top 70%" },
      opacity: 0,
      x: -40,
      duration: 0.8,
      stagger: 0.15,
      ease: "power3.out",
    });
    gsap.from(".step-line", {
      scrollTrigger: { trigger: container.current, start: "top 70%" },
      scaleY: 0,
      transformOrigin: "top",
      duration: 1.2,
      ease: "power3.inOut",
    });
  }, { scope: container });

  return (
    <section ref={container} className="section bg-surface/40 relative overflow-hidden" id="comment-ca-marche">
      <div className="absolute inset-0 grid-bg opacity-10 pointer-events-none" />

      <div className="container-xl relative">
        <div className="max-w-2xl mb-16">
          <p className="eyebrow mb-4">// process · 4 étapes</p>
          <h2 className="text-[clamp(36px,5vw,64px)] font-display font-black leading-[0.95] tracking-[-0.02em]">
            Simple comme<br />
            <span className="gradient-text">envoyer un message.</span>
          </h2>
        </div>

        <div className="grid md:grid-cols-2 gap-8 lg:gap-16">
          {STEPS.map((step, i) => (
            <div key={step.n} className="step-item flex gap-6">
              {/* Number */}
              <div className="flex flex-col items-center shrink-0">
                <div className="h-12 w-12 rounded-byu border border-violet/30 bg-violet-soft flex items-center justify-center font-mono text-[13px] font-bold text-violet">
                  {step.n}
                </div>
                {i < STEPS.length - 1 && (
                  <div className="step-line mt-3 w-px flex-1 min-h-[60px] bg-gradient-to-b from-violet/30 to-transparent" />
                )}
              </div>
              {/* Content */}
              <div className="pb-8">
                <h3 className="font-display font-bold text-[20px] text-fg mb-3">{step.title}</h3>
                <p className="text-[14px] text-fg-3 leading-relaxed">{step.text}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Callout */}
        <div className="mt-12 rounded-byu border border-teal/20 bg-teal/5 p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center gap-4 justify-between">
          <div>
            <p className="font-mono text-[12px] text-teal/70 uppercase tracking-wider mb-1">Garanti contractuellement</p>
            <p className="font-display font-bold text-[18px] text-fg">Délai respecté ou remboursé.</p>
          </div>
          <div className="flex items-center gap-3 font-mono text-[13px] text-fg-3">
            <span className="live-dot" />
            Support réponse &lt; 2h
          </div>
        </div>
      </div>
    </section>
  );
}
