import type { ModuleStatus } from "@/types/db";

export const DEV_MODULE_STATUS: Partial<Record<ModuleStatus, { label: string; cls: string }>> = {
  assigned:    { label: "À démarrer",       cls: "badge-quoting" },
  in_progress: { label: "En cours",         cls: "badge-building" },
  revision:    { label: "Révision demandée", cls: "badge-cancelled" },
  submitted:   { label: "En validation",    cls: "badge-paid" },
  accepted:    { label: "Validé",           cls: "badge-delivered" },
};
