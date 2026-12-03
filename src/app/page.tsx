import { Hero } from "@/components/sections/Hero";
import { ActivityWall } from "@/components/sections/ActivityWall";
import { TabsShowcase } from "@/components/sections/TabsShowcase";
import { DayTimeline } from "@/components/sections/DayTimeline";
import { Bento } from "@/components/sections/Bento";
import { ThemeStudio } from "@/components/sections/ThemeStudio";
import { Numbers } from "@/components/sections/Proof";
import { DevSection } from "@/components/sections/DevSection";
import { Faq, FinalCta } from "@/components/sections/Closing";

export default function Home() {
  return (
    <>
      <Hero />
      <ActivityWall />
      <TabsShowcase />
      <DayTimeline />
      <Bento />
      <ThemeStudio />
      <Numbers />
      <DevSection />
      <Faq />
      <FinalCta />
    </>
  );
}
