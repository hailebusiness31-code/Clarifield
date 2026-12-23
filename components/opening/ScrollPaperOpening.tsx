"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import { useMotionValueEvent, useScroll, useSpring } from "framer-motion";
import {
  ArrowDown,
  CheckCircle2,
  MapPin,
  Mic,
  Scissors,
  ShieldCheck,
} from "lucide-react";
import { ClarifieldLogo } from "@/components/brand/ClarifieldLogo";
import {
  FieldClipboardSealIllustration,
  ForensicLoupeStampIllustration,
  OfflineMountainRecorderIllustration,
  ScatteredThesisIllustration,
  TopographicCompassIllustration,
} from "@/components/illustrations/FieldEditorialIllustrations";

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
    <div
      className={`relative flex h-24 w-24 items-center justify-center sm:h-32 sm:w-32 ${className}`}
    >
      <svg
        viewBox="0 0 120 120"
        className="h-full w-full drop-shadow-lg"
        aria-hidden="true"
      >
        <polygon
          points="60,4 71,30 98,16 88,43 116,48 92,64 112,86 83,84 84,112 61,94 42,115 39,87 10,92 28,69 4,52 31,45 18,19 46,32"
          fill="#E85334"
          stroke="#FFFDF8"
          strokeWidth="3"
          strokeLinejoin="round"
        />
      </svg>
      <span className="font-display absolute px-2 text-center text-[11px] font-extrabold leading-tight text-white sm:text-xs">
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
      className={`h-6 w-9 drop-shadow-sm sm:h-7 sm:w-11 ${className}`}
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
    stiffness: 170,
    damping: 30,
    mass: 0.25,
  });

  useMotionValueEvent(smoothP, "change", (latest) => {
    setP(latest);
  });

  // ---- ACT PROGRESS WINDOWS (14 Scroll-Driven Paper Actions) ----
  const actAOut = smooth(0.14, 0.22, p);
  const promptFull =
    "Field realities stay locked behind remote dialects, zero signal, and missing proof...";
  const promptLen = Math.round(smooth(0.05, 0.135, p) * promptFull.length);
  const promptText = promptFull.slice(0, promptLen);
  const birdShift = smooth(0.0, 0.18, p);
  const terraceRise = smooth(0.0, 0.08, p);

  const wipeUp = smooth(0.14, 0.22, p);
  const actBOut = smooth(0.33, 0.39, p);
  const paperRise = smooth(0.18, 0.25, p);
  const strike1 = smooth(0.21, 0.255, p);
  const strike2 = smooth(0.24, 0.285, p);
  const strike3 = smooth(0.27, 0.315, p);
  const stampSlam = smooth(0.28, 0.32, p);
  const solutionPop = smooth(0.3, 0.35, p);

  const actCIn = smooth(0.34, 0.4, p);
  const actCOut = smooth(0.47, 0.52, p);
  const actCOp = actCIn * (1 - actCOut);
  const cutTrace = smooth(0.36, 0.43, p);
  const stickerPop = smooth(0.42, 0.47, p);

  const actDIn = smooth(0.47, 0.52, p);
  const actDOut = smooth(0.57, 0.62, p);
  const actDOp = actDIn * (1 - actDOut);
  const reelDeg = p * 820;
  const deckSpread = smooth(0.49, 0.56, p);

  const actEIn = smooth(0.56, 0.61, p);
  const actEOut = smooth(0.71, 0.76, p);
  const actEOp = actEIn * (1 - actEOut);
  const panY = smooth(0.57, 0.73, p);

  const actFIn = smooth(0.71, 0.76, p);
  const actFOut = smooth(0.86, 0.91, p);
  const actFOp = actFIn * (1 - actFOut);
  const yarnDraw = smooth(0.74, 0.8, p);
  const circleDraw = smooth(0.8, 0.85, p);

  const actGIn = smooth(0.85, 0.9, p);
  const curtainPart = smooth(0.92, 1.0, p);

  const isLightStage = p >= 0.19 && p < 0.57;

  return (
    <section
      ref={containerRef}
      id="story-opening"
      aria-label="Clarifield Interactive Story Opening"
      className="relative h-[740vh] w-full bg-[#0A2017] sm:h-[920vh]"
    >
      <div className="sticky top-0 h-[100dvh] min-h-[100svh] w-full overflow-hidden bg-[#181613] select-none">
        {/* ================================================================
            ACT A (0.00 - 0.16): Torn Paper Sky + Thesis Pain Point
            ================================================================ */}
        {actAOut < 0.99 ? (
          <div
            className="absolute inset-0 flex flex-col justify-between overflow-hidden bg-[#1A1815] px-4 pt-16 pb-8 sm:px-8 sm:pt-20 sm:pb-12"
            style={{ opacity: 1 - actAOut * 0.4 }}
          >
            {/* Dark archival ledger lines */}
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
              className="absolute inset-x-0 top-[14%] h-[34%] bg-gradient-to-b from-[#1653A6] via-[#2873CE] to-[#63A4EA] sm:top-[15%] sm:h-[36%]"
              style={{ transform: `translateY(${(1 - terraceRise) * 20}px)` }}
            >
              <TornEdge color="#1A1815" flip className="absolute -top-[1px] h-8 sm:h-10" />
              <PaperCloud className="absolute top-10 left-[3%] w-28 opacity-95 sm:top-12 sm:left-[6%] sm:w-52" />
              <PaperCloud className="absolute top-12 right-[2%] w-24 opacity-90 sm:top-16 sm:right-[4%] sm:w-48" />
              <div
                className="pointer-events-none absolute top-8 left-[16%]"
                style={{
                  transform: `translate(${birdShift * 210}px, ${-birdShift * 28}px)`,
                }}
              >
                <PaperBird />
              </div>
              <div
                className="pointer-events-none absolute top-16 right-[20%]"
                style={{
                  transform: `translate(${-birdShift * 160}px, ${-birdShift * 22}px) scale(0.82)`,
                }}
              >
                <PaperBird />
              </div>
              <TornEdge color="#1A1815" className="absolute -bottom-[1px] h-8 sm:h-10" />
            </div>

            {/* Typed Research Friction Bar */}
            <div
              className="relative z-20 mx-auto mt-[15vh] w-full max-w-xl sm:mt-[18vh]"
              style={{
                opacity: smooth(0.03, 0.08, p),
                transform: `translateY(${(1 - smooth(0.03, 0.08, p)) * 14}px)`,
              }}
            >
              <div className="paper-sticker flex items-center gap-2.5 !rounded-full px-4 py-2.5 text-[#0C261C] sm:px-5 sm:py-3">
                <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#E85334]" />
                <p className="min-h-[20px] flex-1 truncate text-xs font-semibold sm:text-sm">
                  {promptText}
                  <span className="ml-0.5 inline-block h-3.5 w-[2px] animate-pulse bg-[#0C261C] align-middle" />
                </p>
              </div>
            </div>

            {/* Center Sticker Collage + Scattered Thesis Illustration */}
            <div
              className="relative z-10 mx-auto my-auto flex w-full max-w-5xl items-end justify-center gap-3 sm:gap-6"
              style={{ transform: `translateY(${(1 - terraceRise) * 70}px)` }}
            >
              <div className="paper-sticker relative hidden h-44 w-52 -rotate-4 overflow-hidden md:block">
                <Image
                  src="/images/photos/vietnam-mangrove-forest.jpg"
                  alt="Mangrove forest ecosystem in Vietnam"
                  fill
                  sizes="220px"
                  className="object-cover"
                />
              </div>
              <div className="paper-sticker relative h-40 w-44 -rotate-2 overflow-hidden sm:h-56 sm:w-72">
                <Image
                  src="/images/photos/philippines-upland-terraces.jpg"
                  alt="Agricultural terraces near Mount Pulag in the Philippines"
                  fill
                  priority
                  sizes="(max-width: 640px) 180px, 300px"
                  className="object-cover"
                />
              </div>
              <div className="paper-sticker flex h-40 w-40 items-center justify-center !bg-[#FAF6ED] p-2 rotate-3 sm:h-52 sm:w-64">
                <ScatteredThesisIllustration className="h-full w-full" />
              </div>
            </div>

            {/* Researcher Pain-Point Headline */}
            <div className="relative z-20 mx-auto max-w-3xl text-center">
              <p className="font-editorial text-lg italic leading-snug text-[#F4D37E] drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)] sm:text-2xl lg:text-3xl">
                Most global research implications start in distant labs,
              </p>
              <h1 className="font-display mt-1 text-2xl font-extrabold leading-[1.08] tracking-tight text-white drop-shadow-[0_4px_14px_rgba(0,0,0,0.9)] sm:text-4xl lg:text-5xl">
                while the data supporting the thesis remains scattered.
              </h1>
            </div>
          </div>
        ) : null}

        {/* ================================================================
            ACT B (0.14 - 0.36): Torn Rip Wipe + Crossed-Out Old Way + Faster Accurate Way
            ================================================================ */}
        {wipeUp > 0.005 && actBOut < 0.99 ? (
          <div
            className="newsprint-texture absolute inset-0 flex items-center justify-center px-4 sm:px-6"
            style={{
              transform: `translateY(${(1 - wipeUp) * 100}%)`,
              opacity: 1 - actBOut,
            }}
          >
            <TornEdge color="#EBE3D0" className="absolute -top-10 h-11" />

            <PaperStarburst
              label="SCATTERED DATA"
              className="pointer-events-none absolute top-[11%] right-[4%] rotate-12 sm:top-[15%] sm:right-[7%]"
            />

            <div className="relative z-10 w-full max-w-3xl space-y-4 sm:space-y-5">
              {/* Old Fieldwork Dossier: 3-Row Exact-Center Strike Transformation + OUTDATED Stamp */}
              <div
                className="paper-sticker relative overflow-hidden !bg-[#F8F1E1] px-4 py-5 text-left sm:px-8 sm:py-7"
                style={{
                  transform: `translateY(${(1 - paperRise) * 44}px) rotate(-0.8deg)`,
                }}
              >
                <span
                  aria-hidden="true"
                  className="masking-tape absolute -top-2.5 left-1/2 h-5 w-24 -translate-x-1/2 rotate-1 sm:w-28"
                />

                <div className="flex items-center justify-between gap-3 border-b border-[#5C4B38]/20 pb-3">
                  <p className="font-editorial text-lg italic text-[#5C4B38] sm:text-2xl">
                    The old fieldwork reality
                  </p>
                  <span
                    aria-hidden="true"
                    className="inline-block rounded-md border-[3px] border-double border-[#B91C1C] px-2.5 py-0.5 font-display text-[11px] font-extrabold tracking-[0.18em] text-[#B91C1C] sm:px-3.5 sm:py-1 sm:text-sm"
                    style={{
                      opacity: stampSlam,
                      transform: `scale(${1.35 - stampSlam * 0.35}) rotate(-9deg)`,
                    }}
                  >
                    OUTDATED
                  </span>
                </div>

                <div className="mt-1 divide-y divide-dashed divide-[#5C4B38]/22">
                  {[
                    {
                      oldText: "6 to 8 weeks on fly in agencies",
                      newText: "48 hours direct",
                      progress: strike1,
                      badgeClass: "bg-[#0C261C] text-[#D4F257]",
                    },
                    {
                      oldText: "Nuance warped by translators",
                      newText: "Native dialect voice",
                      progress: strike2,
                      badgeClass: "bg-[#E5F1EA] text-[#0D7A5F]",
                    },
                    {
                      oldText: "78% burned on middlemen",
                      newText: "78% to local scouts",
                      progress: strike3,
                      badgeClass: "bg-[#D4F257] text-[#0C261C]",
                    },
                  ].map((row) => {
                    const revealed = Math.max(0, (row.progress - 0.52) / 0.48);
                    return (
                      <div
                        key={row.oldText}
                        className="flex flex-col items-start justify-between gap-2 py-3 sm:flex-row sm:items-center sm:gap-4 sm:py-3.5"
                      >
                        <span className="relative inline-block max-w-full">
                          <span
                            className="font-display whitespace-nowrap text-[14px] font-extrabold leading-tight text-[#1E1A16] transition-opacity sm:text-xl"
                            style={{ opacity: 1 - row.progress * 0.58 }}
                          >
                            {row.oldText}
                          </span>
                          <svg
                            viewBox="0 0 400 24"
                            preserveAspectRatio="none"
                            className="pointer-events-none absolute -inset-x-1.5 top-1/2 h-3.5 w-[calc(100%+12px)] -translate-y-1/2"
                            aria-hidden="true"
                          >
                            <path
                              d="M 4 13 Q 160 8 396 12"
                              fill="none"
                              stroke="#DC2626"
                              strokeWidth="5.5"
                              strokeLinecap="round"
                              pathLength="100"
                              strokeDasharray="100"
                              strokeDashoffset={100 * (1 - row.progress)}
                            />
                          </svg>
                        </span>

                        <span
                          className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-extrabold shadow-xs sm:px-3.5 sm:text-sm ${row.badgeClass}`}
                          style={{
                            opacity: revealed,
                            transform: `scale(${0.82 + revealed * 0.18}) translateX(${(1 - revealed) * 10}px)`,
                          }}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{row.newText}</span>
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Direct Thesis Solution Card */}
              <div
                className="paper-sticker flex flex-col items-center gap-4 !bg-[#0C261C] p-5 text-left text-[#FAF7F0] sm:flex-row sm:p-6"
                style={{
                  opacity: solutionPop,
                  transform: `translateY(${(1 - solutionPop) * 24}px) scale(${0.93 + solutionPop * 0.07})`,
                }}
              >
                <div className="hidden shrink-0 rounded-2xl bg-[#FAF6ED] p-2 sm:block">
                  <FieldClipboardSealIllustration className="h-24 w-32" />
                </div>
                <div className="space-y-1.5 text-center sm:text-left">
                  <span className="inline-block rounded-full bg-[#D4F257] px-3 py-0.5 text-xs font-extrabold text-[#0C261C]">
                    Built for serious research
                  </span>
                  <p className="font-display text-lg font-extrabold leading-snug sm:text-2xl">
                    There is a faster, more efficient, and accurate way to collect the data needed for your research.
                  </p>
                </div>
              </div>
            </div>
          </div>
        ) : null}

        {/* ================================================================
            ACT C (0.34 - 0.50): Green Cutout + Scissors -> Local Scout Stickers
            ================================================================ */}
        {actCOp > 0.01 ? (
          <div
            className="newsprint-texture absolute inset-0 flex items-center justify-center px-4 sm:px-8"
            style={{ opacity: actCOp }}
          >
            <div className="mx-auto grid w-full max-w-5xl items-center gap-6 lg:grid-cols-12 lg:gap-10">
              <div className="space-y-3 text-center lg:col-span-5 lg:text-left">
                <p className="font-editorial text-xl italic text-[#0D7A5F] sm:text-3xl">
                  Work directly with
                </p>
                <h2 className="font-display text-3xl font-extrabold leading-[1.03] text-[#0C261C] sm:text-5xl lg:text-6xl">
                  <span className="marker-citron">Vetted local scouts.</span>
                </h2>
                <p className="mx-auto max-w-sm text-sm leading-relaxed text-[#0C261C]/78 sm:text-base lg:mx-0">
                  Trusted community researchers speaking the native dialect on site, backed by verified GPS &amp; consent.
                </p>
                <div className="hidden pt-2 lg:block">
                  <TopographicCompassIllustration className="h-28 w-44" />
                </div>
              </div>

              <div className="relative mx-auto flex h-[290px] w-full max-w-md items-center justify-center sm:h-[390px] sm:max-w-lg lg:col-span-7">
                <div
                  aria-hidden="true"
                  className="absolute inset-4 rounded-2xl bg-[#19D443] shadow-inner sm:inset-6"
                  style={{ opacity: 1 - stickerPop * 0.9 }}
                />

                <svg
                  viewBox="0 0 420 340"
                  className="pointer-events-none absolute inset-0 h-full w-full"
                  aria-hidden="true"
                >
                  <rect
                    x="42"
                    y="26"
                    width="336"
                    height="288"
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
                  className="pointer-events-none absolute top-2 left-8 flex h-9 w-9 items-center justify-center rounded-full bg-[#FFFDF8] text-[#E85334] shadow-md"
                  style={{
                    opacity: 1 - stickerPop,
                    transform: `translate(${cutTrace * 220}px, ${cutTrace * 12}px) rotate(-15deg)`,
                  }}
                >
                  <Scissors className="h-4 w-4" aria-hidden="true" />
                </div>

                {/* Primary Farmer Portrait Sticker */}
                <div
                  className="paper-sticker relative z-10 h-52 w-44 overflow-hidden sm:h-72 sm:w-60"
                  style={{
                    transform: `rotate(${-3 * stickerPop}deg) translateX(${-stickerPop * 42}px) scale(${0.92 + stickerPop * 0.08})`,
                  }}
                >
                  <div className="relative h-full w-full overflow-hidden rounded-[9px]">
                    <Image
                      src="/images/photos/vietnam-farmer-portrait.jpg"
                      alt="Rice farmer in central Vietnam"
                      fill
                      sizes="240px"
                      className="object-cover"
                    />
                    <span className="absolute right-2 bottom-2 left-2 rounded-full bg-[#FFFDF8]/92 px-2 py-0.5 text-center text-[11px] font-bold text-[#0C261C]">
                      Quảng Nam · VN
                    </span>
                  </div>
                </div>

                {/* Secondary Water Field Sampling Sticker */}
                <div
                  className="paper-sticker absolute right-2 bottom-2 z-20 h-36 w-40 overflow-hidden sm:right-4 sm:bottom-6 sm:h-48 sm:w-52"
                  style={{
                    opacity: stickerPop,
                    transform: `translateY(${(1 - stickerPop) * 50}px) rotate(4deg)`,
                  }}
                >
                  <div className="relative h-full w-full overflow-hidden rounded-[9px]">
                    <Image
                      src="/images/photos/water-field-sampling.jpg"
                      alt="Local water quality field sampling"
                      fill
                      sizes="210px"
                      className="object-cover"
                    />
                    <span className="absolute right-2 bottom-2 left-2 rounded-full bg-[#0C261C]/88 px-2 py-0.5 text-center text-[11px] font-bold text-[#D4F257]">
                      Field Sampling
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : null}

        {/* ================================================================
            ACT D (0.47 - 0.59): Rigged Desk Collage, Synced Proof Pieces
            ================================================================ */}
        {actDOp > 0.01 ? (
          <div
            className="newsprint-texture absolute inset-0 flex items-center justify-center px-4 sm:px-8"
            style={{ opacity: actDOp }}
          >
            <div className="relative mx-auto flex w-full max-w-5xl flex-col items-center">
              <p className="font-editorial text-xl italic text-[#0C261C] sm:text-3xl">
                Every thesis variable backed by
              </p>
              <h2 className="font-display mb-6 text-3xl font-extrabold tracking-tight text-[#0C261C] sm:mb-8 sm:text-6xl">
                voice, photo &amp; GPS.
              </h2>

              <div className="relative flex h-[290px] w-full items-center justify-center sm:h-[370px]">
                {/* Spinning Audio Tape Reel */}
                <div
                  className="absolute top-0 left-0 flex flex-col items-center sm:top-2 sm:left-[10%]"
                  style={{
                    transform: `translate(${-deckSpread * 16}px, ${-deckSpread * 10}px)`,
                  }}
                >
                  <div className="relative flex h-24 w-24 items-center justify-center rounded-full bg-[#E5A728] shadow-md sm:h-40 sm:w-40">
                    <svg
                      viewBox="0 0 120 120"
                      className="h-20 w-20 sm:h-32 sm:w-32"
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
                  <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-[#0C261C] px-2.5 py-0.5 text-[11px] font-bold text-[#D4F257] sm:text-xs">
                    <Mic className="h-3 w-3" aria-hidden="true" />
                    48kHz Voice
                  </span>
                </div>

                {/* Center Gouache Interview Illustration */}
                <div
                  className="paper-sticker relative z-20 h-44 w-60 overflow-hidden sm:h-64 sm:w-96"
                  style={{ transform: `rotate(${-2 + deckSpread * 3}deg)` }}
                >
                  <Image
                    src="/images/art-scout-community.jpg"
                    alt="Local scout interviewing an elder farmer in highland coffee terraces"
                    fill
                    sizes="390px"
                    className="object-cover"
                  />
                </div>

                {/* Right Rigged Card: GPS & Clipboard Seal */}
                <div
                  className="paper-sticker absolute right-0 bottom-0 z-30 w-40 !bg-[#0C261C] p-3 text-[#FAF7F0] sm:right-[8%] sm:bottom-2 sm:w-56 sm:p-4"
                  style={{
                    transform: `translate(${deckSpread * 14}px, ${deckSpread * 8}px) rotate(4deg)`,
                  }}
                >
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#7CECC5] sm:text-xs">
                    <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                    GPS ±3.1m
                  </div>
                  <p className="font-display mt-0.5 text-sm font-extrabold text-[#D4F257] sm:text-lg">
                    Consent + Photo
                  </p>
                  <p className="mt-0.5 hidden text-xs text-white/75 sm:block">
                    Timestamped directly on device before upload.
                  </p>
                </div>
              </div>
            </div>
          </div>
        ) : null}

        {/* ================================================================
            ACT E (0.56 - 0.74): Vertical Pan Ground to Sky + Offline Recorder
            ================================================================ */}
        {actEOp > 0.01 ? (
          <div
            className="absolute inset-0 overflow-hidden bg-gradient-to-b from-[#0F52AA] via-[#267AD8] to-[#87C1EE]"
            style={{ opacity: actEOp }}
          >
            <div
              className="absolute inset-x-0 flex h-[200dvh] flex-col justify-between px-4 pt-20 pb-16 sm:px-8 sm:pt-28 sm:pb-24"
              style={{
                transform: `translateY(${-100 + panY * 100}dvh)`,
              }}
            >
              {/* TOP: Clouds + Masking Tape Note */}
              <div className="relative flex min-h-[78dvh] flex-col items-center justify-center text-center">
                <PaperCloud className="absolute top-6 left-[2%] w-32 sm:w-64" />
                <PaperCloud className="absolute top-14 right-[4%] w-28 sm:w-56" />
                <PaperBird className="absolute top-12 left-[34%]" />

                <div className="relative z-10 max-w-2xl space-y-4">
                  <OfflineMountainRecorderIllustration className="mx-auto h-32 w-52 sm:h-40 sm:w-64" />
                  <div className="masking-tape mx-auto inline-block -rotate-2 px-5 py-2 font-editorial text-xl font-bold italic text-[#1E1A16] sm:text-3xl">
                    Captures 100% offline
                  </div>
                  <h2 className="font-display text-3xl font-extrabold tracking-tight text-white drop-shadow-[0_4px_14px_rgba(0,0,0,0.45)] sm:text-6xl">
                    zero signal. zero lost samples.
                  </h2>
                  <p className="mx-auto max-w-md text-sm font-medium text-white/92 sm:text-lg">
                    Record voice, snap site photos, and lock GPS in remote valleys. Syncs automatically when scouts reach town.
                  </p>
                </div>
              </div>

              {/* BOTTOM: Real Rice, Coffee & Crop Fields */}
              <div className="relative flex min-h-[78dvh] flex-col items-center justify-end gap-4 pb-6 sm:gap-6">
                <div className="grid w-full max-w-5xl grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5">
                  <div className="paper-sticker relative h-40 -rotate-2 overflow-hidden sm:h-56">
                    <Image
                      src="/images/photos/vietnam-rice-planting.jpg"
                      alt="Rice planting in rural Vietnam"
                      fill
                      sizes="320px"
                      className="object-cover"
                    />
                    <span className="absolute bottom-2 left-2 rounded-full bg-[#FFFDF8]/92 px-2.5 py-0.5 text-[11px] font-bold text-[#0C261C]">
                      Vietnam Paddy
                    </span>
                  </div>
                  <div className="paper-sticker relative h-40 rotate-2 overflow-hidden sm:h-56">
                    <Image
                      src="/images/photos/indonesia-farmer-crop.jpg"
                      alt="Farmer tending crops in Indonesia"
                      fill
                      sizes="320px"
                      className="object-cover"
                    />
                    <span className="absolute bottom-2 left-2 rounded-full bg-[#FFFDF8]/92 px-2.5 py-0.5 text-[11px] font-bold text-[#0C261C]">
                      Indonesia Crops
                    </span>
                  </div>
                  <div className="paper-sticker relative col-span-2 mx-auto h-36 w-56 -rotate-1 overflow-hidden sm:col-span-1 sm:h-56 sm:w-full">
                    <Image
                      src="/images/photos/vietnam-khe-sanh-coffee.jpg"
                      alt="Khe Sanh coffee harvest in Vietnam highlands"
                      fill
                      sizes="320px"
                      className="object-cover"
                    />
                    <span className="absolute bottom-2 left-2 rounded-full bg-[#FFFDF8]/92 px-2.5 py-0.5 text-[11px] font-bold text-[#0C261C]">
                      Khe Sanh Coffee
                    </span>
                  </div>
                </div>
                <p className="font-display text-center text-xl font-extrabold text-white drop-shadow-md sm:text-4xl">
                  From remote valleys straight to clean data.
                </p>
              </div>
            </div>
          </div>
        ) : null}

        {/* ================================================================
            ACT F (0.71 - 0.89): Reviewer Pinboard (4 Photos Visible on Mobile!)
            ================================================================ */}
        {actFOp > 0.01 ? (
          <div
            className="absolute inset-0 flex items-center justify-center bg-[#D8D3C8] px-4 sm:px-8"
            style={{ opacity: actFOp }}
          >
            <div className="relative mx-auto flex h-[540px] w-full max-w-5xl flex-col items-center justify-center gap-4 sm:h-[580px]">
              {/* Red Yarn Connection Lines */}
              <svg
                viewBox="0 0 900 520"
                className="pointer-events-none absolute inset-0 hidden h-full w-full sm:block"
                aria-hidden="true"
              >
                <path d="M 150 110 Q 300 180 450 265" fill="none" stroke="#DC2626" strokeWidth="3.5" pathLength="100" strokeDasharray="100" strokeDashoffset={100 * (1 - yarnDraw)} />
                <path d="M 750 110 Q 600 180 450 265" fill="none" stroke="#DC2626" strokeWidth="3.5" pathLength="100" strokeDasharray="100" strokeDashoffset={100 * (1 - yarnDraw)} />
                <path d="M 160 410 Q 310 350 450 265" fill="none" stroke="#DC2626" strokeWidth="3.5" pathLength="100" strokeDasharray="100" strokeDashoffset={100 * (1 - yarnDraw)} />
                <path d="M 740 410 Q 590 350 450 265" fill="none" stroke="#DC2626" strokeWidth="3.5" pathLength="100" strokeDasharray="100" strokeDashoffset={100 * (1 - yarnDraw)} />
              </svg>

              {/* Top 2 Pinned Photos (visible on mobile too!) */}
              <div className="flex w-full justify-between gap-4 sm:absolute sm:inset-x-4 sm:top-6">
                <div className="paper-sticker relative h-24 w-36 -rotate-4 sm:h-32 sm:w-44">
                  <span className="absolute -top-2 left-1/2 h-3.5 w-3.5 -translate-x-1/2 rounded-full bg-red-600 shadow-md" />
                  <div className="relative h-full w-full overflow-hidden rounded-[8px]">
                    <Image src="/images/photos/mekong-tien-giang-field.jpg" alt="Mekong vegetable field" fill sizes="180px" className="object-cover" />
                  </div>
                </div>
                <div className="paper-sticker relative h-24 w-36 rotate-4 sm:h-32 sm:w-44">
                  <span className="absolute -top-2 left-1/2 h-3.5 w-3.5 -translate-x-1/2 rounded-full bg-red-600 shadow-md" />
                  <div className="relative h-full w-full overflow-hidden rounded-[8px]">
                    <Image src="/images/photos/thailand-chiang-mai-valley.jpg" alt="Chiang Mai valley agriculture" fill sizes="180px" className="object-cover" />
                  </div>
                </div>
              </div>

              {/* Center Verified File Card + Red Marker Circle */}
              <div className="relative z-20 w-full max-w-md text-center">
                <div className="paper-sticker relative mx-auto !rounded-2xl !bg-[#FAF7F0] p-4 text-left shadow-2xl sm:p-6">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-1.5 text-xs font-bold text-[#0D7A5F]">
                        <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                        Review Complete · 96%
                      </div>
                      <p className="font-display mt-1 text-xl font-extrabold text-[#0C261C] sm:text-2xl">
                        verified_thesis_data.csv
                      </p>
                    </div>
                    <ForensicLoupeStampIllustration className="hidden h-16 w-24 shrink-0 sm:block" />
                  </div>

                  <div className="mt-3 h-3 w-full overflow-hidden rounded-full bg-[#0C261C]/10">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#0D7A5F] to-[#10B981]"
                      style={{ width: `${Math.round(50 + yarnDraw * 50)}%` }}
                    />
                  </div>

                  <p className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#0D7A5F] sm:text-sm">
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    Scouts paid locally in VND, IDR, PHP &amp; THB
                  </p>

                  <svg
                    viewBox="0 0 420 200"
                    className="pointer-events-none absolute -inset-3 h-[calc(100%+24px)] w-[calc(100%+24px)] sm:-inset-4 sm:h-[calc(100%+32px)] sm:w-[calc(100%+32px)]"
                    aria-hidden="true"
                  >
                    <ellipse
                      cx="210"
                      cy="100"
                      rx="196"
                      ry="86"
                      fill="none"
                      stroke="#DC2626"
                      strokeWidth="6"
                      strokeLinecap="round"
                      pathLength="100"
                      strokeDasharray="100"
                      strokeDashoffset={100 * (1 - circleDraw)}
                      transform="rotate(-2 210 100)"
                    />
                  </svg>
                </div>

                <div className="mt-3 sm:mt-5">
                  <p className="font-editorial text-lg italic text-[#1E1A16] sm:text-xl">
                    Clean data ready for Stata, R &amp; Excel in
                  </p>
                  <p className="font-display text-3xl font-extrabold text-[#0C261C] sm:text-5xl">
                    48 hours.
                  </p>
                </div>
              </div>

              {/* Bottom 2 Pinned Photos (visible on mobile too!) */}
              <div className="flex w-full justify-between gap-4 sm:absolute sm:inset-x-4 sm:bottom-6">
                <div className="paper-sticker relative h-24 w-36 rotate-3 sm:h-32 sm:w-44">
                  <span className="absolute -top-2 left-1/2 h-3.5 w-3.5 -translate-x-1/2 rounded-full bg-red-600 shadow-md" />
                  <div className="relative h-full w-full overflow-hidden rounded-[8px]">
                    <Image src="/images/photos/water-quality-testing.jpg" alt="Water quality testing in the field" fill sizes="180px" className="object-cover" />
                  </div>
                </div>
                <div className="paper-sticker relative h-24 w-36 -rotate-3 sm:h-32 sm:w-44">
                  <span className="absolute -top-2 left-1/2 h-3.5 w-3.5 -translate-x-1/2 rounded-full bg-red-600 shadow-md" />
                  <div className="relative h-full w-full overflow-hidden rounded-[8px]">
                    <Image src="/images/photos/kenya-smallholder-farm.jpg" alt="Smallholder farm in Kenya" fill sizes="180px" className="object-cover" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : null}

        {/* ================================================================
            ACT G (0.85 - 1.00): Deep Forest Backdrop (ZERO Mobile White Gap!)
            ================================================================ */}
        {actGIn > 0.01 ? (
          <div
            className="absolute inset-0 overflow-hidden bg-[#0A2017]"
            style={{ opacity: actGIn }}
          >
            <div className="flex h-full flex-col items-center justify-center px-5 text-center text-[#FAF7F0]">
              <TopographicCompassIllustration className="mb-4 h-24 w-36 opacity-90 sm:h-28 sm:w-44" />
              <p className="font-editorial text-xl italic text-[#F4D37E] sm:text-3xl">
                Trusted across Southeast Asia &amp; worldwide
              </p>
              <h2 className="font-display mt-2 max-w-3xl text-3xl font-extrabold leading-tight sm:text-5xl lg:text-6xl">
                15 research teams. 100+ local scouts. 20 reviewers.
              </h2>
            </div>

            {/* Torn Kraft Paper Curtains Parting Smoothly Into LandingHero */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-[52%] bg-[#181613]"
              style={{ transform: `translateY(${-curtainPart * 105}%)` }}
            >
              <TornEdge color="#0A2017" className="absolute -bottom-[1px] h-10 sm:h-12" />
            </div>

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-[52%] bg-[#181613]"
              style={{ transform: `translateY(${curtainPart * 105}%)` }}
            >
              <TornEdge color="#0A2017" flip className="absolute -top-[1px] h-10 sm:h-12" />
            </div>
          </div>
        ) : null}

        {/* Minimal Floating Logo (No Skip Button, No Bottom Bar) */}
        <div className="pointer-events-none fixed-none absolute top-0 left-0 z-40 px-5 pt-[max(1rem,env(safe-area-inset-top))] sm:px-8">
          <ClarifieldLogo
            variant={isLightStage ? "dark" : "light"}
            size="md"
          />
        </div>

        {/* Subtle borderless scroll cue only at very top, vanishes as soon as user scrolls */}
        {p < 0.03 ? (
          <div
            className="pointer-events-none absolute inset-x-0 bottom-6 z-30 flex justify-center text-white/85 transition-opacity"
            style={{ opacity: Math.max(0, 1 - p / 0.03) }}
          >
            <ArrowDown className="h-6 w-6 animate-bounce drop-shadow-md" aria-hidden="true" />
          </div>
        ) : null}
      </div>
    </section>
  );
}
