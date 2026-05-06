import { TESTIMONIALS } from "@/lib/constants";

export default function Testimonials() {
  return (
    <section className="container-xl py-20">
      <div className="max-w-3xl">
        <p className="eyebrow">// testimonials</p>
        <h2 className="h2 mt-4">
          Ceux qui ne reviendront <span className="gradient-text">plus en arrière</span>.
        </h2>
      </div>
      <div className="mt-12 grid gap-4 md:grid-cols-3">
        {TESTIMONIALS.map((t, i) => (
          <figure
            key={t.name}
            className="card card-hover p-6 flex flex-col justify-between"
          >
            <div className="flex items-center justify-between mb-4">
              <span className="font-mono text-[10px] text-fg4 tracking-[0.2em]">
                CASE / {String(i + 1).padStart(3, "0")}
              </span>
              <span className="flex gap-0.5 text-amber text-[13px]">
                {"★★★★★"}
              </span>
            </div>
            <blockquote className="text-fg2 text-[14.5px] leading-relaxed">
              {t.text}
            </blockquote>
            <figcaption className="mt-6 flex items-center gap-3 pt-4 border-t border-border">
              <div className="h-9 w-9 rounded-full bg-violet/20 border border-violet/30 text-violet flex items-center justify-center font-bold text-sm font-mono">
                {t.name[0]}
              </div>
              <div>
                <div className="font-semibold text-[13.5px] text-fg">{t.name}</div>
                <div className="text-[11.5px] text-fg3 font-mono">{t.role}</div>
              </div>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
