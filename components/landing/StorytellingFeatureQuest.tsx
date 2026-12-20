"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useInView } from "framer-motion";
import {
  ArrowUpRight,
  Compass,
  Download,
  MapPin,
  Mic,
  ShieldCheck,
  Sparkles,
  Users,
  Wallet,
  WifiOff,
} from "lucide-react";
import { EXPO_EASE, SNAPPY_EASE } from "@/components/ui/interactive-primitives";

interface StoryStageConfig {
  id: string;
  chapterTag: string;
  headline: string;
  serifEcho: string;
  summary: string;
  detailLine: string;
  bgClass: string;
  textClass: string;
  mutedClass: string;
  accentTextClass: string;
  dividerClass: string;
  ctaLabel: string;
  ctaHref: string;
  renderVisual: () => React.ReactNode;
}

/**
 * Reversible scroll-driven stage:
 * - Scrolls down into viewport zone -> expands smoothly open.
 * - Scrolls back up above the stage -> smoothly folds closed again.
 */
function ReversibleStoryStage({
  stage,
  index,
}: {
  stage: StoryStageConfig;
  index: number;
}) {
  const ref = useRef<HTMLElement | null>(null);
  const isOpen = useInView(ref, {
    once: false,
    amount: 0.28,
  });

  return (
    <section
      ref={ref}
      id={stage.id}
      className={`relative w-full transition-colors duration-500 ${stage.bgClass} ${stage.textClass}`}
    >
      <div className="mx-auto flex min-h-[76vh] max-w-[1320px] flex-col justify-center px-5 py-20 sm:px-8 sm:py-28">
        {/* Top chapter hairline — always visible as a calm anchor */}
        <div
          className={`flex items-center justify-between gap-4 border-b pb-5 ${stage.dividerClass}`}
        >
          <span className={`text-xs font-semibold tracking-wide ${stage.accentTextClass}`}>
            {stage.chapterTag}
          </span>
          <span className={`font-mono text-xs tabular-nums ${stage.mutedClass}`}>
            0{index + 1} / 05
          </span>
        </div>

        {/* Reversible Expand/Fold Container */}
        <motion.div
          initial={false}
          animate={
            isOpen
              ? {
                  opacity: 1,
                  y: 0,
                  scale: 1,
                }
              : {
                  opacity: 0.34,
                  y: 28,
                  scale: 0.982,
                }
          }
          transition={{ duration: 0.58, ease: EXPO_EASE }}
          className="mt-10 grid items-center gap-12 lg:grid-cols-12 lg:gap-16"
        >
          {/* Left Narrative Column (Clean, readable, unboxed) */}
          <div className="space-y-6 lg:col-span-6">
            <h2 className="font-display text-3xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl">
              {stage.headline}
              <span
                className={`font-editorial mt-1 block font-normal italic ${stage.accentTextClass}`}
              >
                {stage.serifEcho}
              </span>
            </h2>

            <p
              className={`max-w-xl text-[17px] leading-[1.72] sm:text-[18.5px] ${stage.mutedClass}`}
            >
              {stage.summary}
            </p>

            {/* Reversible secondary detail reveal */}
            <motion.div
              initial={false}
              animate={
                isOpen
                  ? { height: "auto", opacity: 1, marginTop: 20 }
                  : { height: 0, opacity: 0, marginTop: 0 }
              }
              transition={{ duration: 0.48, ease: SNAPPY_EASE }}
              className="overflow-hidden"
            >
              <p
                className={`border-l-2 pl-4 text-sm leading-relaxed sm:text-[15px] ${stage.dividerClass} ${stage.mutedClass}`}
              >
                {stage.detailLine}
              </p>

              <div className="pt-6">
                <Link
                  href={stage.ctaHref}
                  className={`inline-flex min-h-[48px] items-center gap-2 rounded-full px-6 text-sm font-bold transition-transform hover:-translate-y-0.5 ${
                    stage.bgClass.includes("0E281D") ||
                    stage.bgClass.includes("0F2231")
                      ? "bg-[#D4F257] text-[#0C261C]"
                      : "bg-[#0C261C] text-[#FAF7F0]"
                  }`}
                >
                  <span>{stage.ctaLabel}</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </motion.div>
          </div>

          {/* Right Visual Showcase — smoothly folds & expands on scroll */}
          <motion.div
            initial={false}
            animate={
              isOpen
                ? {
                    opacity: 1,
                    y: 0,
                    scale: 1,
                    clipPath: "inset(0% 0% 0% 0% round 28px)",
                  }
                : {
                    opacity: 0.18,
                    y: 36,
                    scale: 0.94,
                    clipPath: "inset(14% 4% 14% 4% round 28px)",
                  }
            }
            transition={{ duration: 0.65, ease: EXPO_EASE }}
            className="lg:col-span-6"
          >
            {stage.renderVisual()}
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

const STORY_STAGES: StoryStageConfig[] = [
  {
    id: "stage-design",
    chapterTag: "Mission design & AI survey",
    headline: "Start with one question.",
    serifEcho: "Let AI build the protocol.",
    summary:
      "Research organizations often spend weeks hiring travel teams and drafting fragile spreadsheets. On Clarifield, you draw the target commune on a map, describe your research goal, and generate modular questions linked straight to audio, photo, and GPS proof.",
    detailLine:
      "Every budget is funded into escrow upfront—cutting the 30–40% travel overhead usually lost before data collection even begins.",
    bgClass: "bg-[#FAF6EE]",
    textClass: "text-[#0C261C]",
    mutedClass: "text-[#0C261C]/78",
    accentTextClass: "text-[#0D7A5F]",
    dividerClass: "border-[#0C261C]/15",
    ctaLabel: "Open Organization & AI Architect",
    ctaHref: "/workspace/organization",
    renderVisual: () => (
      <div className="overflow-hidden rounded-[28px] bg-[#0C261C] p-7 text-[#FAF7F0] shadow-xl sm:p-9">
        <div className="flex items-center gap-2.5 text-sm font-semibold text-[#D4F257]">
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          <span>AI Survey Architect</span>
        </div>
        <p className="font-editorial mt-4 text-2xl italic leading-snug text-[#FAF7F0]">
          &ldquo;Assess landslide road cuts and cinnamon drying losses across
          Trà Dơn and Trà Leng hamlets.&rdquo;
        </p>
        <div className="mt-7 space-y-3 border-t border-white/12 pt-5 text-sm text-[#FAF7F0]/88">
          <div className="flex items-center justify-between gap-4">
            <span>Road passability check</span>
            <span className="font-mono text-xs text-[#7CECC5]">Photo + GPS</span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span>Local grower interview</span>
            <span className="font-mono text-xs text-[#7CECC5]">
              Dialect Audio
            </span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span>Honeypot control question</span>
            <span className="font-mono text-xs text-[#D4F257]">Embedded</span>
          </div>
        </div>
      </div>
    ),
  },
  {
    id: "stage-vetting",
    chapterTag: "Gatekeeper vetting",
    headline: "Trusted people who",
    serifEcho: "already live on the ridge.",
    summary:
      "Instead of flying strangers in with makeshift interpreters, Clarifield vets local Gatekeepers across ethics, informed consent (FPIC), regional dialects, and device hardware before matching them to your project.",
    detailLine:
      "Candidates take a reading, listening, and spoken dialect assessment—monitored for tab-switching—and build a verified Trust Score over time.",
    bgClass: "bg-[#E7F2EC]",
    textClass: "text-[#0C261C]",
    mutedClass: "text-[#0C261C]/78",
    accentTextClass: "text-[#176444]",
    dividerClass: "border-[#0C261C]/15",
    ctaLabel: "Try Dialect & Hardware Check",
    ctaHref: "/workspace/collector",
    renderVisual: () => (
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[28px] shadow-xl">
        <Image
          src="/images/highland-trail.jpg"
          alt="Sunlit earthen trail winding through cinnamon trees in the Central Highlands"
          fill
          sizes="(max-width: 1024px) 100vw, 560px"
          className="object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#071A12]/80 via-transparent to-transparent"
        />
        <div className="absolute right-6 bottom-6 left-6 flex flex-wrap items-end justify-between gap-3 text-[#FAF7F0]">
          <div>
            <p className="text-xs font-medium text-[#D4F257]">
              Local Gatekeeper Network
            </p>
            <p className="font-display text-xl font-extrabold sm:text-2xl">
              Nam Trà My · Quảng Nam
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-white">
            <Users className="h-4 w-4 text-[#D4F257]" aria-hidden="true" />
            Quảng Nam Highland &amp; Ca Dong
          </span>
        </div>
      </div>
    ),
  },
  {
    id: "stage-offline",
    chapterTag: "Offline capture & sync",
    headline: "Zero signal.",
    serifEcho: "Zero lost testimony.",
    summary:
      "Up in mountain hamlets three hours on foot from the nearest road, mobile coverage disappears. Field Scouts record real voice answers, take site photos, and lock device GPS completely offline—sealing each entry locally with SHA-256.",
    detailLine:
      "The moment the phone reconnects in town, every queued packet syncs quietly in the background without losing a single syllable.",
    bgClass: "bg-[#0E281D]",
    textClass: "text-[#F5F8F4]",
    mutedClass: "text-[#F5F8F4]/78",
    accentTextClass: "text-[#D4F257]",
    dividerClass: "border-white/15",
    ctaLabel: "Open Offline Capture Studio",
    ctaHref: "/workspace/collector",
    renderVisual: () => (
      <div className="space-y-6 rounded-[28px] bg-[#143527] p-7 shadow-2xl sm:p-9">
        <div className="flex items-center gap-3 text-sm font-semibold text-[#D4F257]">
          <WifiOff className="h-5 w-5" aria-hidden="true" />
          <span>Offline-First Field Queue</span>
        </div>
        <div className="space-y-5">
          <div className="flex items-start gap-4">
            <Mic
              className="mt-1 h-5 w-5 shrink-0 text-[#7CECC5]"
              aria-hidden="true"
            />
            <div>
              <p className="text-base font-bold text-white">
                Real voice interviews
              </p>
              <p className="mt-0.5 text-sm text-white/75">
                Live microphone recording in the respondent&apos;s own dialect.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <MapPin
              className="mt-1 h-5 w-5 shrink-0 text-[#7CECC5]"
              aria-hidden="true"
            />
            <div>
              <p className="text-base font-bold text-white">
                Hardware GPS &amp; geofence
              </p>
              <p className="mt-0.5 text-sm text-white/75">
                Automatically verifies if the device sits inside the mission
                area.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <Compass
              className="mt-1 h-5 w-5 shrink-0 text-[#D4F257]"
              aria-hidden="true"
            />
            <div>
              <p className="text-base font-bold text-white">
                Sealed SHA-256 queue
              </p>
              <p className="mt-0.5 text-sm text-white/75">
                Saved on-device and auto-uploaded when signal returns.
              </p>
            </div>
          </div>
        </div>
      </div>
    ),
  },
  {
    id: "stage-validation",
    chapterTag: "Cross-validation & heatmap",
    headline: "Checked by peers.",
    serifEcho: "Hard to fake.",
    summary:
      "Anonymized 30–45 second voice clips are routed to independent dialect validators in another location. Automated checks catch overlapping IPs, impossible travel speeds, and honeypot control mismatches before approval.",
    detailLine:
      "Organizations follow every sample on a live geographic heatmap—seeing clean coverage, borderline zones, and flagged outliers at a glance.",
    bgClass: "bg-[#0F2231]",
    textClass: "text-[#EEF5FA]",
    mutedClass: "text-[#EEF5FA]/78",
    accentTextClass: "text-[#6EE7EE]",
    dividerClass: "border-white/14",
    ctaLabel: "Open Validator & Geo-Heatmap",
    ctaHref: "/workspace/verifier",
    renderVisual: () => (
      <div className="overflow-hidden rounded-[28px] bg-[#163044] p-7 shadow-2xl sm:p-9">
        <div className="flex items-center justify-between text-sm font-semibold text-[#6EE7EE]">
          <span className="inline-flex items-center gap-2">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            Live Field Heatmap Preview
          </span>
          <span className="font-mono text-xs text-[#D4F257]">
            6 Corridors
          </span>
        </div>
        <svg
          viewBox="0 0 420 210"
          className="mt-6 h-48 w-full"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id="heatGreen" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#10B981" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="heatGold" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#D4F257" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#D4F257" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="heatRose" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FB7185" stopOpacity="0.62" />
              <stop offset="100%" stopColor="#FB7185" stopOpacity="0" />
            </radialGradient>
          </defs>
          <path
            d="M0 155 Q90 95 190 130 T420 110"
            fill="none"
            stroke="rgba(110,231,238,0.22)"
            strokeWidth="1.5"
          />
          <path
            d="M0 105 Q120 65 230 95 T420 60"
            fill="none"
            stroke="rgba(110,231,238,0.14)"
            strokeWidth="1.5"
          />
          <circle cx="118" cy="112" r="56" fill="url(#heatGreen)" />
          <circle cx="242" cy="88" r="46" fill="url(#heatGold)" />
          <circle cx="328" cy="128" r="34" fill="url(#heatRose)" />
          <circle cx="118" cy="112" r="5.5" fill="#34D399" />
          <circle cx="242" cy="88" r="5.5" fill="#D4F257" />
          <circle cx="328" cy="128" r="5.5" fill="#FB7185" />
          <text
            x="118"
            y="140"
            textAnchor="middle"
            fill="#E2E8F0"
            fontSize="11"
            fontFamily="monospace"
          >
            Trà Dơn · Clear
          </text>
          <text
            x="242"
            y="62"
            textAnchor="middle"
            fill="#E2E8F0"
            fontSize="11"
            fontFamily="monospace"
          >
            Mekong · Active
          </text>
          <text
            x="328"
            y="156"
            textAnchor="middle"
            fill="#FECDD3"
            fontSize="11"
            fontFamily="monospace"
          >
            Flagged
          </text>
        </svg>
      </div>
    ),
  },
  {
    id: "stage-settlement",
    chapterTag: "Escrow & evidence packs",
    headline: "Verified today.",
    serifEcho: "Paid directly and ready to publish.",
    summary:
      "Once a sample passes cross-validation, locked escrow funds settle straight to the collector's wallet in local currency—raising their Trust Score and building a lasting track record for future work.",
    detailLine:
      "Research teams export clean CSV tables, JSON ledgers, or complete ZIP evidence packs containing every coordinate, transcript, and SHA-256 checksum.",
    bgClass: "bg-[#F7ECE1]",
    textClass: "text-[#261610]",
    mutedClass: "text-[#261610]/78",
    accentTextClass: "text-[#B84623]",
    dividerClass: "border-[#261610]/15",
    ctaLabel: "Explore Live Ledger & Exports",
    ctaHref: "/workspace/organization",
    renderVisual: () => (
      <div className="space-y-6 rounded-[28px] bg-[#FFFDF9] p-7 text-[#261610] shadow-xl sm:p-9">
        <div className="flex items-center justify-between text-sm font-semibold text-[#B84623]">
          <span className="inline-flex items-center gap-2">
            <Wallet className="h-5 w-5" aria-hidden="true" />
            Direct Escrow Settlement
          </span>
          <span className="text-emerald-700">Paid</span>
        </div>
        <div>
          <p className="font-display text-4xl font-extrabold tracking-tight text-[#0C261C] sm:text-5xl">
            457,560 VND
          </p>
          <p className="mt-1.5 text-sm text-[#261610]/70">
            Sample EVD-VN-9104 · Nam Trà My pilot payout
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-5 border-t border-[#261610]/12 pt-5 text-sm font-semibold text-[#0C261C]">
          <span className="inline-flex items-center gap-1.5">
            <Download className="h-4 w-4 text-[#B84623]" aria-hidden="true" />
            CSV Export
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Download className="h-4 w-4 text-emerald-700" aria-hidden="true" />
            Evidence Pack (.ZIP)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-[#0C261C]" aria-hidden="true" />
            SHA-256 Manifest
          </span>
        </div>
      </div>
    ),
  },
];

export function StorytellingFeatureQuest() {
  return (
    <div id="journey" className="relative">
      {STORY_STAGES.map((stage, index) => (
        <ReversibleStoryStage key={stage.id} stage={stage} index={index} />
      ))}
    </div>
  );
}
