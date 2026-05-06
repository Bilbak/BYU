import type { ProjectStatus, ModuleStatus, PaymentStatus, MissionStatus, PayoutStatus } from "@/types/db";

const LABELS: Record<string, { label: string; cls: string }> = {
  // project
  draft: { label: "DRAFT", cls: "bg-fg4/20 text-fg2 border-fg4/30" },
  quoting: { label: "QUOTING", cls: "bg-violet/10 text-violet border-violet/30" },
  quoted: { label: "QUOTED", cls: "bg-violet/10 text-violet border-violet/30" },
  paid: { label: "PAID", cls: "bg-lime/10 text-lime border-lime/30" },
  building: { label: "BUILDING", cls: "bg-amber/10 text-amber border-amber/30" },
  delivered: { label: "DELIVERED", cls: "bg-teal/10 text-teal border-teal/30" },
  cancelled: { label: "CANCELLED", cls: "bg-rose/10 text-rose border-rose/30" },
  // module
  pending: { label: "PENDING", cls: "bg-fg4/20 text-fg2 border-fg4/30" },
  offered: { label: "OFFERED", cls: "bg-violet/10 text-violet border-violet/30" },
  assigned: { label: "ASSIGNED", cls: "bg-cyan/10 text-cyan border-cyan/30" },
  in_progress: { label: "IN PROGRESS", cls: "bg-amber/10 text-amber border-amber/30" },
  submitted: { label: "SUBMITTED", cls: "bg-violet/10 text-violet border-violet/30" },
  revision: { label: "REVISION", cls: "bg-rose/10 text-rose border-rose/30" },
  accepted: { label: "ACCEPTED", cls: "bg-teal/10 text-teal border-teal/30" },
  // mission / payout
  rejected: { label: "REJECTED", cls: "bg-rose/10 text-rose border-rose/30" },
  expired: { label: "EXPIRED", cls: "bg-fg4/20 text-fg2 border-fg4/30" },
  // payment
  held: { label: "HELD", cls: "bg-amber/10 text-amber border-amber/30" },
  released: { label: "RELEASED", cls: "bg-teal/10 text-teal border-teal/30" },
  refunded: { label: "REFUNDED", cls: "bg-fg4/20 text-fg2 border-fg4/30" },
  failed: { label: "FAILED", cls: "bg-rose/10 text-rose border-rose/30" },
};

type AnyStatus = ProjectStatus | ModuleStatus | MissionStatus | PaymentStatus | PayoutStatus;

export default function StatusBadge({ status }: { status: AnyStatus }) {
  const s = LABELS[status] ?? { label: String(status).toUpperCase(), cls: "bg-fg4/20 text-fg2 border-fg4/30" };
  return (
    <span
      className={`inline-flex rounded border px-2 py-0.5 text-[10px] font-mono font-bold tracking-[0.15em] ${s.cls}`}
    >
      {s.label}
    </span>
  );
}
