"use client";

import { type MouseEvent as ReactMouseEvent, useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "framer-motion";
import { ShieldCheck, SkipForward } from "lucide-react";
import { OneTakeSceneOverlays } from "@/components/opening/OneTakeSceneOverlays";

const OneTakeEarthEngine = dynamic(
  () => import("@/components/opening/OneTakeEarthEngine"),
  {
    ssr: false,
    loading: () => <div className="absolute inset-0 bg-[#09090B]" />,
  }
);

const TOTAL_DURATION_SEC = 18.0;
const CINEMA_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface SubtitleCue {
  id: string;
  from: number;
  to: number;
  line1: string;
  line2?: string;
}

const SUBTITLE_CUES: readonly SubtitleCue[] = [
  {
    id: "beat-1",
    from: 0.15,
    to: 2.45,
    line1: "Every night, critical field truths stay invisible.",
  },
  {
    id: "beat-2",
    from: 2.6,
    to: 5.45,
    line1: "San Francisco · 37.77°N, 122.41°W",
    line2: "12,000 km from the source—zero primary data.",
  },
  {
    id: "beat-3",
    from: 5.55,
    to: 8.45,
    line1: "Clarifield matches you in seconds.",
  },
  {
    id: "beat-4",
    from: 8.6,
    to: 12.95,
    line1: "Mekong Delta · 10.04°N, 105.74°E",
    line2: "Native dialect, GNSS & FPIC sealed on-site.",
  },
  {
    id: "beat-5",
    from: 13.1,
    to: 15.95,
    line1: "One verified corridor ignites a global trust grid.",
  },
  {
    id: "beat-6",
    from: 16.05,
    to: 17.55,
    line1: "Clarifield — Ground truth, delivered.",
  },
];

interface OpeningCinemaProps {
  onComplete: () => void;
  hasSfVideo?: boolean;
  hasMekongVideo?: boolean;
}

export function OpeningCinema({
  onComplete,
  hasSfVideo = false,
  hasMekongVideo = false,
}: OpeningCinemaProps) {
  const [timelineSec, setTimelineSec] = useState<number>(0);
  const timeRef = useRef<number>(0);
  const startWallRef = useRef<number>(0);
  const completedRef = useRef<boolean>(false);

  // Hard-lock document scroll while 100dvh continuous cinema is active
  useEffect(() => {
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
    };
  }, []);

  const finishCinema = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    onComplete();
  }, [onComplete]);

  // Continuous 60fps 18-second one-take timeline
  useEffect(() => {
    let rafId = 0;
    startWallRef.current = performance.now() - timeRef.current * 1000;

    const tick = (now: number) => {
      const elapsed = Math.min(
        TOTAL_DURATION_SEC,
        (now - startWallRef.current) / 1000
      );
      timeRef.current = elapsed;
      setTimelineSec(elapsed);

      if (elapsed >= TOTAL_DURATION_SEC) {
        finishCinema();
        return;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [finishCinema]);

  const seekToSecond = useCallback(
    (sec: number) => {
      const clamped = Math.max(0, Math.min(TOTAL_DURATION_SEC - 0.05, sec));
      timeRef.current = clamped;
      startWallRef.current = performance.now() - clamped * 1000;
      setTimelineSec(clamped);
    },
    []
  );

  // Keyboard scrub & skip
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Escape") {
        finishCinema();
      } else if (e.code === "ArrowRight") {
        e.preventDefault();
        seekToSecond(timeRef.current + 2.5);
      } else if (e.code === "ArrowLeft") {
        e.preventDefault();
        seekToSecond(timeRef.current - 2.5);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [finishCinema, seekToSecond]);

  const handleTimelineScrub = (e: ReactMouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    seekToSecond(ratio * TOTAL_DURATION_SEC);
  };

  const activeCue = SUBTITLE_CUES.find(
    (cue) => timelineSec >= cue.from && timelineSec <= cue.to
  );

  const progressPercent = Math.min(
    100,
    (timelineSec / TOTAL_DURATION_SEC) * 100
  );
  const isWhiteout = timelineSec > 17.15;

  return (
    <section
      aria-label="Clarifield Continuous One-Take Opening Cinema"
      className="fixed inset-0 z-50 flex h-[100dvh] w-screen flex-col justify-between overflow-hidden bg-[#09090B] pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(0.5rem,env(safe-area-inset-bottom))] text-zinc-50 select-none"
    >
      {/* Continuous Three.js Night-Lights Earth Engine (runs 0s -> 18s) */}
      <OneTakeEarthEngine timeRef={timeRef} />

      {/* 6-Beat Motion Graphics Overlays & Whiteout Bloom */}
      <OneTakeSceneOverlays
        t={timelineSec}
        hasSfVideo={hasSfVideo}
        hasMekongVideo={hasMekongVideo}
      />

      {/* TOP SAFE-AREA BAR: Minimal Brand Anchor + Skip Intro */}
      <header
        className={`relative z-30 mx-auto flex w-full max-w-6xl items-center justify-between px-4 transition-opacity duration-300 sm:px-8 ${
          isWhiteout ? "opacity-0" : "opacity-100"
        }`}
      >
        <motion.div
          layoutId="clarifield-brand-mark"
          transition={{ duration: 0.8, ease: CINEMA_EASE }}
          className="inline-flex items-center gap-2"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-500/40 bg-[#09090B]/75 text-emerald-400 backdrop-blur-sm">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          </div>
          <span className="text-sm font-semibold tracking-tight text-zinc-100 sm:text-base">
            Clarifield
          </span>
        </motion.div>

        <button
          type="button"
          onClick={finishCinema}
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-white/15 bg-[#09090B]/70 px-3.5 py-1.5 text-xs font-medium text-zinc-100 backdrop-blur-md transition-colors hover:border-emerald-400/60 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 cursor-pointer"
        >
          <span>Skip Intro</span>
          <SkipForward
            className="h-3.5 w-3.5 text-emerald-400"
            aria-hidden="true"
          />
        </button>
      </header>

      {/* BOTTOM SAFE-AREA BAR: Minimalist Cinematic Subtitles + 2px Scrubbable Timeline */}
      <footer
        className={`relative z-30 w-full transition-opacity duration-300 ${
          isWhiteout ? "opacity-0" : "opacity-100"
        }`}
      >
        {/* Minimalist 1-2 Line Cinematic Subtitles (Zero heavy cards) */}
        <div className="mx-auto mb-3 flex min-h-[54px] max-w-2xl items-end justify-center px-5 text-center sm:mb-4">
          <AnimatePresence mode="wait">
            {activeCue ? (
              <motion.div
                key={activeCue.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.32, ease: CINEMA_EASE }}
                className="space-y-0.5 drop-shadow-[0_2px_12px_rgba(0,0,0,0.95)]"
              >
                <p className="text-sm font-medium tracking-tight text-white sm:text-lg">
                  {activeCue.line1}
                </p>
                {activeCue.line2 ? (
                  <p className="font-mono text-[11px] text-emerald-300/95 sm:text-xs">
                    {activeCue.line2}
                  </p>
                ) : null}
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>

        {/* 2px Scrubbable Film Progress Rail Flush Along Bottom Edge */}
        <div
          role="slider"
          tabIndex={0}
          aria-label="Cinema timeline progress"
          aria-valuemin={0}
          aria-valuemax={TOTAL_DURATION_SEC}
          aria-valuenow={Math.round(timelineSec * 10) / 10}
          onClick={handleTimelineScrub}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") seekToSecond(timelineSec + 1.5);
            if (e.key === "ArrowLeft") seekToSecond(timelineSec - 1.5);
          }}
          className="group relative flex h-6 w-full cursor-pointer items-end focus:outline-none"
        >
          <div className="h-[2px] w-full bg-white/15 transition-all group-hover:h-[4px]">
            <div
              className="h-full bg-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.85)]"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </footer>
    </section>
  );
}
