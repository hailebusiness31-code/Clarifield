"use client";

import { useCallback, useSyncExternalStore } from "react";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { OpeningCinema } from "@/components/opening/OpeningCinema";
import { LandingNavbar } from "@/components/landing/LandingNavbar";
import { LandingHero } from "@/components/landing/LandingHero";
import { SixPillarsSection } from "@/components/landing/SixPillarsSection";
import { ComparisonMatrixSection } from "@/components/landing/ComparisonMatrixSection";
import { GlobalUseCasesSection } from "@/components/landing/GlobalUseCasesSection";
import { LandingFooter } from "@/components/landing/LandingFooter";
import { useWorkspaceLenis } from "@/lib/use-workspace-lenis";

const INTRO_STORAGE_KEY = "clarifield_intro_seen_v1";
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
    // Ignore storage quota / privacy mode exceptions
  }
  introListeners.forEach((listener) => listener());
}

export function ClarifieldExperience() {
  const introSeen = useSyncExternalStore(
    subscribeIntroSeen,
    getClientIntroSeen,
    getServerIntroSeen
  );

  // Strictly enable Lenis smooth scroll ONLY when Opening Cinema is closed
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
    <LayoutGroup id="clarifield-surface-morph">
      <motion.div
        initial={false}
        animate={{
          backgroundColor: introSeen ? "#FAF9F6" : "#09090B",
        }}
        transition={{
          duration: 0.8,
          ease: MORPH_EASE,
        }}
        className="min-h-screen w-full"
      >
        <AnimatePresence mode="popLayout" initial={false}>
          {!introSeen ? (
            <motion.div
              key="opening-cinema-surface"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8, ease: MORPH_EASE }}
            >
              <OpeningCinema onComplete={handleEnterClarifield} />
            </motion.div>
          ) : (
            <motion.div
              key="global-landing-surface"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8, ease: MORPH_EASE }}
              className="flex min-h-screen flex-col text-slate-900"
            >
              <LandingNavbar onReplayIntro={handleReplayIntro} />

              <motion.main
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  delay: 0.14,
                  duration: 0.6,
                  ease: MORPH_EASE,
                }}
                className="flex-1"
              >
                <LandingHero />
                <SixPillarsSection />
                <ComparisonMatrixSection />
                <GlobalUseCasesSection />
              </motion.main>

              <LandingFooter onReplayIntro={handleReplayIntro} />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </LayoutGroup>
  );
}
