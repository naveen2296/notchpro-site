import { Hero } from "@/components/sections/Hero";
import { Tour } from "@/components/sections/Tour";
import { LiveActivities } from "@/components/sections/LiveActivities";
import { Resting } from "@/components/sections/Resting";
import { Bento } from "@/components/sections/Bento";
import { ThemeStudio } from "@/components/sections/ThemeStudio";
import { PrivacySection } from "@/components/sections/PrivacySection";
import { DevSection } from "@/components/sections/DevSection";
import { Faq, FinalCta, MarqueeBand, Stats } from "@/components/sections/Closing";

export default function Home() {
  return (
    <>
      <Hero />
      <MarqueeBand />
      <Tour />
      <LiveActivities />
      <Resting />
      <Bento />
      <ThemeStudio />
      <Stats />
      <PrivacySection />
      <DevSection />
      <Faq />
      <FinalCta />
    </>
  );
}
