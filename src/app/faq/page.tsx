import type { Metadata } from "next";
import { FAQ } from "@/lib/constants";
import CTA from "@/components/CTA";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Toutes les réponses sur BYU : prix, dev, paiement, livraison.",
};

export default function FAQPage() {
  return (
    <>
      <section className="relative border-b border-border overflow-hidden">
        <div className="absolute inset-0 grid-bg opacity-40 mask-fade-b pointer-events-none" />
        <div className="container-xl relative pt-16 md:pt-20 pb-12">
          <p className="eyebrow">// faq</p>
          <h1 className="h1 mt-4 max-w-4xl">Questions <span className="gradient-text">fréquentes</span>.</h1>
          <p className="mt-5 max-w-2xl text-[17px] text-fg2">
            Si votre question n'est pas là, envoyez-nous un message — on
            répond en moins de 2h.
          </p>
        </div>
      </section>

      <section className="container-xl py-14 max-w-3xl">
        <div className="space-y-3">
          {FAQ.map((f, i) => (
            <details
              key={i}
              className="card card-hover group p-0 overflow-hidden"
            >
              <summary className="cursor-pointer list-none flex items-center justify-between gap-4 p-5">
                <span className="flex items-center gap-3 pr-6">
                  <span className="font-mono text-[11px] text-violet tracking-[0.2em]">
                    Q{String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="font-semibold text-fg text-[15px]">{f.q}</span>
                </span>
                <span className="text-violet text-xl leading-none group-open:rotate-45 transition-transform">
                  +
                </span>
              </summary>
              <div className="px-5 pb-5 pt-0 text-fg2 text-[14px] leading-relaxed border-t border-border">
                <p className="pt-4">{f.a}</p>
              </div>
            </details>
          ))}
        </div>
      </section>

      <CTA />
    </>
  );
}
