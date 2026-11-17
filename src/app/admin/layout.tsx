import type { Metadata } from "next";
import { requireAdmin } from "@/lib/admin";
import AdminNav from "./AdminNav";

export const metadata: Metadata = { title: "Back-office", robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const { profile } = await requireAdmin();
  return (
    <section className="min-h-screen pt-24 pb-24 relative">
      <div className="absolute inset-0 grid-bg opacity-10 pointer-events-none" />
      <div className="container-xl relative">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <p className="eyebrow mb-2">// back-office</p>
            <p className="font-mono text-[12px] text-fg-4">connecté en admin · {profile?.display_name}</p>
          </div>
          <AdminNav />
        </div>
        {children}
      </div>
    </section>
  );
}
