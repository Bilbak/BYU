"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useCallback } from "react";
import type { ProjectStatus } from "@/types/db";

const FILTERS: { value: "all" | ProjectStatus; label: string }[] = [
  { value: "all", label: "tous" },
  { value: "draft", label: "draft" },
  { value: "quoting", label: "quoting" },
  { value: "quoted", label: "quoted" },
  { value: "paid", label: "paid" },
  { value: "building", label: "building" },
  { value: "delivered", label: "delivered" },
  { value: "cancelled", label: "cancelled" },
];

export default function StatusFilter({
  counts,
}: {
  counts: Record<string, number>;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const current = params.get("status") ?? "all";

  const onClick = useCallback(
    (value: string) => {
      const sp = new URLSearchParams(params.toString());
      if (value === "all") sp.delete("status");
      else sp.set("status", value);
      const q = sp.toString();
      router.push(`${pathname}${q ? `?${q}` : ""}`);
    },
    [params, pathname, router],
  );

  return (
    <div className="flex flex-wrap gap-1.5">
      {FILTERS.map((f) => {
        const active = current === f.value;
        const count = f.value === "all" ? counts.all : counts[f.value] ?? 0;
        return (
          <button
            key={f.value}
            type="button"
            onClick={() => onClick(f.value)}
            className={
              active
                ? "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold font-mono bg-violet/15 border-violet/40 text-violet"
                : "chip hover:border-borderStrong hover:text-fg transition-colors cursor-pointer"
            }
          >
            {f.label}
            <span className={active ? "text-violet/70" : "text-fg4"}>
              {count}
            </span>
          </button>
        );
      })}
    </div>
  );
}
