import { Hero } from "@/components/sections/Hero";
import { ActivityWall } from "@/components/sections/ActivityWall";
import { TabsShowcase } from "@/components/sections/TabsShowcase";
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
      <Bento />
      <ThemeStudio />
      <Numbers />
      <DevSection />
      <Faq />
      <FinalCta />
    </>
  );
}
