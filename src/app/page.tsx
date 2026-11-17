import Universe from "@/components/sections/Universe";
import HowItWorks from "@/components/sections/HowItWorks";
import Testimonials from "@/components/sections/Testimonials";
import CTA from "@/components/sections/CTA";

export default function HomePage() {
  return (
    <>
      {/* Universe 3D — takes 900vh of scroll, camera travels planet to planet */}
      <Universe />

      {/* Classic content below the universe */}
      <HowItWorks />
      <Testimonials />
      <CTA />
    </>
  );
}
