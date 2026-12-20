"use client";

import { LayoutGroup } from "framer-motion";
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
      <div className="relative min-h-screen w-full bg-[#FAF7F0] text-[#0C261C]">
        <LandingNavbar />
        <main>
          <LandingHero />
          <StorytellingFeatureQuest />
          <SystemArchitectureSection />
        </main>
        <LandingFooter />
      </div>
    </LayoutGroup>
  );
}
