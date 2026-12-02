"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ShieldCheck, SkipForward, Zap } from "lucide-react";
import type { BrollApiPayload } from "@/app/api/media/broll/route";
import type { GlobeQuickFocus } from "@/components/opening/ThreeGlobalEarth";

const CinematicVideoBackdrop = dynamic(
  () => import("@/components/opening/CinematicVideoBackdrop"),
  {
    ssr: false,
    loading: () => <div className="absolute inset-0 bg-[#09090B]" />,
  }
);

const ThreeGlobalEarth = dynamic(
  () => import("@/components/opening/ThreeGlobalEarth"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center">
        <div className="h-44 w-44 animate-pulse rounded-full border border-emerald-500/30 bg-emerald-500/5 sm:h-64 sm:w-64" />
      </div>
    ),
  }
);

const CryptographicProofHud = dynamic(
  () => import("@/components/opening/CryptographicProofHud"),
  {
    ssr: false,
    loading: () => (
      <div className="h-[250px] w-[250px] rounded-full border border-white/10 bg-[#121216]/60 sm:h-[310px] sm:w-[310px]" />
    ),
  }
);

const CINEMA_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const SCENE_DURATION_MS = 5000;

type SceneIndex = 0 | 1 | 2 | 3;

interface OpeningCinemaProps {
  onComplete: () => void;
}

const REGION_CHIPS: readonly { label: string; target: GlobeQuickFocus }[] = [
  { label: "Andes", target: "cusco-peru" },
  { label: "Mekong", target: "mekong-vietnam" },
  { label: "Rift Valley", target: "rift-valley-kenya" },
];

