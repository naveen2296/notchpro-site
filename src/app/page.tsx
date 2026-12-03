import { Playground } from "@/components/playground/Playground";
import { Statement } from "@/components/sections/HowItWorks";
import { ScreenZoom } from "@/components/sections/ScreenZoom";
import { ActivitiesGallery } from "@/components/sections/ActivitiesGallery";
import { DayTimeline } from "@/components/sections/DayTimeline";
import { Resting } from "@/components/sections/Resting";
import { Bento } from "@/components/sections/Bento";
import { ThemeStudio } from "@/components/sections/ThemeStudio";
import { Numbers } from "@/components/sections/Proof";
import { DevSection } from "@/components/sections/DevSection";
import { Faq, FinalCta, WordBand } from "@/components/sections/Closing";

export default function Home() {
  return (
    <>
      <Playground />
      <Statement />
      <ScreenZoom />
      <ActivitiesGallery />
      <DayTimeline />
      <Bento />
      <WordBand />
      <Resting />
      <ThemeStudio />
      <Numbers />
      <DevSection />
      <Faq />
      <FinalCta />
    </>
  );
}
