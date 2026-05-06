import Hero from "@/components/Hero";
import ServicesGrid from "@/components/ServicesGrid";
import Stats from "@/components/Stats";
import HowItWorks from "@/components/HowItWorks";
import Testimonials from "@/components/Testimonials";
import CTA from "@/components/CTA";
import DevCardLive from "@/components/DevCardLive";
import Link from "next/link";

export default function HomePage() {
  return (
    <>
      <Hero />
      <Stats />
      <ServicesGrid />
      <HowItWorks />

      <section className="container-xl py-20">
        <div className="flex items-end justify-between gap-4 flex-wrap mb-10">
          <div className="max-w-2xl">
            <p className="eyebrow">// developers · online</p>
            <h2 className="h2 mt-4">
              Les <span className="gradient-text">humains</span> derrière le code.
            </h2>
          </div>
          <Link href="/developpeurs" className="btn-ghost">
            Tous les devs →
          </Link>
        </div>
        <DevCardLive limit={8} />
      </section>

      <Testimonials />
      <CTA />
    </>
  );
}
