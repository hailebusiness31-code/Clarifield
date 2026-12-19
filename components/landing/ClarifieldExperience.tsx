"use client";

import { useCallback, useSyncExternalStore } from "react";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { OpeningCinema } from "@/components/opening/OpeningCinema";
import { LandingNavbar } from "@/components/landing/LandingNavbar";
import { LandingHero } from "@/components/landing/LandingHero";
import { StorytellingFeatureQuest } from "@/components/landing/StorytellingFeatureQuest";
import { SystemArchitectureSection } from "@/components/landing/SystemArchitectureSection";
import { LandingFooter } from "@/components/landing/LandingFooter";
import { useWorkspaceLenis } from "@/lib/use-workspace-lenis";

const INTRO_STORAGE_KEY = "clarifield_intro_seen_v3";
const MORPH_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const introListeners = new Set<() => void>();

function subscribeIntroSeen(listener: () => void): () => void {
  introListeners.add(listener);
  return () => {
    introListeners.delete(listener);
  };
}

function getClientIntroSeen(): boolean {
  try {
    return window.sessionStorage.getItem(INTRO_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

function getServerIntroSeen(): boolean {
  return false;
}

function writeIntroSeen(seen: boolean): void {
  try {
    if (seen) {
      window.sessionStorage.setItem(INTRO_STORAGE_KEY, "1");
    } else {
      window.sessionStorage.removeItem(INTRO_STORAGE_KEY);
    }
  } catch {
    // Session storage unavailable
  }
  introListeners.forEach((listener) => listener());
}

interface ClarifieldExperienceProps {
  hasSfVideo?: boolean;
  hasMekongVideo?: boolean;
}

export function ClarifieldExperience({
  hasSfVideo = false,
  hasMekongVideo = false,
}: ClarifieldExperienceProps) {
  const introSeen = useSyncExternalStore(
    subscribeIntroSeen,
    getClientIntroSeen,
    getServerIntroSeen
  );

  // Lenis smooth scroll strictly active when the Ivory storytelling experience is visible
  useWorkspaceLenis(introSeen);

  const handleEnterClarifield = useCallback(() => {
    writeIntroSeen(true);
  }, []);

  const handleReplayIntro = useCallback(() => {
    writeIntroSeen(false);
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, []);

  return (
    <LayoutGroup id="clarifield-one-take-morph">
      <div className="relative min-h-screen w-full bg-[#FAF9F6] text-[#0C261C]">
        {/* Pre-mounted Storytelling Experience for seamless 0.8s bloom reveal */}
        <motion.div
          initial={false}
          animate={{
            opacity: introSeen ? 1 : 0.96,
            scale: introSeen ? 1 : 0.995,
          }}
          transition={{ duration: 0.8, ease: MORPH_EASE }}
          className="flex min-h-screen flex-col"
        >
          <LandingNavbar
            onReplayIntro={handleReplayIntro}
            isActiveSurface={introSeen}
          />
          <main className="flex-1">
            <LandingHero />
            <StorytellingFeatureQuest />
            <SystemArchitectureSection />
          </main>
          <LandingFooter onReplayIntro={handleReplayIntro} />
        </motion.div>

        {/* Continuous 18s One-Take 3D Earth Cinema */}
        <AnimatePresence initial={false}>
          {!introSeen ? (
            <motion.div
              key="one-take-cinema-stage"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8, ease: MORPH_EASE }}
              className="fixed inset-0 z-50"
            >
              <OpeningCinema
                onComplete={handleEnterClarifield}
                hasSfVideo={hasSfVideo}
                hasMekongVideo={hasMekongVideo}
              />
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </LayoutGroup>
  );
}
