import Link from "next/link";
import { SERVICES } from "@/lib/constants";
import ServiceCard from "./ServiceCard";

export default function ServicesGrid() {
  return (
    <section className="container-xl py-20">
      <div className="flex items-end justify-between gap-4 flex-wrap mb-10">
        <div className="max-w-2xl">
          <p className="eyebrow">// services</p>
          <h2 className="h2 mt-4">
            8 catégories.{" "}
            <span className="gradient-text">Prix fermes, délais tenus.</span>
          </h2>
        </div>
        <Link href="/services" className="btn-ghost">
          Voir tout →
        </Link>
      </div>
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        {SERVICES.map((s) => (
          <ServiceCard key={s.kind} s={s} />
        ))}
      </div>
    </section>
  );
}
