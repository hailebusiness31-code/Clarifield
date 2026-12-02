"use client";

import { useEffect } from "react";
import Lenis from "lenis";

/**
 * Enables Lenis smooth scrolling strictly when the user is on the
 * Clean Ivory Landing / Workspace surface, and completely tears it down
 * whenever Opening Cinema is active or prefers-reduced-motion is enabled.
 */
export function useWorkspaceLenis(enabled: boolean): void {
  useEffect(() => {
    if (!enabled || typeof window === "undefined") {
      return;
    }

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion) {
      return;
    }

    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.2,
    });

    let rafId = 0;

    const raf = (time: number) => {
      lenis.raf(time);
      rafId = window.requestAnimationFrame(raf);
    };

    rafId = window.requestAnimationFrame(raf);

    return () => {
      window.cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, [enabled]);
}
