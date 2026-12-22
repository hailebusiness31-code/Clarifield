"use client";

import { LayoutGroup } from "framer-motion";
import { ScrollPaperOpening } from "@/components/opening/ScrollPaperOpening";
import { LandingNavbar } from "@/components/landing/LandingNavbar";
import { LandingHero } from "@/components/landing/LandingHero";
import { StorytellingFeatureQuest } from "@/components/landing/StorytellingFeatureQuest";
import { SystemArchitectureSection } from "@/components/landing/SystemArchitectureSection";
import { LandingFooter } from "@/components/landing/LandingFooter";
import { useWorkspaceLenis } from "@/lib/use-workspace-lenis";

export function ClarifieldExperience() {
  useWorkspaceLenis(true);

  return (
    <LayoutGroup id="clarifield-experience">
      {/* Use overflow-x-clip (never overflow-hidden) so sticky scroll opening works reliably */}
      <div className="relative min-h-screen w-full overflow-x-clip bg-[#FAF7F0] text-[#0C261C]">
        <LandingNavbar />
        <main>
          <ScrollPaperOpening />
          <LandingHero />
          <StorytellingFeatureQuest />
          <SystemArchitectureSection />
        </main>
        <LandingFooter />
      </div>
    </LayoutGroup>
  );
}