export function OpeningCinema({ onComplete }: OpeningCinemaProps) {
  const [scene, setScene] = useState<SceneIndex>(0);
  const [sceneProgress, setSceneProgress] = useState<number>(0);

  // Video URLs (immediately default to bundled /videos/scene-*.mp4, optionally upgraded via /api/media/broll)
  const [scene1Url, setScene1Url] = useState<string>("/videos/scene-1.mp4");
  const [scene3Url, setScene3Url] = useState<string>("/videos/scene-3.mp4");

  // Scene 2 interactive Three.js Earth focus
  const [globeFocus, setGlobeFocus] = useState<GlobeQuickFocus>("global");

  // Scene 3 pure Motion Graphics HUD phase (0..3)
  const [hudPhase, setHudPhase] = useState<0 | 1 | 2 | 3>(0);
  const [manualVerifyCycle, setManualVerifyCycle] = useState<number>(0);

  // Reset timeline start timestamp whenever scene or user interaction resets timer
  const timerResetCounterRef = useRef<number>(0);
  const [timerEpoch, setTimerEpoch] = useState<number>(0);

  // Hard-lock body scroll so mobile never scrolls or bounces during 100dvh cinema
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

  // Optional Pexels upgrade check while bundled local MP4 plays immediately
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/media/broll", { signal: controller.signal })
      .then((res) => (res.ok ? (res.json() as Promise<BrollApiPayload>) : null))
      .then((data) => {
        if (data && data.source === "pexels") {
          setScene1Url(data.scene1VideoUrl);
          setScene3Url(data.scene3VideoUrl);
        }
      })
      .catch(() => {
        // Bundled /videos/scene-1.mp4 and /videos/scene-3.mp4 remain active
      });
    return () => controller.abort();
  }, []);

  const bumpSceneTimer = useCallback(() => {
    timerResetCounterRef.current += 1;
    setTimerEpoch(timerResetCounterRef.current);
  }, []);

  const goNext = useCallback(() => {
    setSceneProgress(0);
    if (scene < 3) {
      setScene((prev) => (prev + 1) as SceneIndex);
    } else {
      onComplete();
    }
  }, [scene, onComplete]);

  const goPrev = useCallback(() => {
    setSceneProgress(0);
    if (scene > 0) {
      setScene((prev) => (prev - 1) as SceneIndex);
    } else {
      bumpSceneTimer();
    }
  }, [scene, bumpSceneTimer]);

  // Auto-running 5s Film Story Timeline per scene
  useEffect(() => {
    let rafId = 0;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const ratio = Math.min(1, elapsed / SCENE_DURATION_MS);
      setSceneProgress(ratio);

      // Drive Scene 03 HUD phases automatically if not manually triggered
      if (scene === 2 && manualVerifyCycle === 0) {
        if (ratio < 0.24) setHudPhase(0);
        else if (ratio < 0.5) setHudPhase(1);
        else if (ratio < 0.74) setHudPhase(2);
        else setHudPhase(3);
      }

      if (ratio >= 1) {
        if (scene < 3) {
          setScene((prev) => (prev + 1) as SceneIndex);
        } else {
          onComplete();
        }
        return;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [scene, timerEpoch, manualVerifyCycle, onComplete]);

  // Manual "Trigger Verification" rapid sequence in Scene 03
  useEffect(() => {
    if (scene !== 2 || manualVerifyCycle === 0) return;

    const t1 = window.setTimeout(() => setHudPhase(1), 380);
    const t2 = window.setTimeout(() => setHudPhase(2), 820);
    const t3 = window.setTimeout(() => setHudPhase(3), 1450);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [scene, manualVerifyCycle]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === "ArrowRight" || e.code === "Space") {
        if ((e.target as HTMLElement | null)?.tagName === "BUTTON" && e.code === "Space") {
          return;
        }
        e.preventDefault();
        goNext();
      } else if (e.code === "ArrowLeft") {
        e.preventDefault();
        goPrev();
      } else if (e.code === "Escape") {
        onComplete();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [goNext, goPrev, onComplete]);

  const handleTriggerVerification = () => {
    setHudPhase(0);
    bumpSceneTimer();
    setManualVerifyCycle((c) => c + 1);
  };

  return (
    <section
      aria-label="Clarifield Film Trailer Intro"
      className="fixed inset-0 z-50 flex h-[100dvh] w-screen flex-col justify-between overflow-hidden bg-[#09090B] pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))] text-zinc-50 select-none"
    >
      {/* Dynamic Background Layer per Scene */}
      <AnimatePresence mode="sync">
        {scene === 0 && (
          <motion.div
            key="bg-scene-1"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.65, ease: CINEMA_EASE }}
            className="absolute inset-0"
          >
            <CinematicVideoBackdrop
              videoSrc={scene1Url}
              posterSrc="/videos/scene-1-poster.jpg"
            />
          </motion.div>
        )}

        {scene === 1 && (
          <motion.div
            key="bg-scene-2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.65, ease: CINEMA_EASE }}
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(circle at 50% 52%, rgba(16,185,129,0.12) 0%, rgba(9,9,11,0.92) 62%, #09090B 100%)",
            }}
          />
        )}

        {scene === 2 && (
          <motion.div
            key="bg-scene-3"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.65, ease: CINEMA_EASE }}
            className="absolute inset-0"
          >
            <CinematicVideoBackdrop
              videoSrc={scene3Url}
              posterSrc="/videos/scene-3-poster.jpg"
              dimmed
            />
          </motion.div>
        )}

        {scene === 3 && (
          <motion.div
            key="bg-scene-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.65, ease: CINEMA_EASE }}
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(circle at 50% 50%, rgba(250,249,246,0.14) 0%, rgba(16,185,129,0.14) 28%, #09090B 76%)",
            }}
          />
        )}
      </AnimatePresence>

      {/* Left / Right Story Tap Zones (Mobile & Desktop) */}
      <button
        type="button"
        aria-label="Previous scene"
        onClick={goPrev}
        className="absolute inset-y-20 left-0 z-10 w-[20%] cursor-pointer bg-transparent focus:outline-none"
      />
      <button
        type="button"
        aria-label="Next scene"
        onClick={goNext}
        className="absolute inset-y-20 right-0 z-10 w-[20%] cursor-pointer bg-transparent focus:outline-none"
      />

      {/* TOP BAR: 4-Segment Film Story Timeline + Brand + Skip Intro */}
      <header className="relative z-30 mx-auto w-full max-w-6xl px-4 sm:px-8">
        {/* 4-Segment Auto-Advancing Story Progress Bar */}
        <div
          className="grid grid-cols-4 gap-1.5 sm:gap-2"
          role="tablist"
          aria-label="Story timeline"
        >
          {[0, 1, 2, 3].map((idx) => {
            const fillPercent =
              idx < scene ? 100 : idx === scene ? sceneProgress * 100 : 0;
            return (
              <button
                key={idx}
                type="button"
                role="tab"
                aria-selected={idx === scene}
                aria-label={`Scene ${idx + 1} of 4`}
                onClick={() => {
                  setSceneProgress(0);
                  setScene(idx as SceneIndex);
                }}
                className="group py-1.5 focus:outline-none cursor-pointer"
              >
                <div className="h-[3px] w-full overflow-hidden rounded-full bg-white/20">
                  <div
                    className="h-full rounded-full bg-emerald-400 transition-[width] duration-75"
                    style={{ width: `${fillPercent}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>

        {/* Brand Mark + Scene Counter + Skip Intro */}
        <div className="mt-2.5 flex items-center justify-between">
          <motion.div
            layoutId="clarifield-brand-mark"
            transition={{ duration: 0.85, ease: CINEMA_EASE }}
            className="inline-flex items-center gap-2"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-500/40 bg-[#121216]/90 text-emerald-400">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            </div>
            <span className="text-sm font-semibold tracking-tight text-zinc-100 sm:text-base">
              Clarifield
            </span>
          </motion.div>

          <div className="flex items-center gap-2.5">
            <span className="font-mono text-[11px] tabular-nums text-zinc-400">
              0{scene + 1}/04
            </span>
            <button
              type="button"
              onClick={onComplete}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-white/15 bg-[#121216]/80 px-3.5 py-1.5 text-xs font-medium text-zinc-100 backdrop-blur-md transition-colors hover:border-emerald-400/60 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 cursor-pointer"
            >
              <span>Skip Intro</span>
              <SkipForward
                className="h-3.5 w-3.5 text-emerald-400"
                aria-hidden="true"
              />
            </button>
          </div>
        </div>
      </header>

      {/* CENTER STAGE: Strictly Locked Inside Viewport, <= 15 Words Per Scene */}
      <div className="relative z-20 mx-auto flex w-full max-w-6xl flex-1 flex-col items-center justify-center px-5 sm:px-8">
        <AnimatePresence mode="wait">
          {/* SCENE 01/04 — THE BLIND SPOT (Full-Bleed B-Roll + 4-Corner GPS Viewfinder) */}
          {scene === 0 && (
            <motion.div
              key="trailer-scene-01"
              initial={{ opacity: 0, scale: 1.08 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ duration: 0.6, ease: CINEMA_EASE }}
              className="relative flex h-full w-full flex-col items-center justify-center text-center"
            >
              {/* Minimalist 4-Corner GPS Viewfinder Frame */}
              <div
                className="pointer-events-none absolute inset-2 sm:inset-6"
                aria-hidden="true"
              >
                <div className="absolute left-0 top-0 h-5 w-5 border-l border-t border-emerald-400/60" />
                <div className="absolute right-0 top-0 h-5 w-5 border-r border-t border-emerald-400/60" />
                <div className="absolute bottom-0 left-0 h-5 w-5 border-b border-l border-emerald-400/60" />
                <div className="absolute bottom-0 right-0 h-5 w-5 border-b border-r border-emerald-400/60" />

                <span className="absolute left-3 top-2 font-mono text-[10px] tracking-wider text-emerald-300/80">
                  13.5319°S · 71.9675°W
                </span>
                <span className="absolute bottom-2 right-3 font-mono text-[10px] tracking-wider text-zinc-400/80">
                  GNSS · RAWTERRAIN
                </span>
              </div>

              <div className="max-w-3xl space-y-4 px-2">
                <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/35 bg-[#09090B]/75 px-3.5 py-1 font-mono text-[11px] font-medium tracking-wider text-emerald-300 backdrop-blur-md">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  40% FIELD BUDGET LOST IN TRANSIT
                </span>

                <h1 className="text-3xl font-semibold leading-[1.08] tracking-[-0.03em] text-white sm:text-6xl lg:text-[64px]">
                  Ground truth lives beyond the road.
                </h1>
              </div>
            </motion.div>
          )}

          {/* SCENE 02/04 — THE GLOBAL SIGNAL (Three.js 3D Earth + 3 Quick Region Chips) */}
          {scene === 1 && (
            <motion.div
              key="trailer-scene-02"
              initial={{
                opacity: 0,
                scale: 0.9,
                clipPath: "circle(22% at 50% 50%)",
              }}
              animate={{
                opacity: 1,
                scale: 1,
                clipPath: "circle(130% at 50% 50%)",
              }}
              exit={{ opacity: 0, scale: 1.07 }}
              transition={{ duration: 0.68, ease: CINEMA_EASE }}
              className="relative flex h-full w-full flex-col items-center justify-between py-1"
            >
              <h2 className="z-20 text-center text-2xl font-semibold leading-tight tracking-[-0.03em] text-white sm:text-5xl">
                Verified directly from the source.
              </h2>

              {/* Full-bleed Interactive Three.js 3D Earth */}
              <div className="relative my-auto h-[46dvh] w-full max-w-[620px] sm:h-[54dvh]">
                <ThreeGlobalEarth
                  focusTarget={globeFocus}
                  onUserInteract={bumpSceneTimer}
                />
              </div>

              {/* 3 Quick-Select Corridor Chips */}
              <div className="z-20 flex flex-wrap items-center justify-center gap-2">
                {REGION_CHIPS.map((chip) => {
                  const active = globeFocus === chip.target;
                  return (
                    <button
                      key={chip.target}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        bumpSceneTimer();
                        setGlobeFocus((prev) =>
                          prev === chip.target ? "global" : chip.target
                        );
                      }}
                      className={`min-h-[38px] rounded-full border px-4 py-1.5 font-mono text-xs font-medium transition-all cursor-pointer ${
                        active
                          ? "border-emerald-400 bg-emerald-500/20 text-emerald-200 shadow-[0_0_20px_rgba(16,185,129,0.28)]"
                          : "border-white/15 bg-[#121216]/85 text-zinc-200 hover:border-emerald-400/50"
                      }`}
                    >
                      {chip.label}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}

          {/* SCENE 03/04 — CRYPTOGRAPHIC PROOF (Pure Motion Graphics HUD) */}
          {scene === 2 && (
            <motion.div
              key="trailer-scene-03"
              initial={{ opacity: 0, scale: 1.06 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ duration: 0.58, ease: CINEMA_EASE }}
              className="flex h-full w-full flex-col items-center justify-between py-2 text-center"
            >
              <h2 className="text-2xl font-semibold leading-tight tracking-[-0.03em] text-white sm:text-5xl">
                Every voice sealed with proof.
              </h2>

              <div className="my-auto flex items-center justify-center">
                <CryptographicProofHud phase={hudPhase} />
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleTriggerVerification();
                }}
                className="z-30 inline-flex min-h-[42px] items-center gap-2 rounded-full border border-emerald-400/50 bg-emerald-500/15 px-5 py-2 font-mono text-xs font-semibold text-emerald-200 backdrop-blur-md transition-all hover:bg-emerald-500/25 active:scale-[0.97] cursor-pointer"
              >
                <Zap className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                <span>Trigger Verification</span>
              </button>
            </motion.div>
          )}

          {/* SCENE 04/04 — APERTURE CURTAIN FINALE INTO CLARIFIELD */}
          {scene === 3 && (
            <motion.div
              key="trailer-scene-04"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.04 }}
              transition={{ duration: 0.6, ease: CINEMA_EASE }}
              className="relative flex h-full w-full flex-col items-center justify-center text-center"
            >
              {/* Luminous Horizon Aperture Beam */}
              <motion.div
                initial={{ scaleX: 0.2, opacity: 0.4 }}
                animate={{ scaleX: 1, opacity: 1 }}
                transition={{ duration: 0.85, ease: CINEMA_EASE }}
                className="pointer-events-none absolute h-[1px] w-full max-w-2xl bg-gradient-to-r from-transparent via-emerald-400 to-transparent"
                aria-hidden="true"
              />

              <div className="relative z-20 space-y-6">
                <h2 className="text-3xl font-semibold leading-[1.08] tracking-[-0.03em] text-white sm:text-6xl">
                  Global truth, ready now.
                </h2>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onComplete();
                  }}
                  className="inline-flex min-h-[48px] items-center gap-2.5 rounded-full bg-emerald-500 px-7 py-3 text-sm font-semibold text-slate-950 shadow-[0_0_36px_rgba(16,185,129,0.4)] transition-all hover:bg-emerald-400 active:scale-[0.98] cursor-pointer sm:text-base"
                >
                  <span>Enter Clarifield</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Minimal Bottom Cue Bar (Zero Clutter) */}
      <footer className="relative z-30 mx-auto flex w-full max-w-6xl items-center justify-between px-4 sm:px-8">
        <span className="font-mono text-[10px] tracking-wider text-zinc-500">
          TAP EDGES TO NAVIGATE
        </span>

        {scene < 3 ? (
          <button
            type="button"
            onClick={goNext}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:border-emerald-400/50 hover:text-white cursor-pointer"
          >
            <span>Next</span>
            <ArrowRight className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
          </button>
        ) : (
          <span className="font-mono text-[10px] tracking-wider text-emerald-400">
            OPENING WORKSPACE...
          </span>
        )}
      </footer>
    </section>
  );
}
