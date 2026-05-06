import { STEPS } from "@/lib/constants";

export default function HowItWorks() {
  return (
    <section className="container-xl py-20">
      <div className="max-w-3xl">
        <p className="eyebrow">// process</p>
        <h2 className="h2 mt-4">
          4 étapes. Un produit livré,{" "}
          <span className="gradient-text">clé en main</span>.
        </h2>
      </div>

      <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-4 relative">
        {STEPS.map((s, i) => (
          <div key={s.n} className="card card-hover p-5 relative">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] text-violet tracking-[0.2em]">
                STEP {s.n}
              </span>
              <span className="h-6 w-6 rounded-full bg-violet/10 border border-violet/30 flex items-center justify-center text-[11px] text-violet font-bold">
                {i + 1}
              </span>
            </div>
            <h3 className="mt-4 font-display font-bold text-[17px] text-fg">
              {s.title}
            </h3>
            <p className="mt-2 text-fg3 text-[13.5px] leading-relaxed">{s.text}</p>
            {i < STEPS.length - 1 && (
              <div className="hidden lg:block absolute top-1/2 -right-2 h-px w-4 bg-border" />
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
