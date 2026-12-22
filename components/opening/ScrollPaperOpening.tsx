"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import { useMotionValueEvent, useScroll, useSpring } from "framer-motion";
import { ArrowDown, CheckCircle2, MapPin, Mic, Scissors, ShieldCheck } from "lucide-react";
import { ClarifieldLogo } from "@/components/brand/ClarifieldLogo";

const TOTAL_SCENES = 14;

const SCENE_LABELS: readonly string[] = [
  "Most decisions start far from the source",
  "Asking the real question",
  "Ripping past the blind spot",
  "What old agencies report",
  "Crossing out slow middlemen",
  "Cutting out real local voices",
  "Die-cut field scouts in Southeast Asia",
  "Every proof piece moves in sync",
  "Panning from river deltas upward",
  "Works completely offline in the clouds",
  "Connecting stories on the review board",
  "Verified dataset and local payout",
  "One trusted global field network",
  "Entering the Clarifield platform",
];

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function smooth(e0: number, e1: number, x: number): number {
  const u = clamp01((x - e0) / (e1 - e0));
  return u * u * (3 - 2 * u);
}

/** Realistic jagged torn paper horizontal edge SVG */
function TornEdge({
  color = "#EAE2D0",
  flip = false,
  className = "",
}: {
  color?: string;
  flip?: boolean;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 1200 54"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={`block w-full ${flip ? "rotate-180" : ""} ${className}`}
    >
      <path
        d="M0 54 L0 26 L36 16 L68 32 L112 12 L152 28 L194 9 L242 29 L284 15 L334 31 L386 11 L430 27 L478 8 L532 30 L578 14 L630 28 L684 10 L734 31 L782 14 L832 26 L882 9 L932 30 L984 13 L1038 28 L1088 11 L1138 27 L1174 15 L1200 24 L1200 54 Z"
        fill={color}
      />
    </svg>
  );
}

/** Simple 12-point paper starburst badge */
function PaperStarburst({
  label,
  className = "",
}: {
  label: string;
  className?: string;
}) {
  return (
    <div className={`relative flex h-28 w-28 items-center justify-center sm:h-32 sm:w-32 ${className}`}>
      <svg viewBox="0 0 120 120" className="h-full w-full drop-shadow-lg" aria-hidden="true">
        <polygon
          points="60,4 71,30 98,16 88,43 116,48 92,64 112,86 83,84 84,112 61,94 42,115 39,87 10,92 28,69 4,52 31,45 18,19 46,32"
          fill="#E85334"
          stroke="#FFFDF8"
          strokeWidth="3"
          strokeLinejoin="round"
        />
      </svg>
      <span className="font-display absolute text-center text-xs font-extrabold leading-tight text-white sm:text-sm">
        {label}
      </span>
    </div>
  );
}

/** Minimal paper cutout bird */
function PaperBird({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 60 36"
      className={`h-7 w-11 drop-shadow-sm ${className}`}
      aria-hidden="true"
    >
      <path
        d="M4 22 Q18 6 29 19 Q40 2 56 14 Q42 18 33 25 Q21 20 4 22 Z"
        fill="#FFFDF8"
      />
    </svg>
  );
}

/** Soft paper cutout cloud */
function PaperCloud({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 220 90"
      className={`drop-shadow-md ${className}`}
      aria-hidden="true"
    >
      <path
        d="M28 76 C12 76 6 58 22 48 C20 26 48 16 68 28 C82 6 126 6 140 30 C162 20 190 32 186 52 C208 54 210 76 188 76 Z"
        fill="#FFFDF8"
      />
    </svg>
  );
}

