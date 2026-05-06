import Link from "next/link";
import type { ServiceCategory } from "@/lib/constants";
import { formatEUR } from "@/lib/constants";

export default function ServiceCard({ s }: { s: ServiceCategory }) {
  return (
    <Link
      href={`/services#${s.kind}`}
      className="group card card-hover p-5 block relative overflow-hidden"
    >
      <div className="flex items-start justify-between">
        <div
          className="h-11 w-11 rounded-byuS flex items-center justify-center text-xl border"
          style={{
            background: `${s.bg}`,
            color: s.fg,
            borderColor: `${s.fg}33`,
          }}
        >
          {s.emoji}
        </div>
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-fg4">
          {String(s.kind).padStart(3, "0")}
        </span>
      </div>

      <div className="mt-4">
        <div className="flex items-baseline gap-2">
          <h3 className="font-display font-bold text-[17px] tracking-tight text-fg">
            {s.title}
          </h3>
          <span className="font-mono text-[11px] text-fg4">·{s.kind}</span>
        </div>
        <p className="mt-1 text-fg3 text-[13px] leading-relaxed line-clamp-2">
          {s.subtitle}
        </p>
      </div>

      <div className="mt-5 pt-4 border-t border-border flex items-center justify-between text-[12.5px] font-mono">
        <span className="text-fg3">
          FROM <span className="text-fg font-semibold">{formatEUR(s.priceFrom)}</span>
        </span>
        <span className="text-teal">⏱ {s.etaDays}</span>
      </div>

      <div className="absolute inset-x-0 -bottom-px h-px bg-gradient-to-r from-transparent via-violet/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
    </Link>
  );
}
