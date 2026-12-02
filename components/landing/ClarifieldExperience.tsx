"use client";

import { useCallback, useSyncExternalStore } from "react";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { OpeningCinema } from "@/components/opening/OpeningCinema";
import { LandingNavbar } from "@/components/landing/LandingNavbar";
import { LandingHero } from "@/components/landing/LandingHero";
import { VisualBentoSection } from "@/components/landing/VisualBentoSection";
import { LandingFooter } from "@/components/landing/LandingFooter";
import { useWorkspaceLenis } from "@/lib/use-workspace-lenis";

const INTRO_STORAGE_KEY = "clarifield_intro_seen_v2";
const APERTURE_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const introListeners = new Set<() => void>();

function subscribeIntroSeen(listener: () => void): () => void {
  introListeners.add(listener);
  return () => {
    introListeners.delete(listener);
  };
}

function getClientIntroSeen(): boolean {
  try {
    return window.sessionStorage.getItem(INTRO_STORAGE_KEY) === "true";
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
      window.sessionStorage.setItem(INTRO_STORAGE_KEY, "true");
    } else {
      window.sessionStorage.removeItem(INTRO_STORAGE_KEY);
    }
  } catch {
    // Ignore storage privacy restrictions
  }
  introListeners.forEach((listener) => listener());
}

export function ClarifieldExperience() {
  const introSeen = useSyncExternalStore(
    subscribeIntroSeen,
    getClientIntroSeen,
    getServerIntroSeen
  );

  // Enable Lenis smooth scroll strictly when Opening Cinema is closed
  useWorkspaceLenis(introSeen);

  const handleEnterClarifield = useCallback(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    writeIntroSeen(true);
  }, []);

  const handleReplayIntro = useCallback(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    writeIntroSeen(false);
  }, []);

  return (
    <LayoutGroup id="clarifield-aperture-morph">
      <div className="relative min-h-screen w-full bg-[#FAF9F6] text-slate-900">
        {/* Clean Ivory Landing Page (Revealed smoothly via Curtain/Aperture Shutter) */}
        <motion.div
          initial={false}
          animate={{
            opacity: introSeen ? 1 : 0.35,
            scale: introSeen ? 1 : 0.985,
          }}
          transition={{ duration: 0.85, ease: APERTURE_EASE }}
          className="flex min-h-screen flex-col"
        >
          <LandingNavbar
            onReplayIntro={handleReplayIntro}
            isActiveSurface={introSeen}
          />
          <main className="flex-1">
            <LandingHero />
            <VisualBentoSection />
          </main>
          <LandingFooter onReplayIntro={handleReplayIntro} />
        </motion.div>

        {/* Obsidian 100dvh Film Trailer with 0.85s Aperture / Curtain Reveal */}
        <AnimatePresence initial={false}>
          {!introSeen ? (
            <motion.div
              key="obsidian-curtain-stage"
              initial={{
                clipPath: "inset(50% 0% 50% 0%)",
                opacity: 0.9,
              }}
              animate={{
                clipPath: "inset(0% 0% 0% 0%)",
                opacity: 1,
              }}
              exit={{
                clipPath: "inset(50% 0% 50% 0%)",
                opacity: 0.96,
              }}
              transition={{
                duration: 0.85,
                ease: APERTURE_EASE,
              }}
              className="fixed inset-0 z-50"
            >
              <OpeningCinema onComplete={handleEnterClarifield} />
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </LayoutGroup>
  );
}