export function ScrollPaperOpening() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [p, setP] = useState(0);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  const smoothP = useSpring(scrollYProgress, {
    stiffness: 165,
    damping: 30,
    mass: 0.25,
  });

  useMotionValueEvent(smoothP, "change", (latest) => {
    setP(latest);
  });

  const currentScene = Math.min(
    TOTAL_SCENES,
    Math.max(1, Math.floor(p * TOTAL_SCENES) + 1)
  );

  const scrollToScene = (sceneIdx: number) => {
    const el = containerRef.current;
    if (!el) return;
    const totalScrollable = Math.max(1, el.offsetHeight - window.innerHeight);
    const top = el.offsetTop + (sceneIdx / TOTAL_SCENES) * totalScrollable;
    window.scrollTo({ top, behavior: "smooth" });
  };

  const skipToHero = () => {
    document.getElementById("top-hero")?.scrollIntoView({ behavior: "smooth" });
  };

  // ---- ACT PROGRESS WINDOWS (14 Scroll-Driven Paper Actions) ----
  // Act A (0.00 - 0.16): Actions 1 & 2 - Torn newspaper sky, terrace cutout, paper birds, typed prompt
  const actAOut = smooth(0.14, 0.22, p);
  const promptLen = Math.round(
    smooth(0.055, 0.135, p) * 56
  );
  const promptText = "How are Mekong & Kalimantan farms adapting right now?".slice(
    0,
    promptLen
  );
  const birdShift = smooth(0.0, 0.18, p);
  const terraceRise = smooth(0.0, 0.08, p);

  // Act B (0.14 - 0.36): Actions 3, 4 & 5 - Torn paper rip wipe, typewriter report, red marker strike
  const wipeUp = smooth(0.14, 0.22, p);
  const actBOut = smooth(0.33, 0.39, p);
  const paperRise = smooth(0.19, 0.28, p);
  const strikeDraw = smooth(0.28, 0.34, p);
  const stampPop = smooth(0.31, 0.35, p);

  // Act C (0.35 - 0.50): Actions 6 & 7 - Green screen portrait cutout + scissors trace + sticker pop
  const actCIn = smooth(0.34, 0.4, p);
  const actCOut = smooth(0.47, 0.52, p);
  const actCOp = actCIn * (1 - actCOut);
  const cutTrace = smooth(0.36, 0.43, p);
  const stickerPop = smooth(0.42, 0.47, p);

  // Act D (0.48 - 0.59): Action 8 - Rigged desk collage (spinning reel, interview sticker, GPS badge)
  const actDIn = smooth(0.47, 0.52, p);
  const actDOut = smooth(0.57, 0.62, p);
  const actDOp = actDIn * (1 - actDOut);
  const reelDeg = p * 820;
  const deckSpread = smooth(0.49, 0.56, p);

  // Act E (0.57 - 0.74): Actions 9 & 10 - Continuous vertical parallax pan ground to sky + masking tape
  const actEIn = smooth(0.56, 0.61, p);
  const actEOut = smooth(0.71, 0.76, p);
  const actEOp = actEIn * (1 - actEOut);
  const panY = smooth(0.57, 0.73, p); // 0 = ground paddy fields, 1 = blue sky clouds

  // Act F (0.72 - 0.89): Actions 11 & 12 - Pinboard with red pushpins, yarn, laptop, red marker circle
  const actFIn = smooth(0.71, 0.76, p);
  const actFOut = smooth(0.86, 0.91, p);
  const actFOp = actFIn * (1 - actFOut);
  const yarnDraw = smooth(0.74, 0.8, p);
  const circleDraw = smooth(0.8, 0.85, p);

  // Act G (0.86 - 1.00): Actions 13 & 14 - Network collage frame + torn-paper curtain parting into Hero
  const actGIn = smooth(0.85, 0.9, p);
  const curtainPart = smooth(0.92, 1.0, p);

  const isLightStage = p >= 0.19 && p < 0.57;

  return (
    <section
      ref={containerRef}
      id="story-opening"
      aria-label="Clarifield Interactive Paper Story Opening"
      className="relative h-[860vh] w-full sm:h-[980vh]"
    >
      <div className="sticky top-0 flex h-[100svh] w-full flex-col justify-between overflow-hidden bg-[#181613] select-none">
        {/* ================================================================
            ACT A (Scenes 1-2): Torn Newsprint Sky + Upland Terraces + Birds
            ================================================================ */}
        {actAOut < 0.99 ? (
          <div
            className="absolute inset-0 flex flex-col justify-end overflow-hidden bg-[#1A1815]"
            style={{ opacity: 1 - actAOut * 0.4 }}
          >
            {/* Dark newsprint background lines */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-20"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(0deg, rgba(255,253,248,0.12) 0px, rgba(255,253,248,0.12) 1px, transparent 1px, transparent 22px)",
              }}
            />

            {/* Sky Blue Band Revealed Through Torn Paper */}
            <div
              className="absolute inset-x-0 top-[16%] h-[36%] bg-gradient-to-b from-[#1653A6] via-[#2873CE] to-[#63A4EA]"
              style={{ transform: `translateY(${(1 - terraceRise) * 24}px)` }}
            >
              <TornEdge color="#1A1815" flip className="absolute -top-[1px] h-10" />
              <PaperCloud className="absolute top-12 left-[6%] w-40 opacity-95 sm:w-56" />
              <PaperCloud className="absolute top-16 right-[4%] w-36 opacity-90 sm:w-52" />
              <div
                className="pointer-events-none absolute top-10 left-[22%]"
                style={{ transform: `translate(${birdShift * 260}px, ${-birdShift * 34}px)` }}
              >
                <PaperBird />
              </div>
              <div
                className="pointer-events-none absolute top-20 right-[26%]"
                style={{ transform: `translate(${-birdShift * 190}px, ${-birdShift * 26}px) scale(0.82)` }}
              >
                <PaperBird />
              </div>
              <TornEdge color="#1A1815" className="absolute -bottom-[1px] h-10" />
            </div>

            {/* Typed Research Prompt Pill (Action 2) */}
            <div
              className="relative z-20 mx-auto mb-auto mt-[24vh] w-[92%] max-w-xl"
              style={{
                opacity: smooth(0.03, 0.08, p),
                transform: `translateY(${(1 - smooth(0.03, 0.08, p)) * 18}px)`,
              }}
            >
              <div className="paper-sticker flex items-center gap-3 !rounded-full px-5 py-3 text-[#0C261C]">
                <span className="h-3 w-3 shrink-0 rounded-full bg-[#E85334]" />
                <p className="min-h-[22px] flex-1 truncate text-sm font-semibold sm:text-base">
                  {promptText}
                  <span className="ml-0.5 inline-block h-4 w-[2px] animate-pulse bg-[#0C261C] align-middle" />
                </p>
              </div>
            </div>

            {/* Rising Die-Cut Real Landscape Photo Sticker */}
            <div
              className="relative z-10 mx-auto flex w-full max-w-4xl items-end justify-center gap-6 px-5 pb-20 sm:pb-24"
              style={{ transform: `translateY(${(1 - terraceRise) * 120}px)` }}
            >
              <div className="paper-sticker relative hidden h-52 w-64 -rotate-3 overflow-hidden sm:block">
                <Image
                  src="/images/photos/mekong-cai-be-boats.jpg"
                  alt="Boats along the Mekong Delta in Vietnam"
                  fill
                  sizes="260px"
                  className="object-cover"
                />
              </div>
              <div className="paper-sticker relative h-60 w-[300px] rotate-1 overflow-hidden sm:h-72 sm:w-[400px]">
                <Image
                  src="/images/photos/philippines-upland-terraces.jpg"
                  alt="Agricultural terraces near Mount Pulag in the Philippines"
                  fill
                  priority
                  sizes="(max-width: 640px) 320px, 420px"
                  className="object-cover"
                />
              </div>
            </div>

            {/* Editorial Headline */}
            <div className="pointer-events-none absolute inset-x-0 bottom-20 z-20 px-5 text-center sm:bottom-24">
              <p className="font-editorial text-2xl italic text-[#FAF7F0] drop-shadow-[0_3px_10px_rgba(0,0,0,0.85)] sm:text-3xl">
                Most global decisions start
              </p>
              <h1 className="font-display text-4xl font-extrabold tracking-tight text-white drop-shadow-[0_4px_16px_rgba(0,0,0,0.9)] sm:text-6xl lg:text-7xl">
                12,000 KM AWAY.
              </h1>
            </div>
          </div>
        ) : null}

        {/* ================================================================
            ACT B (Scenes 3-5): Torn Cream Paper Wipe + Typewriter Report + Red Strike
            ================================================================ */}
        {wipeUp > 0.005 && actBOut < 0.99 ? (
          <div
            className="newsprint-texture absolute inset-0 flex items-center justify-center px-5"
            style={{
              transform: `translateY(${(1 - wipeUp) * 100}%)`,
              opacity: 1 - actBOut,
            }}
          >
            <TornEdge color="#EBE3D0" className="absolute -top-11 h-12" />

            <PaperStarburst
              label="BLIND SPOT"
              className="pointer-events-none absolute top-[18%] right-[8%] rotate-12 transition-transform"
            />

            <div className="relative z-10 w-full max-w-2xl text-center">
              {/* Typewriter Report Sheet Emerging */}
              <div
                className="paper-sticker relative mx-auto overflow-hidden !bg-[#F8F1E1] px-6 py-8 text-left sm:px-10 sm:py-10"
                style={{
                  transform: `translateY(${(1 - paperRise) * 70}px) rotate(-1deg)`,
                }}
              >
                <span
                  aria-hidden="true"
                  className="masking-tape absolute -top-2.5 left-1/2 h-5 w-28 -translate-x-1/2 rotate-1"
                />
                <p className="font-editorial text-lg italic text-[#5C4B38] sm:text-xl">
                  The old report claimed
                </p>

                <div className="relative mt-4 inline-block">
                  <p className="font-display text-3xl font-extrabold leading-tight text-[#1E1A16] sm:text-5xl">
                    Fly in agencies take 8 weeks &amp; keep 78% of your budget.
                  </p>
                  {/* Animated Hand-Drawn Red Marker Strike-Through */}
                  <svg
                    viewBox="0 0 640 120"
                    className="pointer-events-none absolute inset-0 h-full w-full"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M 8 44 Q 210 26 420 40 T 632 32"
                      fill="none"
                      stroke="#DC2626"
                      strokeWidth="12"
                      strokeLinecap="round"
                      strokeDasharray="700"
                      strokeDashoffset={700 * (1 - strikeDraw)}
                    />
                    <path
                      d="M 16 92 Q 240 76 460 88 T 624 80"
                      fill="none"
                      stroke="#DC2626"
                      strokeWidth="11"
                      strokeLinecap="round"
                      strokeDasharray="700"
                      strokeDashoffset={700 * (1 - Math.max(0, strikeDraw - 0.15) / 0.85)}
                    />
                  </svg>
                </div>

                <div
                  className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-dashed border-[#5C4B38]/30 pt-5"
                  style={{
                    opacity: stampPop,
                    transform: `scale(${0.86 + stampPop * 0.14})`,
                  }}
                >
                  <span className="inline-flex items-center gap-2 rounded-full bg-[#0C261C] px-5 py-2 text-sm font-bold text-[#D4F257]">
                    There is a faster, fairer way
                  </span>
                  <span className="font-editorial text-lg italic text-[#0D7A5F]">
                    Verified on the ground
                  </span>
                </div>
              </div>
            </div>
          </div>
        ) : null}

        {/* ================================================================
            ACT C (Scenes 6-7): Green Frame Photo Cutout + Scissors -> Sticker Pop
            ================================================================ */}
        {actCOp > 0.01 ? (
          <div
            className="newsprint-texture absolute inset-0 flex items-center justify-center px-5"
            style={{ opacity: actCOp }}
          >
            <div className="mx-auto grid w-full max-w-5xl items-center gap-10 lg:grid-cols-12">
              <div className="space-y-4 text-center lg:col-span-5 lg:text-left">
                <p className="font-editorial text-2xl italic text-[#0D7A5F] sm:text-3xl">
                  We connect you directly with
                </p>
                <h2 className="font-display text-4xl font-extrabold leading-[1.02] text-[#0C261C] sm:text-6xl">
                  LOCAL <span className="marker-citron">SCOUTS.</span>
                </h2>
                <p className="text-base leading-relaxed text-[#0C261C]/78 sm:text-lg">
                  Real neighbors who already speak the dialect, know every village trail, and capture proof in person.
                </p>
              </div>

              <div className="relative mx-auto flex h-[340px] w-full max-w-lg items-center justify-center sm:h-[400px] lg:col-span-7">
                {/* Vivid studio green backing that peels away */}
                <div
                  aria-hidden="true"
                  className="absolute inset-6 rounded-2xl bg-[#19D443] shadow-inner transition-opacity"
                  style={{ opacity: 1 - stickerPop * 0.92 }}
                />

                {/* Animated Scissors Cut Outline */}
                <svg
                  viewBox="0 0 420 340"
                  className="pointer-events-none absolute inset-0 h-full w-full"
                  aria-hidden="true"
                >
                  <rect
                    x="46"
                    y="28"
                    width="328"
                    height="284"
                    rx="18"
                    fill="none"
                    stroke="#E85334"
                    strokeWidth="4"
                    strokeDasharray="12 8"
                    pathLength="100"
                    strokeDashoffset={100 * (1 - cutTrace)}
                  />
                </svg>
                <div
                  className="pointer-events-none absolute top-3 left-10 flex h-10 w-10 items-center justify-center rounded-full bg-[#FFFDF8] text-[#E85334] shadow-md"
                  style={{
                    opacity: 1 - stickerPop,
                    transform: `translate(${cutTrace * 260}px, ${cutTrace * 16}px) rotate(-15deg)`,
                  }}
                >
                  <Scissors className="h-5 w-5" aria-hidden="true" />
                </div>

                {/* Primary Farmer Portrait Sticker */}
                <div
                  className="paper-sticker relative z-10 h-64 w-56 overflow-hidden sm:h-72 sm:w-64"
                  style={{
                    transform: `rotate(${-2.5 * stickerPop}deg) translateX(${-stickerPop * 48}px) scale(${0.92 + stickerPop * 0.08})`,
                  }}
                >
                  <div className="relative h-full w-full overflow-hidden rounded-[9px]">
                    <Image
                      src="/images/photos/vietnam-farmer-portrait.jpg"
                      alt="Rice farmer in Hoi An, central Vietnam"
                      fill
                      sizes="260px"
                      className="object-cover"
                    />
                    <span className="absolute right-2 bottom-2 left-2 rounded-full bg-[#FFFDF8]/92 px-3 py-1 text-center text-xs font-bold text-[#0C261C]">
                      Quảng Nam · Vietnam
                    </span>
                  </div>
                </div>

                {/* Secondary Mekong River Sticker popping out */}
                <div
                  className="paper-sticker absolute right-2 bottom-4 z-20 h-44 w-52 overflow-hidden sm:right-4 sm:h-48 sm:w-56"
                  style={{
                    opacity: stickerPop,
                    transform: `translateY(${(1 - stickerPop) * 60}px) rotate(4deg)`,
                  }}
                >
                  <div className="relative h-full w-full overflow-hidden rounded-[9px]">
                    <Image
                      src="/images/photos/mekong-cai-be-boats.jpg"
                      alt="Local boats in the Mekong Delta river market"
                      fill
                      sizes="230px"
                      className="object-cover"
                    />
                    <span className="absolute right-2 bottom-2 left-2 rounded-full bg-[#0C261C]/88 px-3 py-1 text-center text-xs font-bold text-[#D4F257]">
                      Mekong Delta · Vietnam
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : null}

        {/* ================================================================
            ACT D (Scene 8): Rigged Desk Collage, Every Proof Piece Moves in Sync
            ================================================================ */}
        {actDOp > 0.01 ? (
          <div
            className="newsprint-texture absolute inset-0 flex items-center justify-center px-5"
            style={{ opacity: actDOp }}
          >
            <div className="relative mx-auto flex w-full max-w-5xl flex-col items-center">
              <p className="font-editorial text-2xl italic text-[#0C261C] sm:text-3xl">
                So every proof piece
              </p>
              <h2 className="font-display mb-8 text-4xl font-extrabold tracking-tight text-[#0C261C] sm:text-6xl">
                MOVES IN SYNC.
              </h2>

              <div className="relative flex h-[340px] w-full items-center justify-center sm:h-[380px]">
                {/* Painted Mustard Circle + Spinning Audio Tape Reel */}
                <div
                  className="absolute top-2 left-[4%] flex flex-col items-center sm:left-[12%]"
                  style={{
                    transform: `translate(${-deckSpread * 24}px, ${-deckSpread * 12}px)`,
                  }}
                >
                  <div className="relative flex h-36 w-36 items-center justify-center rounded-full bg-[#E5A728] shadow-md sm:h-44 sm:w-44">
                    <svg
                      viewBox="0 0 120 120"
                      className="h-28 w-28 sm:h-32 sm:w-32"
                      style={{ transform: `rotate(${reelDeg}deg)` }}
                      aria-hidden="true"
                    >
                      <circle cx="60" cy="60" r="54" fill="#FFFDF8" stroke="#1E293B" strokeWidth="4" />
                      <circle cx="60" cy="60" r="14" fill="#1E293B" />
                      <path d="M60 12 L72 44 L48 44 Z" fill="#CBD5E1" />
                      <path d="M108 60 L76 72 L76 48 Z" fill="#CBD5E1" />
                      <path d="M60 108 L48 76 L72 76 Z" fill="#CBD5E1" />
                      <path d="M12 60 L44 48 L44 72 Z" fill="#CBD5E1" />
                    </svg>
                  </div>
                  <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[#0C261C] px-3 py-1 text-xs font-bold text-[#D4F257]">
                    <Mic className="h-3.5 w-3.5" aria-hidden="true" />
                    Native Voice Clip
                  </span>
                </div>

                {/* Center Cutout: User-Liked Gouache Scout & Farmer Illustration */}
                <div
                  className="paper-sticker relative z-20 h-56 w-72 overflow-hidden sm:h-64 sm:w-96"
                  style={{ transform: `rotate(${-2 + deckSpread * 3}deg)` }}
                >
                  <Image
                    src="/images/art-scout-community.jpg"
                    alt="Local scout interviewing an elder farmer in highland coffee and cacao terraces"
                    fill
                    sizes="390px"
                    className="object-cover"
                  />
                </div>

                {/* Right Rigged Card: GPS & Photo Seal */}
                <div
                  className="paper-sticker absolute right-[2%] bottom-2 z-30 w-48 !bg-[#0C261C] p-4 text-[#FAF7F0] sm:right-[10%] sm:w-56"
                  style={{
                    transform: `translate(${deckSpread * 20}px, ${deckSpread * 10}px) rotate(4deg)`,
                  }}
                >
                  <div className="flex items-center gap-2 text-xs font-bold text-[#7CECC5]">
                    <MapPin className="h-4 w-4" aria-hidden="true" />
                    GPS Locked ±3.1m
                  </div>
                  <p className="font-display mt-1 text-lg font-extrabold text-[#D4F257]">
                    Consent + Photo
                  </p>
                  <p className="mt-1 text-xs text-white/75">
                    Timestamped directly on device before upload.
                  </p>
                </div>
              </div>
            </div>
          </div>
        ) : null}

        {/* ================================================================
            ACT E (Scenes 9-10): Continuous Vertical Parallax Pan, Ground to Sky
            ================================================================ */}
        {actEOp > 0.01 ? (
          <div
            className="absolute inset-0 overflow-hidden bg-gradient-to-b from-[#0F52AA] via-[#267AD8] to-[#87C1EE]"
            style={{ opacity: actEOp }}
          >
            {/* Tall vertical world that smoothly pans DOWN as user scrolls UP into the sky */}
            <div
              className="absolute inset-x-0 flex h-[210svh] flex-col justify-between px-5 pt-28 pb-24"
              style={{
                transform: `translateY(${(-100 + panY * 100)}svh)`,
              }}
            >
              {/* TOP OF PAN (Sky & Clouds, Action 10) */}
              <div className="relative flex min-h-[82svh] flex-col items-center justify-center text-center">
                <PaperCloud className="absolute top-6 left-[4%] w-48 sm:w-72" />
                <PaperCloud className="absolute top-20 right-[6%] w-44 sm:w-64" />
                <PaperCloud className="absolute bottom-14 left-[14%] w-52 sm:w-80" />
                <PaperBird className="absolute top-14 left-[38%]" />

                <div className="relative z-10 max-w-2xl space-y-5">
                  <div className="masking-tape mx-auto inline-block -rotate-2 px-6 py-2.5 font-editorial text-2xl font-bold italic text-[#1E1A16] sm:text-3xl">
                    Works 100% offline
                  </div>
                  <h2 className="font-display text-4xl font-extrabold tracking-tight text-white drop-shadow-[0_4px_16px_rgba(0,0,0,0.45)] sm:text-6xl lg:text-7xl">
                    ZERO SIGNAL NEEDED.
                  </h2>
                  <p className="mx-auto max-w-lg text-base font-medium text-white/92 drop-shadow-xs sm:text-lg">
                    Record voice, snap photos, and lock GPS deep in upland villages. Clarifield syncs automatically when scouts reach town.
                  </p>
                </div>
              </div>

              {/* BOTTOM OF PAN (Rice Terraces & Delta Ground, Action 9) */}
              <div className="relative flex min-h-[82svh] flex-col items-center justify-end gap-6 pb-8">
                <div className="grid w-full max-w-4xl grid-cols-1 gap-6 sm:grid-cols-2">
                  <div className="paper-sticker relative h-56 -rotate-2 overflow-hidden sm:h-64">
                    <Image
                      src="/images/photos/vietnam-rice-farmers.jpg"
                      alt="Rice farmers working in rural Vietnam fields"
                      fill
                      sizes="420px"
                      className="object-cover"
                    />
                    <span className="absolute bottom-3 left-3 rounded-full bg-[#FFFDF8]/92 px-3 py-1 text-xs font-bold text-[#0C261C]">
                      Rural Vietnam Paddy
                    </span>
                  </div>
                  <div className="paper-sticker relative h-56 rotate-2 overflow-hidden sm:h-64">
                    <Image
                      src="/images/photos/indonesia-rice-terraces.jpg"
                      alt="Lush terraced rice fields in Indonesia"
                      fill
                      sizes="420px"
                      className="object-cover"
                    />
                    <span className="absolute bottom-3 left-3 rounded-full bg-[#FFFDF8]/92 px-3 py-1 text-xs font-bold text-[#0C261C]">
                      Indonesia Terraces
                    </span>
                  </div>
                </div>
                <p className="font-display text-2xl font-extrabold text-white drop-shadow-md sm:text-4xl">
                  From remote valleys straight to clean data.
                </p>
              </div>
            </div>
          </div>
        ) : null}

        {/* ================================================================
            ACT F (Scenes 11-12): Pinboard with Pushpins, Red Yarn & Verified Laptop
            ================================================================ */}
        {actFOp > 0.01 ? (
          <div
            className="absolute inset-0 flex items-center justify-center bg-[#D8D3C8] px-5"
            style={{ opacity: actFOp }}
          >
            <div className="relative mx-auto flex h-[540px] w-full max-w-5xl items-center justify-center sm:h-[580px]">
              {/* Red Yarn Connection Lines */}
              <svg
                viewBox="0 0 900 520"
                className="pointer-events-none absolute inset-0 h-full w-full"
                aria-hidden="true"
              >
                <path
                  d="M 150 110 Q 300 180 450 265"
                  fill="none"
                  stroke="#DC2626"
                  strokeWidth="3.5"
                  pathLength="100"
                  strokeDasharray="100"
                  strokeDashoffset={100 * (1 - yarnDraw)}
                />
                <path
                  d="M 750 110 Q 600 180 450 265"
                  fill="none"
                  stroke="#DC2626"
                  strokeWidth="3.5"
                  pathLength="100"
                  strokeDasharray="100"
                  strokeDashoffset={100 * (1 - yarnDraw)}
                />
                <path
                  d="M 160 410 Q 310 350 450 265"
                  fill="none"
                  stroke="#DC2626"
                  strokeWidth="3.5"
                  pathLength="100"
                  strokeDasharray="100"
                  strokeDashoffset={100 * (1 - yarnDraw)}
                />
                <path
                  d="M 740 410 Q 590 350 450 265"
                  fill="none"
                  stroke="#DC2626"
                  strokeWidth="3.5"
                  pathLength="100"
                  strokeDasharray="100"
                  strokeDashoffset={100 * (1 - yarnDraw)}
                />
              </svg>

              {/* 4 Pinned Corner Field Photos */}
              <div className="paper-sticker absolute top-6 left-2 hidden h-32 w-44 -rotate-6 sm:block">
                <span className="absolute -top-2 left-1/2 h-4 w-4 -translate-x-1/2 rounded-full bg-red-600 shadow-md" />
                <div className="relative h-full w-full overflow-hidden rounded-[8px]">
                  <Image src="/images/photos/mekong-tien-giang-field.jpg" alt="Mekong vegetable field" fill sizes="180px" className="object-cover" />
                </div>
              </div>

              <div className="paper-sticker absolute top-6 right-2 hidden h-32 w-44 rotate-5 sm:block">
                <span className="absolute -top-2 left-1/2 h-4 w-4 -translate-x-1/2 rounded-full bg-red-600 shadow-md" />
                <div className="relative h-full w-full overflow-hidden rounded-[8px]">
                  <Image src="/images/photos/thailand-mae-salong-tea.jpg" alt="Northern Thailand tea slopes" fill sizes="180px" className="object-cover" />
                </div>
              </div>

              <div className="paper-sticker absolute bottom-12 left-4 hidden h-32 w-44 rotate-4 sm:block">
                <span className="absolute -top-2 left-1/2 h-4 w-4 -translate-x-1/2 rounded-full bg-red-600 shadow-md" />
                <div className="relative h-full w-full overflow-hidden rounded-[8px]">
                  <Image src="/images/photos/indonesia-water-channel.jpg" alt="Indonesia irrigation channel" fill sizes="180px" className="object-cover" />
                </div>
              </div>

              <div className="paper-sticker absolute right-4 bottom-12 hidden h-32 w-44 -rotate-5 sm:block">
                <span className="absolute -top-2 left-1/2 h-4 w-4 -translate-x-1/2 rounded-full bg-red-600 shadow-md" />
                <div className="relative h-full w-full overflow-hidden rounded-[8px]">
                  <Image src="/images/photos/kenya-smallholder-farm.jpg" alt="Smallholder farm in Kenya" fill sizes="180px" className="object-cover" />
                </div>
              </div>

              {/* Center Cutout Laptop Frame + Red Marker Circle */}
              <div className="relative z-20 w-full max-w-md text-center">
                <div className="paper-sticker relative mx-auto !rounded-2xl !bg-[#FAF7F0] p-6 text-left shadow-2xl">
                  <div className="flex items-center justify-between text-xs font-bold text-[#0D7A5F]">
                    <span className="inline-flex items-center gap-1.5">
                      <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                      Clarifield Review Complete
                    </span>
                    <span className="text-[#0C261C]/65">96% Quality</span>
                  </div>

                  <div className="mt-4 h-3.5 w-full overflow-hidden rounded-full bg-[#0C261C]/10">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#0D7A5F] to-[#10B981]"
                      style={{ width: `${Math.round(45 + yarnDraw * 55)}%` }}
                    />
                  </div>

                  <p className="font-display mt-4 text-2xl font-extrabold text-[#0C261C]">
                    verified_study.csv
                  </p>
                  <p className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0D7A5F]">
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    Scouts paid instantly in VND, IDR, PHP &amp; THB
                  </p>

                  {/* Hand-drawn red marker loop circling the verified file */}
                  <svg
                    viewBox="0 0 420 210"
                    className="pointer-events-none absolute -inset-4 h-[calc(100%+32px)] w-[calc(100%+32px)]"
                    aria-hidden="true"
                  >
                    <ellipse
                      cx="210"
                      cy="105"
                      rx="196"
                      ry="90"
                      fill="none"
                      stroke="#DC2626"
                      strokeWidth="6"
                      strokeLinecap="round"
                      pathLength="100"
                      strokeDasharray="100"
                      strokeDashoffset={100 * (1 - circleDraw)}
                      transform="rotate(-2 210 105)"
                    />
                  </svg>
                </div>

                <div className="mt-6">
                  <p className="font-editorial text-xl italic text-[#1E1A16]">
                    Clean data delivered in
                  </p>
                  <p className="font-display text-4xl font-extrabold text-[#0C261C] sm:text-5xl">
                    48 HOURS.
                  </p>
                </div>
              </div>
            </div>
          </div>
        ) : null}

        {/* ================================================================
            ACT G (Scenes 13-14): Network Pullback & Torn-Paper Curtain Opening
            ================================================================ */}
        {actGIn > 0.01 ? (
          <div
            className="absolute inset-0 overflow-hidden bg-[#FAF7F0]"
            style={{ opacity: actGIn }}
          >
            {/* Underneath preview: warm invitation into Hero */}
            <div className="flex h-full flex-col items-center justify-center px-5 text-center text-[#0C261C]">
              <p className="font-editorial text-2xl italic text-[#0D7A5F] sm:text-3xl">
                Trusted across Southeast Asia &amp; worldwide
              </p>
              <h2 className="font-display mt-2 max-w-3xl text-4xl font-extrabold leading-tight sm:text-6xl">
                15 research teams. 100+ local scouts. 20 reviewers.
              </h2>
              <p className="mt-4 text-base text-[#0C261C]/72">
                Keep scrolling to enter the Clarifield platform
              </p>
            </div>

            {/* Top Torn Paper Curtain Sheet */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-[52%] bg-[#0C261C]"
              style={{ transform: `translateY(${-curtainPart * 105}%)` }}
            >
              <TornEdge color="#FAF7F0" className="absolute -bottom-[1px] h-12" />
            </div>

            {/* Bottom Torn Paper Curtain Sheet */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-[52%] bg-[#0C261C]"
              style={{ transform: `translateY(${curtainPart * 105}%)` }}
            >
              <TornEdge color="#FAF7F0" flip className="absolute -top-[1px] h-12" />
            </div>
          </div>
        ) : null}

        {/* ================================================================
            MINIMAL TOP BAR: Logo + Skip to Platform
            ================================================================ */}
        <header className="relative z-40 mx-auto flex w-full max-w-[1320px] items-center justify-between px-5 pt-5 sm:px-8">
          <ClarifieldLogo
            variant={isLightStage ? "dark" : "light"}
            size="md"
          />
          <button
            type="button"
            onClick={skipToHero}
            className={`inline-flex min-h-[42px] items-center gap-2 rounded-full px-4 text-sm font-semibold transition-colors cursor-pointer ${
              isLightStage
                ? "bg-[#0C261C] text-[#D4F257] hover:bg-[#143B2B]"
                : "border border-white/25 bg-[#0C261C]/70 text-white backdrop-blur-md hover:bg-white hover:text-[#0C261C]"
            }`}
          >
            <span>Skip to Platform</span>
            <ArrowDown className="h-4 w-4" aria-hidden="true" />
          </button>
        </header>

        {/* ================================================================
            BOTTOM BAR: 14-Action Scroll Progress Rail (Readable Sentence Case)
            ================================================================ */}
        <footer className="relative z-40 mx-auto w-full max-w-[1320px] px-5 pb-5 sm:px-8">
          <div
            className={`mb-2.5 flex flex-wrap items-center justify-between gap-2 text-sm font-semibold ${
              isLightStage ? "text-[#0C261C]" : "text-white drop-shadow-sm"
            }`}
          >
            <span>
              Scene {currentScene} of {TOTAL_SCENES}: {SCENE_LABELS[currentScene - 1]}
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold opacity-85">
              <span>Scroll down to advance</span>
              <ArrowDown className="h-3.5 w-3.5 animate-bounce" aria-hidden="true" />
            </span>
          </div>

          <div
            className="grid grid-cols-14 gap-1"
            role="tablist"
            aria-label="Scroll opening scenes"
          >
            {Array.from({ length: TOTAL_SCENES }).map((_, i) => {
              const segStart = i / TOTAL_SCENES;
              const segEnd = (i + 1) / TOTAL_SCENES;
              const fill = clamp01((p - segStart) / (segEnd - segStart));
              return (
                <button
                  key={i}
                  type="button"
                  role="tab"
                  aria-selected={currentScene === i + 1}
                  aria-label={`Jump to scene ${i + 1}: ${SCENE_LABELS[i]}`}
                  onClick={() => scrollToScene(i)}
                  className="py-1.5 cursor-pointer focus:outline-none"
                >
                  <div
                    className={`h-1.5 w-full overflow-hidden rounded-full ${
                      isLightStage ? "bg-[#0C261C]/18" : "bg-white/25"
                    }`}
                  >
                    <div
                      className="h-full rounded-full bg-[#E85334]"
                      style={{ width: `${fill * 100}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </footer>
      </div>
    </section>
  );
}
