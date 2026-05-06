import { STATS } from "@/lib/constants";

export default function Stats() {
  return (
    <section className="container-xl py-16">
      <div className="panel p-0 overflow-hidden">
        <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-y md:divide-y-0 divide-border">
          {STATS.map((s, i) => (
            <div key={s.label} className="p-8 relative group">
              <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-fg4 mb-3">
                {String(i + 1).padStart(2, "0")} · metric
              </div>
              <div className="text-4xl md:text-5xl font-display font-black tracking-tightest2 gradient-text">
                {s.value}
              </div>
              <div className="mt-2 text-[13px] text-fg3">{s.label}</div>
              <div className="absolute inset-0 bg-violet/0 group-hover:bg-violet/[0.03] transition-colors pointer-events-none" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
