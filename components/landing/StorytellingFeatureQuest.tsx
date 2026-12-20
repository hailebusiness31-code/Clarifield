"use client";

import React, { useRef } from "react";
import { motion, useInView } from "framer-motion";
import {
  ArrowUpRight,
  Camera,
  CheckCircle2,
  Download,
  FileKey2,
  Lock,
  MapPin,
  Mic,
  Radio,
  ShieldAlert,
  ShieldCheck,
  Wallet,
  WifiOff,
} from "lucide-react";
import { useClarifield } from "@/lib/clarifield-context";
import type { ClarifieldRole } from "@/lib/clarifield-types";
import { EXPO_EASE, SNAPPY_EASE } from "@/components/ui/interactive-primitives";

interface AnnotationItem {
  id: string;
  label: string;
  note: string;
  /** Y anchor in SVG viewBox (0..100) connecting straight to the blueprint field */
  fromY: number;
  toY: number;
}

interface StoryStepConfig {
  id: string;
  stepNum: string;
  phase: "I" | "II" | "III";
  roleLabel: string;
  roleTarget: ClarifieldRole;
  title: string;
  serifEcho: string;
  whyItMatters: string;
  surfaceClass: string;
  inkClass: string;
  mutedClass: string;
  accentClass: string;
  arrowStroke: string;
  lineClass: string;
  blueprint: React.ReactNode;
  annotations: [AnnotationItem, AnnotationItem, AnnotationItem];
  ctaLabel: string;
}

function CurvedCalloutArrows({
  annotations,
  stroke,
  isOpen,
  idPrefix,
}: {
  annotations: [AnnotationItem, AnnotationItem, AnnotationItem];
  stroke: string;
  isOpen: boolean;
  idPrefix: string;
}) {
  const markerId = `arrow-${idPrefix}`;
  return (
    <svg
      viewBox="0 0 92 300"
      className="pointer-events-none hidden h-full w-16 shrink-0 overflow-visible lg:block xl:w-20"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <marker
          id={markerId}
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill={stroke} />
        </marker>
      </defs>
      {annotations.map((ann, idx) => {
        const yStart = ann.fromY * 3;
        const yEnd = ann.toY * 3;
        const c1x = 40;
        const c2x = 52;
        return (
          <motion.path
            key={ann.id}
            d={`M 88 ${yStart} C ${c1x} ${yStart}, ${c2x} ${yEnd}, 6 ${yEnd}`}
            fill="none"
            stroke={stroke}
            strokeWidth="1.9"
            strokeDasharray={idx === 1 ? "5 4" : undefined}
            markerEnd={`url(#${markerId})`}
            initial={false}
            animate={{
              pathLength: isOpen ? 1 : 0,
              opacity: isOpen ? 0.92 : 0,
            }}
            transition={{
              duration: 0.65,
              delay: isOpen ? 0.14 + idx * 0.12 : 0,
              ease: EXPO_EASE,
            }}
          />
        );
      })}
    </svg>
  );
}

