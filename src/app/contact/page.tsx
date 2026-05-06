import type { Metadata } from "next";
import ContactForm from "./ContactForm";

export const metadata: Metadata = {
  title: "Contact",
  description: "Une question ? On répond en < 2h.",
};

export default function ContactPage() {
  return (
    <>
      <section className="relative border-b border-border overflow-hidden">
        <div className="absolute inset-0 grid-bg opacity-40 mask-fade-b pointer-events-none" />
        <div className="container-xl relative pt-16 md:pt-20 pb-12">
          <p className="eyebrow">// contact</p>
          <h1 className="h1 mt-4 max-w-3xl">
            Une question ? <span className="gradient-text">On répond vite.</span>
          </h1>
          <p className="mt-5 max-w-2xl text-[17px] text-fg2">
            Équipe humaine, réponse en moins de 2h ouvrées. Pour un devis,
            passez par le formulaire de brief.
          </p>
        </div>
      </section>

      <section className="container-xl py-14 grid md:grid-cols-2 gap-10">
        <div>
          <div className="space-y-6 font-mono text-[13px]">
            <Item label="email.hello" value="hello@byu.dev" />
            <Item label="email.support" value="support@byu.dev" />
            <Item label="email.devs" value="devs@byu.dev" />
            <Item label="location" value="Paris, France" plain />
            <Item label="hours" value="Lun–Ven · 9h–19h CET" plain />
          </div>

          <div className="mt-10 card p-5">
            <div className="flex items-center gap-2">
              <span className="live-dot" />
              <span className="mono-label">response time · median</span>
            </div>
            <div className="mt-2 text-[40px] font-display font-black gradient-text leading-none">
              47 min
            </div>
            <p className="mt-2 text-[12.5px] text-fg3">
              basé sur les 30 derniers jours · réponses humaines uniquement
            </p>
          </div>
        </div>

        <ContactForm />
      </section>
    </>
  );
}

function Item({ label, value, plain }: { label: string; value: string; plain?: boolean }) {
  return (
    <div>
      <div className="text-[10.5px] uppercase tracking-[0.22em] text-fg4">
        {label}
      </div>
      {plain ? (
        <div className="text-fg text-[15px] mt-1">{value}</div>
      ) : (
        <a
          href={`mailto:${value}`}
          className="text-fg text-[15px] mt-1 inline-block hover:text-violet transition-colors"
        >
          {value}
        </a>
      )}
    </div>
  );
}