function ReversibleAnnotatedStep({ step }: { step: StoryStepConfig }) {
  const { openAuthModal, currentUser } = useClarifield();
  const ref = useRef<HTMLElement | null>(null);
  const isOpen = useInView(ref, {
    once: false,
    amount: 0.2,
  });

  const handleEnterRole = () => {
    openAuthModal(currentUser?.role ?? step.roleTarget);
  };

  return (
    <section
      ref={ref}
      id={step.id}
      className={`relative w-full transition-colors duration-500 ${step.surfaceClass} ${step.inkClass}`}
    >
      <div className="mx-auto max-w-[1320px] px-5 py-16 sm:px-8 sm:py-24">
        {/* Top open hairline chapter bar */}
        <div
          className={`flex flex-wrap items-center justify-between gap-3 border-b pb-4 ${step.lineClass}`}
        >
          <div className="flex items-center gap-3">
            <span
              className={`font-mono text-xs font-bold tracking-wider ${step.accentClass}`}
            >
              STEP {step.stepNum} / 10
            </span>
            <span className={`text-xs opacity-40`} aria-hidden="true">
              ·
            </span>
            <span className={`text-xs font-semibold ${step.mutedClass}`}>
              {step.roleLabel}
            </span>
          </div>
          <span className={`font-mono text-[11px] uppercase tracking-wider ${step.mutedClass}`}>
            Phase {step.phase}
          </span>
        </div>

        {/* Heading + concise founder rationale (unboxed) */}
        <motion.div
          initial={false}
          animate={
            isOpen
              ? { opacity: 1, y: 0 }
              : { opacity: 0.36, y: 20 }
          }
          transition={{ duration: 0.52, ease: EXPO_EASE }}
          className="mt-8 grid items-end gap-6 lg:grid-cols-12"
        >
          <div className="lg:col-span-7">
            <h2 className="font-display text-3xl font-extrabold leading-[1.06] tracking-tight sm:text-5xl">
              {step.title}{" "}
              <span
                className={`font-editorial block font-normal italic sm:inline ${step.accentClass}`}
              >
                {step.serifEcho}
              </span>
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className={`text-[15.5px] leading-[1.68] ${step.mutedClass}`}>
              {step.whyItMatters}
            </p>
          </div>
        </motion.div>

        {/* Interactive Annotated Blueprint + Curved SVG Arrows + Margin Notes */}
        <motion.div
          initial={false}
          animate={
            isOpen
              ? { height: "auto", opacity: 1, marginTop: 40 }
              : { height: 0, opacity: 0, marginTop: 0 }
          }
          transition={{ duration: 0.55, ease: SNAPPY_EASE }}
          className="overflow-hidden"
        >
          <div className="flex flex-col items-stretch gap-8 pb-4 lg:flex-row lg:items-center lg:gap-0">
            {/* Left: Open architectural blueprint (hairline lines, zero clunky shadows) */}
            <div className="min-w-0 flex-1">{step.blueprint}</div>

            {/* Center: Curved SVG directional arrows pointing directly to blueprint fields */}
            <div className="hidden self-stretch lg:flex lg:items-center">
              <CurvedCalloutArrows
                annotations={step.annotations}
                stroke={step.arrowStroke}
                isOpen={isOpen}
                idPrefix={step.id}
              />
            </div>

            {/* Right: 3 Clean Borderless Margin Callouts */}
            <div className="flex flex-col justify-between gap-5 lg:w-[320px] lg:shrink-0 lg:gap-7">
              {step.annotations.map((ann, idx) => (
                <motion.div
                  key={ann.id}
                  initial={false}
                  animate={
                    isOpen
                      ? { opacity: 1, x: 0 }
                      : { opacity: 0, x: 16 }
                  }
                  transition={{
                    duration: 0.45,
                    delay: isOpen ? 0.18 + idx * 0.1 : 0,
                    ease: EXPO_EASE,
                  }}
                  className={`border-l-2 pl-4 lg:border-l-0 lg:pl-0`}
                  style={{ borderColor: step.arrowStroke }}
                >
                  <p
                    className={`font-mono text-[10px] font-bold uppercase tracking-wider ${step.accentClass}`}
                  >
                    ↳ {ann.label}
                  </p>
                  <p
                    className={`mt-1 text-[13.5px] leading-relaxed ${step.mutedClass}`}
                  >
                    {ann.note}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between gap-4 border-t pt-5 border-current/10">
            <span className={`font-mono text-[11px] ${step.mutedClass}`}>
              Scroll down to follow the live data packet →
            </span>
            <button
              type="button"
              onClick={handleEnterRole}
              className={`inline-flex min-h-[42px] items-center gap-2 text-xs font-bold underline underline-offset-4 transition-opacity hover:opacity-75 cursor-pointer ${step.accentClass}`}
            >
              <span>{step.ctaLabel}</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

const STORY_STEPS: StoryStepConfig[] = [
  /* ===================== PHASE I — ORGANIZATION ===================== */
  {
    id: "step-01",
    stepNum: "01",
    phase: "I",
    roleLabel: "Phase I · Research Organization",
    roleTarget: "organization",
    title: "Frame the study",
    serifEcho: "& stratified quotas.",
    whyItMatters:
      "Serious fieldwork never begins with a blank survey. Define your sampling strategy, target sample N, and commune-level quotas so every demographic group is represented without selection bias.",
    surfaceClass: "bg-[#FAF8F3]",
    inkClass: "text-[#0C261C]",
    mutedClass: "text-[#0C261C]/72",
    accentClass: "text-[#0D7A5F]",
    arrowStroke: "#0D7A5F",
    lineClass: "border-[#0C261C]/14",
    ctaLabel: "Try Studio after sign-in",
    blueprint: (
      <div className="space-y-5 border-y-2 border-[#0C261C] py-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#0D7A5F]">
            Protocol Draft · Nam Trà My, Quảng Nam
          </span>
          <span className="font-mono text-xs text-[#0C261C]/60">IRB-VN-2026-041</span>
        </div>
        <div className="border-b border-[#0C261C]/15 pb-3">
          <div className="font-mono text-[10px] uppercase text-[#0C261C]/50">
            Research Objective
          </div>
          <p className="font-editorial mt-1 text-xl italic text-[#0C261C] sm:text-2xl">
            &ldquo;Measure monsoon landslide access cuts and cinnamon drying
            losses across Trà Dơn &amp; Trà Leng hamlets.&rdquo;
          </p>
        </div>
        <div className="grid grid-cols-2 gap-6 border-b border-[#0C261C]/15 pb-4 sm:grid-cols-3">
          <div>
            <div className="font-mono text-[10px] uppercase text-[#0C261C]/50">
              Sampling Method
            </div>
            <p className="mt-0.5 text-sm font-bold">Stratified Quota</p>
          </div>
          <div>
            <div className="font-mono text-[10px] uppercase text-[#0C261C]/50">
              Target Sample (N)
            </div>
            <p className="font-display mt-0.5 text-2xl font-extrabold text-[#0D7A5F]">
              120 households
            </p>
          </div>
          <div>
            <div className="font-mono text-[10px] uppercase text-[#0C261C]/50">
              Strata Balance
            </div>
            <p className="mt-0.5 text-sm font-semibold">60 / 60 · ≥40% women</p>
          </div>
        </div>
        <p className="text-xs leading-relaxed text-[#0C261C]/72">
          <strong className="text-[#0C261C]">Inclusion:</strong> Adult farmers
          (≥18) harvesting ≥2 seasons ·{" "}
          <strong className="text-[#0C261C]">Exclusion:</strong> Lowland
          intermediaries or missing consent.
        </p>
      </div>
    ),
    annotations: [
      {
        id: "s1-a1",
        label: "Hypothesis & corridor",
        note: "Pinpoints the exact research question and commune so local scouts match geography and dialect automatically.",
        fromY: 18,
        toY: 28,
      },
      {
        id: "s1-a2",
        label: "Sampling method & N",
        note: "Locks target N=120 before funding so escrow covers the exact statistical power your paper or ESG report needs.",
        fromY: 50,
        toY: 58,
      },
      {
        id: "s1-a3",
        label: "Strata & eligibility rules",
        note: "Prevents convenience sampling near town roads by enforcing remote-hamlet and gender quotas upfront.",
        fromY: 82,
        toY: 84,
      },
    ],
  },
  {
    id: "step-02",
    stepNum: "02",
    phase: "I",
    roleLabel: "Phase I · Research Organization",
    roleTarget: "organization",
    title: "Build the questionnaire",
    serifEcho: "& honeypot controls.",
    whyItMatters:
      "Researchers don't want messy text dumps. Map every question straight to a Stata/R variable name, attach audio/photo/GPS requirements, enforce numeric min–max bounds, and hide a honeypot trap.",
    surfaceClass: "bg-[#EEF4F0]",
    inkClass: "text-[#0C261C]",
    mutedClass: "text-[#0C261C]/74",
    accentClass: "text-[#0B6A4D]",
    arrowStroke: "#0B6A4D",
    lineClass: "border-[#0C261C]/14",
    ctaLabel: "Open Questionnaire Builder",
    blueprint: (
      <div className="divide-y divide-[#0C261C]/15 border-y-2 border-[#0C261C]">
        <div className="flex flex-wrap items-center justify-between gap-2 py-4">
          <div>
            <span className="font-mono text-xs font-bold text-[#0D7A5F]">
              cinnamon_loss_pct
            </span>
            <p className="mt-0.5 text-sm font-semibold">
              Estimated share of cinnamon bark molded during drying
            </p>
          </div>
          <span className="font-mono text-xs text-[#0C261C]/70">
            NUMERIC · 0–100%
          </span>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 py-4">
          <div>
            <span className="font-mono text-xs font-bold text-[#0D7A5F]">
              elder_priority_audio
            </span>
            <p className="mt-0.5 text-sm font-semibold">
              Local dialect voice testimony on trader access &amp; stream cuts
            </p>
          </div>
          <span className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold text-[#0C261C]">
            <Mic className="h-3.5 w-3.5 text-[#0D7A5F]" aria-hidden="true" />
            audio
            <Camera className="h-3.5 w-3.5 text-[#0D7A5F]" aria-hidden="true" />
            photo
            <MapPin className="h-3.5 w-3.5 text-[#0D7A5F]" aria-hidden="true" />
            gps
          </span>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 bg-amber-100/55 px-3 py-4">
          <div>
            <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-amber-900">
              <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
              hp_cold_chain_check · HONEYPOT
            </span>
            <p className="mt-0.5 text-sm font-medium text-amber-950">
              &ldquo;Does a daily sea-container truck reach this steep ridge?&rdquo;
            </p>
          </div>
          <span className="font-mono text-[10px] font-bold uppercase text-amber-900">
            Expect: No
          </span>
        </div>
      </div>
    ),
    annotations: [
      {
        id: "s2-a1",
        label: "varName & numeric bounds",
        note: "Exports cleanly as a Stata/R column (`var_cinnamon_loss_pct`) and flags impossible outliers like 420% instantly.",
        fromY: 18,
        toY: 20,
      },
      {
        id: "s2-a2",
        label: "Multi-modal proof locks",
        note: "Requires voice, photo, or GPS right on the question where self-report alone can be fabricated.",
        fromY: 50,
        toY: 50,
      },
      {
        id: "s2-a3",
        label: "Embedded honeypot trap",
        note: "Catches desk-filled fabrications automatically—any mismatch raises risk score and freezes escrow.",
        fromY: 82,
        toY: 82,
      },
    ],
  },
  {
    id: "step-03",
    stepNum: "03",
    phase: "I",
    roleLabel: "Phase I · Research Organization",
    roleTarget: "organization",
    title: "Set field conditions",
    serifEcho: "& FPIC ethics.",
    whyItMatters:
      "Data credibility depends on who collects it, where they stand, and whether communities gave informed consent. Configure geofence precision, required dialects, and your IRB consent script.",
    surfaceClass: "bg-[#FAF8F3]",
    inkClass: "text-[#0C261C]",
    mutedClass: "text-[#0C261C]/72",
    accentClass: "text-[#B45309]",
    arrowStroke: "#B45309",
    lineClass: "border-[#0C261C]/14",
    ctaLabel: "Configure Protocol Rules",
    blueprint: (
      <div className="space-y-5 border-y-2 border-[#0C261C]/80 py-6">
        <div className="grid grid-cols-2 gap-6 border-b border-[#0C261C]/12 pb-4 sm:grid-cols-3">
          <div>
            <div className="font-mono text-[10px] uppercase text-[#0C261C]/50">
              GPS Geofence
            </div>
            <p className="mt-0.5 font-mono text-lg font-extrabold text-[#B45309]">
              ±250 m radius
            </p>
          </div>
          <div>
            <div className="font-mono text-[10px] uppercase text-[#0C261C]/50">
              Scout Dialect
            </div>
            <p className="mt-0.5 text-sm font-bold">Quảng Nam / Ca Dong</p>
          </div>
          <div>
            <div className="font-mono text-[10px] uppercase text-[#0C261C]/50">
              Min Trust Score
            </div>
            <p className="mt-0.5 font-mono text-lg font-extrabold">≥ 70 / 100</p>
          </div>
        </div>
        <div className="border-l-2 border-[#B45309] pl-4">
          <div className="font-mono text-[10px] font-bold uppercase text-[#B45309]">
            Mandatory FPIC Consent Script (Read Before Q1)
          </div>
          <p className="font-editorial mt-1.5 text-base italic leading-relaxed text-[#0C261C]/85">
            &ldquo;Ghi âm và tọa độ chỉ dùng ẩn danh cho nghiên cứu khoa học;
            anh/chị có thể dừng bất cứ lúc nào và rút dữ liệu trong 90
            ngày.&rdquo;
          </p>
        </div>
      </div>
    ),
    annotations: [
      {
        id: "s3-a1",
        label: "Haversine geofence radius",
        note: "Compares live device GPS against the commune target pin in meters so remote spoofing cannot slip through.",
        fromY: 20,
        toY: 24,
      },
      {
        id: "s3-a2",
        label: "Dialect & Trust Score gate",
        note: "Restricts mission dispatch to vetted local gatekeepers who actually speak the respondent's dialect.",
        fromY: 50,
        toY: 32,
      },
      {
        id: "s3-a3",
        label: "IRB / FPIC consent script",
        note: "Displayed before Q1 on every scout device with a cryptographic witness timestamp and 90-day revocation window.",
        fromY: 80,
        toY: 74,
      },
    ],
  },
  {
    id: "step-04",
    stepNum: "04",
    phase: "I",
    roleLabel: "Phase I · Research Organization",
    roleTarget: "organization",
    title: "Fund escrow",
    serifEcho: "& publish project LIVE.",
    whyItMatters:
      "Transparency keeps scouts motivated and budgets predictable. Lock the itemized USD-to-VND budget in escrow, then flip the study LIVE so it broadcasts instantly to qualified scouts across Vietnam.",
    surfaceClass: "bg-[#0B2219]",
    inkClass: "text-[#F5F8F4]",
    mutedClass: "text-[#F5F8F4]/76",
    accentClass: "text-[#D4F257]",
    arrowStroke: "#D4F257",
    lineClass: "border-white/15",
    ctaLabel: "Launch a Live Study",
    blueprint: (
      <div className="space-y-4 border-y border-white/20 py-6 font-mono text-sm">
        <div className="flex items-center justify-between border-b border-white/12 pb-3">
          <span className="text-white/75">Scout bounty (120 × $14 USD)</span>
          <span className="font-bold text-white">355,880 VND / packet</span>
        </div>
        <div className="flex items-center justify-between border-b border-white/12 pb-3">
          <span className="text-white/75">Verifier stipend (20%) + fee (3.5%)</span>
          <span className="text-[#7CECC5]">+$3.29 / packet</span>
        </div>
        <div className="flex items-baseline justify-between border-b border-white/12 pb-4">
          <span className="text-xs uppercase tracking-wider text-white/65">
            Locked Escrow Vault Total
          </span>
          <span className="font-display text-3xl font-extrabold text-[#D4F257]">
            $2,087 USD
          </span>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <span className="inline-flex items-center gap-2 text-xs font-bold text-[#7CECC5]">
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            ESCROW FUNDED &amp; PROTECTED
          </span>
          <span className="inline-flex items-center gap-2 rounded-full bg-[#D4F257] px-4 py-1.5 text-xs font-extrabold text-[#0C261C]">
            <Radio className="h-3.5 w-3.5" aria-hidden="true" />
            LIVE ON SCOUT BOARD
          </span>
        </div>
      </div>
    ),
    annotations: [
      {
        id: "s4-a1",
        label: "Direct VND bounty",
        note: "Scouts see exact take-home VND upfront—no hidden agency cuts or multi-month reimbursement delays.",
        fromY: 16,
        toY: 16,
      },
      {
        id: "s4-a2",
        label: "All-in escrow lock",
        note: "Includes independent verifier stipends and audit fees. Unapproved or rejected packets stay safely refundable.",
        fromY: 50,
        toY: 48,
      },
      {
        id: "s4-a3",
        label: "Publish LIVE switch",
        note: "Only after funding & publishing does the study appear in Vietnam Field Scouts' Mission Board for discovery.",
        fromY: 82,
        toY: 84,
      },
    ],
  },

  /* ===================== PHASE II — FIELD SCOUT ===================== */
  {
    id: "step-05",
    stepNum: "05",
    phase: "II",
    roleLabel: "Phase II · 100 Local Scouts across Vietnam",
    roleTarget: "collector",
    title: "Scouts discover",
    serifEcho: "& pass briefing gate.",
    whyItMatters:
      "Once a study goes LIVE, scouts in Sơn La, Nam Trà My, Đắk Lắk, or Mekong Delta find it filtered by their province and dialect. Before unlocking capture, they pass a tab-monitored protocol check.",
    surfaceClass: "bg-[#F3EEE3]",
    inkClass: "text-[#0C261C]",
    mutedClass: "text-[#0C261C]/74",
    accentClass: "text-[#166534]",
    arrowStroke: "#166534",
    lineClass: "border-[#0C261C]/14",
    ctaLabel: "Open Vietnam Scout Board",
    blueprint: (
      <div className="space-y-4 border-y-2 border-[#0E241B] py-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-xs font-bold text-[#166534]">
            ● LIVE · Nam Trà My · Quảng Nam Highland
          </span>
          <span className="font-mono text-sm font-extrabold text-[#0C261C]">
            355,880 VND / valid sample
          </span>
        </div>
        <p className="font-display text-xl font-extrabold">
          Trà Dơn &amp; Trà Leng Landslide &amp; Cinnamon Study
        </p>
        <div className="flex flex-wrap items-center justify-between gap-3 border-y border-[#0C261C]/14 py-3 text-xs">
          <span className="font-semibold text-amber-900">
            Tab-switch integrity monitor: 0 warnings
          </span>
          <span className="font-mono text-[#0C261C]/65">3 / 3 Briefing passed</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-xs text-[#0C261C]/65">
            Quota remaining: 120 / 120 slots
          </span>
          <span className="rounded-full bg-[#0E241B] px-4 py-1.5 text-xs font-bold text-[#D4F257]">
            Claim Quota Slot →
          </span>
        </div>
      </div>
    ),
    annotations: [
      {
        id: "s5-a1",
        label: "Corridor & dialect match",
        note: "Scouts only discover live studies matching their operating province, spoken language, and minimum Trust Score.",
        fromY: 18,
        toY: 18,
      },
      {
        id: "s5-a2",
        label: "Anti-tab-switch check",
        note: "Monitors browser visibility during the dialect & FPIC briefing quiz—logging switches transparently for reviewers.",
        fromY: 50,
        toY: 56,
      },
      {
        id: "s5-a3",
        label: "Claim mission quota",
        note: "Reserves real quota capacity inside the study and opens the dynamic mobile-first Capture Runner.",
        fromY: 82,
        toY: 84,
      },
    ],
  },
  {
    id: "step-06",
    stepNum: "06",
    phase: "II",
    roleLabel: "Phase II · 100 Local Scouts across Vietnam",
    roleTarget: "collector",
    title: "Capture consent",
    serifEcho: "& dynamic answers.",
    whyItMatters:
      "Ethics come first on every interview. Scouts confirm FPIC consent before Q1 unlocks, then tap through the exact variable schema authored by the researcher—complete with live range warnings.",
    surfaceClass: "bg-[#FAF8F3]",
    inkClass: "text-[#0C261C]",
    mutedClass: "text-[#0C261C]/72",
    accentClass: "text-[#0D7A5F]",
    arrowStroke: "#0D7A5F",
    lineClass: "border-[#0C261C]/14",
    ctaLabel: "Open Capture Runner",
    blueprint: (
      <div className="space-y-4 border-y-2 border-[#0C261C] py-6">
        <div className="flex items-center justify-between border-b border-[#0C261C]/12 pb-3 text-xs">
          <span className="inline-flex items-center gap-1.5 font-bold text-[#0D7A5F]">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            FPIC Voice Consent Confirmed · Stratum: Remote Hamlet
          </span>
          <span className="font-mono text-[#0C261C]/60">RESP-TD-014</span>
        </div>
        <div className="space-y-2 border-b border-[#0C261C]/12 pb-4">
          <span className="font-mono text-[10px] font-bold uppercase text-[#0D7A5F]">
            Q1 · road_access_tier (SINGLE_CHOICE)
          </span>
          <div className="flex flex-wrap gap-2 text-xs font-semibold">
            <span className="rounded-full border border-[#0C261C]/20 px-3 py-1 opacity-60">
              Motorbike passable
            </span>
            <span className="rounded-full bg-[#0C261C] px-3 py-1 text-[#D4F257]">
              Foot trail only (landslide)
            </span>
          </div>
        </div>
        <div className="flex items-baseline justify-between gap-4">
          <div>
            <span className="font-mono text-[10px] font-bold uppercase text-[#0D7A5F]">
              Q2 · cinnamon_loss_pct (0–100%)
            </span>
            <p className="font-display mt-0.5 text-2xl font-extrabold">28%</p>
          </div>
          <span className="font-mono text-[11px] font-semibold text-emerald-700">
            ✓ Within valid bounds
          </span>
        </div>
      </div>
    ),
    annotations: [
      {
        id: "s6-a1",
        label: "Mandatory FPIC gate",
        note: "Without recorded verbal or digital-mark consent and respondent stratum, the survey runner will not proceed.",
        fromY: 18,
        toY: 18,
      },
      {
        id: "s6-a2",
        label: "Dynamic question renderer",
        note: "Automatically renders Single/Multi-Choice, Likert 1–5, Numeric, Open Dialect, and Photo questions from the study schema.",
        fromY: 50,
        toY: 50,
      },
      {
        id: "s6-a3",
        label: "Live plausibility guard",
        note: "Instant numeric range checks stop typo spikes at the source before they ever pollute your CSV.",
        fromY: 82,
        toY: 82,
      },
    ],
  },
  {
    id: "step-07",
    stepNum: "07",
    phase: "II",
    roleLabel: "Phase II · 100 Local Scouts across Vietnam",
    roleTarget: "collector",
    title: "Seal sensor proof",
    serifEcho: "& survive zero signal.",
    whyItMatters:
      "When mountain ridges drop to zero bars, fieldwork shouldn't stop. Live mic recordings, real photo file hashes, and hardware GPS lock into a client-side SHA-256 packet queued offline for automatic sync.",
    surfaceClass: "bg-[#0E241B]",
    inkClass: "text-[#F5F8F4]",
    mutedClass: "text-[#F5F8F4]/76",
    accentClass: "text-[#7CECC5]",
    arrowStroke: "#7CECC5",
    lineClass: "border-white/15",
    ctaLabel: "Test Mic, GPS & Offline Vault",
    blueprint: (
      <div className="space-y-4 border-y border-white/20 py-6">
        <div className="flex items-center justify-between gap-4 border-b border-white/12 pb-3">
          <span className="inline-flex items-center gap-2 text-xs font-bold text-[#7CECC5]">
            <Mic className="h-4 w-4" aria-hidden="true" />
            48kHz Live Mic / Audio Upload
          </span>
          <div className="flex h-6 items-center gap-1" aria-hidden="true">
            {[0.3, 0.7, 0.95, 0.55, 0.8, 1, 0.45, 0.75, 0.4, 0.85, 0.5, 0.65].map(
              (h, i) => (
                <span
                  key={i}
                  className="w-1.5 rounded-full bg-[#D4F257]"
                  style={{ height: `${Math.round(h * 100)}%` }}
                />
              )
            )}
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/12 pb-3 font-mono text-xs">
          <span className="inline-flex items-center gap-1.5 text-white">
            <MapPin className="h-3.5 w-3.5 text-[#7CECC5]" aria-hidden="true" />
            15.0528°N, 108.0819°E · ±3.2m
          </span>
          <span className="text-[#D4F257]">INSIDE (78m offset)</span>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
          <span className="inline-flex items-center gap-1.5 text-white/85">
            <WifiOff className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
            Offline Vault · SHA-256 Sealed
          </span>
          <span className="inline-flex items-center gap-1.5 text-[#7CECC5]">
            <FileKey2 className="h-3.5 w-3.5" aria-hidden="true" />
            Auto-syncs when online
          </span>
        </div>
      </div>
    ),
    annotations: [
      {
        id: "s7-a1",
        label: "Real mic & photo bytes",
        note: "Captures real MediaRecorder audio plus uploaded image SHA-256 digests so every media file stays tamper-evident.",
        fromY: 18,
        toY: 18,
      },
      {
        id: "s7-a2",
        label: "Live GNSS offset math",
        note: "Measures exact distance (m) from the commune target center and flags borderline or outside-zone entries.",
        fromY: 50,
        toY: 50,
      },
      {
        id: "s7-a3",
        label: "Zero-signal offline vault",
        note: "Persists sealed packets locally during field treks and automatically dispatches them to Verifiers upon reconnection.",
        fromY: 82,
        toY: 82,
      },
    ],
  },

  /* ===================== PHASE III — VERIFIER & SETTLEMENT ===================== */
  {
    id: "step-08",
    stepNum: "08",
    phase: "III",
    roleLabel: "Phase III · Automated Pre-Audit",
    roleTarget: "verifier",
    title: "Screen for fraud",
    serifEcho: "& duplicate hashes.",
    whyItMatters:
      "Before a human verifier spends time reading, automated screening inspects photo hash collisions, numeric outliers, honeypot control results, and GPS distance to assign a deterministic 0–100 Risk Score.",
    surfaceClass: "bg-[#0C1720]",
    inkClass: "text-[#EAF2F7]",
    mutedClass: "text-[#EAF2F7]/74",
    accentClass: "text-[#6EE7EE]",
    arrowStroke: "#6EE7EE",
    lineClass: "border-white/14",
    ctaLabel: "Open Pre-Audit Queue",
    blueprint: (
      <div className="divide-y divide-white/12 border-y border-white/20 font-mono text-xs">
        <div className="flex items-center justify-between py-4">
          <span className="text-white/75">Photo SHA-256 collision check</span>
          <span className="font-bold text-emerald-400">UNIQUE (0 duplicates)</span>
        </div>
        <div className="flex items-center justify-between py-4">
          <span className="text-white/75">Honeypot benchmark (`hp_cold_chain`)</span>
          <span className="font-bold text-emerald-400">PASSED</span>
        </div>
        <div className="flex items-baseline justify-between py-4">
          <span className="text-white/75">Computed Triage Risk Score</span>
          <span className="font-display text-3xl font-extrabold text-[#6EE7EE]">
            08 / 100 · LOW
          </span>
        </div>
      </div>
    ),
    annotations: [
      {
        id: "s8-a1",
        label: "Hash & velocity checks",
        note: "Flags recycled photos across packets or impossible jumps between GPS coordinates immediately.",
        fromY: 18,
        toY: 18,
      },
      {
        id: "s8-a2",
        label: "Automated honeypot verdict",
        note: "Compares submitted control answers against ground-truth benchmarks without revealing the trap to the scout.",
        fromY: 50,
        toY: 50,
      },
      {
        id: "s8-a3",
        label: "Deterministic Risk Score",
        note: "Routes Low-risk packets to fast review, Medium to specialist review, and High-risk straight to quarantine hold.",
        fromY: 82,
        toY: 82,
      },
    ],
  },
  {
    id: "step-09",
    stepNum: "09",
    phase: "III",
    roleLabel: "Phase III · 20 Independent Verifiers",
    roleTarget: "verifier",
    title: "Blind peer review",
    serifEcho: "& 5-point rubric.",
    whyItMatters:
      "Data Verifiers operate in a dedicated split-pane forensic workbench—cross-checking dialect audio, photo, and variables blind, scoring 5 quality criteria, and deciding to approve, request re-collection, or reject.",
    surfaceClass: "bg-[#EDF2F6]",
    inkClass: "text-[#0C1720]",
    mutedClass: "text-[#0C1720]/74",
    accentClass: "text-[#0E7490]",
    arrowStroke: "#0E7490",
    lineClass: "border-[#0C1720]/15",
    ctaLabel: "Open Verifier Workbench",
    blueprint: (
      <div className="space-y-4 border-y-2 border-[#0C1720] py-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#0C1720]/14 pb-3 text-xs">
          <span className="font-mono font-bold">
            Audio vs Transcript · Quảng Nam Highland
          </span>
          <span className="font-mono text-[#0E7490]">94% semantic match</span>
        </div>
        <div className="grid grid-cols-2 gap-x-6 gap-y-2 border-b border-[#0C1720]/14 pb-4 text-xs sm:grid-cols-3">
          <div>Protocol: <strong>5 / 5</strong></div>
          <div>Dialect: <strong>5 / 5</strong></div>
          <div>Visual/GPS: <strong>5 / 5</strong></div>
          <div>FPIC Ethics: <strong>5 / 5</strong></div>
          <div>Plausibility: <strong>4 / 5</strong></div>
          <div className="font-mono font-extrabold text-[#0E7490]">
            Score: 96%
          </div>
        </div>
        <div className="flex flex-wrap gap-2 text-xs font-bold">
          <span className="rounded-full bg-[#0D7A5F] px-3.5 py-1.5 text-white">
            Approve &amp; Pay VND
          </span>
          <span className="rounded-full border border-amber-500/50 bg-amber-50 px-3.5 py-1.5 text-amber-900">
            Request Re-collect
          </span>
          <span className="rounded-full border border-rose-400/50 bg-rose-50 px-3.5 py-1.5 text-rose-800">
            Reject &amp; Freeze
          </span>
        </div>
      </div>
    ),
    annotations: [
      {
        id: "s9-a1",
        label: "Audio & visual cross-check",
        note: "Verifiers hear the actual spoken recording alongside the submitted variable table and site photo.",
        fromY: 18,
        toY: 18,
      },
      {
        id: "s9-a2",
        label: "5-criteria quality rubric",
        note: "Quantifies observation quality (0–100%) inside the final exported dataset so analysts can weight or filter rigorously.",
        fromY: 50,
        toY: 48,
      },
      {
        id: "s9-a3",
        label: "3-way remediation actions",
        note: "Incomplete outdoor evidence goes back to the scout for re-collection while escrow stays protected.",
        fromY: 82,
        toY: 84,
      },
    ],
  },
  {
    id: "step-10",
    stepNum: "10",
    phase: "III",
    roleLabel: "Phase III · Escrow Settlement & Publication",
    roleTarget: "organization",
    title: "Instant VND payout",
    serifEcho: "& Stata/R codebook.",
    whyItMatters:
      "The moment a packet is approved, the Scout's VND wallet is credited and ready to withdraw—while the Organization downloads wide-format CSV data, a Methodology Codebook, and a checksummed ZIP bundle.",
    surfaceClass: "bg-[#F7ECE1]",
    inkClass: "text-[#261610]",
    mutedClass: "text-[#261610]/76",
    accentClass: "text-[#B84623]",
    arrowStroke: "#B84623",
    lineClass: "border-[#261610]/15",
    ctaLabel: "Sign in to run the full flow",
    blueprint: (
      <div className="space-y-4 border-y-2 border-[#261610] py-6">
        <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-[#261610]/14 pb-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#B84623]">
              <Wallet className="h-4 w-4" aria-hidden="true" />
              Scout Wallet Credited Instantly
            </span>
            <p className="font-display mt-1 text-3xl font-extrabold text-[#0C261C] sm:text-4xl">
              +355,880 VND
            </p>
          </div>
          <span className="inline-flex items-center gap-1 font-mono text-xs font-bold text-emerald-800">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            SETTLED · REF 0x9F2A…4B
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-5 pt-1 text-xs font-bold text-[#0C261C]">
          <span className="inline-flex items-center gap-1.5">
            <Download className="h-4 w-4 text-[#B84623]" aria-hidden="true" />
            Wide Dataset (.CSV)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Download className="h-4 w-4 text-[#0D7A5F]" aria-hidden="true" />
            Codebook (.MD)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Download className="h-4 w-4 text-[#0C261C]" aria-hidden="true" />
            Evidence Pack (.ZIP)
          </span>
        </div>
      </div>
    ),
    annotations: [
      {
        id: "s10-a1",
        label: "Direct VND wallet credit",
        note: "Scouts withdraw settled earnings directly to bank/VietQR and build a verified Trust Score for higher-paying studies.",
        fromY: 22,
        toY: 28,
      },
      {
        id: "s10-a2",
        label: "Immutable settlement hash",
        note: "Links sponsor escrow release, verifier rubric score, and packet SHA-256 into one auditable trail.",
        fromY: 50,
        toY: 38,
      },
      {
        id: "s10-a3",
        label: "Research-ready exports",
        note: "Wide `var_*` CSV opens cleanly in Excel, Stata, or R alongside a full Methodology & Variable Codebook.",
        fromY: 82,
        toY: 82,
      },
    ],
  },
];

export function StorytellingFeatureQuest() {
  return (
    <div id="journey" className="relative">
      {/* Calm Phase Jump Navigation Bar */}
      <div className="sticky top-[72px] z-30 border-b border-[#0C261C]/12 bg-[#FAF8F3]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-4 overflow-x-auto px-5 py-3 text-xs font-semibold sm:px-8">
          <div className="flex items-center gap-6 whitespace-nowrap">
            <a
              href="#step-01"
              className="text-[#0C261C]/75 transition-colors hover:text-[#0D7A5F]"
            >
              Phase I · Design &amp; Go-Live (01–04)
            </a>
            <a
              href="#step-05"
              className="text-[#0C261C]/75 transition-colors hover:text-[#0D7A5F]"
            >
              Phase II · Scout Capture (05–07)
            </a>
            <a
              href="#step-08"
              className="text-[#0C261C]/75 transition-colors hover:text-[#0D7A5F]"
            >
              Phase III · Verify &amp; Payout (08–10)
            </a>
          </div>
          <span className="hidden font-mono text-[10px] uppercase tracking-wider text-[#0D7A5F] md:inline">
            Scroll ↓ to expand · ↑ to fold
          </span>
        </div>
      </div>

      {STORY_STEPS.map((step) => (
        <ReversibleAnnotatedStep key={step.id} step={step} />
      ))}
    </div>
  );
}
