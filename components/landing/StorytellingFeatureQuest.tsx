"use client";

import React, { useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
  useTransform,
} from "framer-motion";
import {
  ArrowUpRight,
  Camera,
  CheckCircle2,
  Download,
  FileArchive,
  FileSpreadsheet,
  FileText,
  Globe2,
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
import { EXPO_EASE } from "@/components/ui/interactive-primitives";

const ACT_ONE_STEPS = [
  {
    idx: 0,
    num: "01",
    tag: "Sampling & Quotas",
    title: "Frame the study before writing a single question.",
    body: "Choose Stratified Quota, Cluster Random, Purposive, or Panel sampling. Balance targets across Southeast Asia and global frontier corridors—so data never suffers from roadside convenience bias.",
  },
  {
    idx: 1,
    num: "02",
    tag: "Stata / R Schema & Honeypots",
    title: "Author typed variables & embed hidden truth traps.",
    body: "Map every prompt straight to a snake_case variable (`peat_water_table_cm`, `farmgate_price_php`), set numeric min–max bounds, attach required audio/photo/GPS proof, and hide a honeypot benchmark inside the flow.",
  },
  {
    idx: 2,
    num: "03",
    tag: "Geofence & FPIC Ethics",
    title: "Enforce spatial boundaries & local consent scripts.",
    body: "Define commune Haversine geofence radius (±m), required regional dialect, minimum Scout Trust Score, and the mandatory IRB consent script displayed before Q1 ever unlocks.",
  },
] as const;

const CORRIDOR_QUOTAS = [
  { label: "Mekong Delta, VN", pct: 86, currency: "VND", color: "#0D7A5F" },
  { label: "West Kalimantan, ID", pct: 74, currency: "IDR", color: "#15803D" },
  { label: "Mindanao, PH", pct: 68, currency: "PHP", color: "#0E7490" },
  { label: "Chiang Mai, TH", pct: 58, currency: "THB", color: "#B45309" },
  { label: "Rift Valley, KE", pct: 52, currency: "KES", color: "#0C261C" },
] as const;

const BROADCAST_HUBS = [
  { code: "VN", city: "Mekong & Highlands", fx: "VND", x: 515, y: 120 },
  { code: "ID", city: "Kalimantan", fx: "IDR", x: 540, y: 195 },
  { code: "PH", city: "Mindanao", fx: "PHP", x: 645, y: 140 },
  { code: "TH", city: "Chiang Mai", fx: "THB", x: 430, y: 108 },
  { code: "KE", city: "Rift Valley", fx: "KES", x: 185, y: 175 },
  { code: "PE", city: "Cusco", fx: "PEN", x: 95, y: 112 },
] as const;

const RUBRIC_BARS = [
  { label: "Protocol", score: 5, pct: 100, color: "#0E7490" },
  { label: "Dialect", score: 5, pct: 100, color: "#0D7A5F" },
  { label: "Spatial/GPS", score: 5, pct: 100, color: "#15803D" },
  { label: "FPIC Ethics", score: 5, pct: 100, color: "#0C1720" },
  { label: "Plausibility", score: 4, pct: 80, color: "#B45309" },
] as const;

export function StorytellingFeatureQuest() {
  const { openAuthModal, currentUser } = useClarifield();

  // ACT I — Sticky Split Stage (Steps 01–03) synced purely with GPU scroll progress
  const actOneRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress: actOneProgress } = useScroll({
    target: actOneRef,
    offset: ["start start", "end end"],
  });
  const [activeProtocolIdx, setActiveProtocolIdx] = useState<0 | 1 | 2>(0);
  useMotionValueEvent(actOneProgress, "change", (latest) => {
    const next: 0 | 1 | 2 = latest < 0.34 ? 0 : latest < 0.68 ? 1 : 2;
    setActiveProtocolIdx((prev) => (prev === next ? prev : next));
  });

  // ACT II — Geodesic Go-Live Parallax (Step 04)
  const actTwoRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress: actTwoProgress } = useScroll({
    target: actTwoRef,
    offset: ["start end", "end start"],
  });
  const arcScale = useTransform(actTwoProgress, [0.1, 0.55], [0.92, 1]);
  const arcY = useTransform(actTwoProgress, [0, 1], [32, -28]);

  // ACT III — Angled Field-Pass Settle (Steps 05–06)
  const actThreeRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress: actThreeProgress } = useScroll({
    target: actThreeRef,
    offset: ["start end", "end start"],
  });
  const cardTiltLeft = useTransform(actThreeProgress, [0.1, 0.55], [-2.4, 0]);
  const cardTiltRight = useTransform(actThreeProgress, [0.15, 0.6], [2.4, 0]);

  return (
    <div id="journey" className="relative">
      {/* Sticky Minimal Phase Anchor Bar */}
      <div className="sticky top-[72px] z-30 border-b border-[#0C261C]/10 bg-[#FAF8F3]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-4 overflow-x-auto px-5 py-3 text-xs font-semibold sm:px-8">
          <div className="flex items-center gap-6 whitespace-nowrap">
            <a href="#act-design" className="text-[#0C261C]/75 hover:text-[#0D7A5F]">
              Act I · Design (01–03)
            </a>
            <a href="#act-golive" className="text-[#0C261C]/75 hover:text-[#0D7A5F]">
              Act II · Go-Live (04)
            </a>
            <a href="#act-field" className="text-[#0C261C]/75 hover:text-[#0D7A5F]">
              Act III · Field Capture (05–07)
            </a>
            <a href="#act-audit" className="text-[#0C261C]/75 hover:text-[#0D7A5F]">
              Act IV · Audit &amp; Payout (08–10)
            </a>
          </div>
          <span className="hidden items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[#0D7A5F] md:inline-flex">
            <Globe2 className="h-3.5 w-3.5" aria-hidden="true" />
            SEA &amp; Global Corridors
          </span>
        </div>
      </div>

      {/* =================================================================
          ACT I — STICKY SPLIT ARCHITECTURAL DESK (STEPS 01–03)
          Smooth GPU-only crossfade; zero height-collapse jitter!
          ================================================================= */}
      <section
        id="act-design"
        ref={actOneRef}
        className="relative bg-[#FAF8F3] text-[#0C261C]"
      >
        <div className="mx-auto grid max-w-[1320px] gap-12 px-5 py-20 sm:px-8 lg:grid-cols-12 lg:gap-16 lg:py-28">
          {/* Left Flowing Narrative Steps */}
          <div className="space-y-24 lg:col-span-5 lg:py-8">
            {ACT_ONE_STEPS.map((step) => {
              const isCurrent = activeProtocolIdx === step.idx;
              return (
                <motion.article
                  key={step.num}
                  onViewportEnter={() => setActiveProtocolIdx(step.idx)}
                  viewport={{ amount: 0.55 }}
                  animate={{
                    opacity: isCurrent ? 1 : 0.42,
                    x: isCurrent ? 0 : -6,
                  }}
                  transition={{ duration: 0.4, ease: EXPO_EASE }}
                  className="space-y-3 border-l-2 pl-6 transition-colors"
                  style={{
                    borderColor: isCurrent ? "#0D7A5F" : "rgba(12,38,28,0.14)",
                  }}
                >
                  <div className="flex items-baseline gap-3">
                    <span className="font-display text-4xl font-extrabold text-[#0D7A5F] sm:text-5xl">
                      {step.num}
                    </span>
                    <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#0C261C]/65">
                      {step.tag}
                    </span>
                  </div>
                  <h2 className="font-display text-2xl font-extrabold leading-tight sm:text-3xl">
                    {step.title}
                  </h2>
                  <p className="text-[15.5px] leading-[1.7] text-[#0C261C]/75">
                    {step.body}
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveProtocolIdx(step.idx)}
                    className="font-mono text-[11px] font-bold text-[#0D7A5F] underline underline-offset-4 lg:hidden cursor-pointer"
                  >
                    Inspect Step {step.num} specimen →
                  </button>
                </motion.article>
              );
            })}
          </div>

          {/* Right Sticky Morphing Protocol Specimen Canvas */}
          <div className="lg:col-span-7">
            <div className="lg:sticky lg:top-32">
              <div className="flex items-center justify-between border-b border-[#0C261C]/15 pb-3 font-mono text-[11px]">
                <span className="font-bold text-[#0D7A5F]">
                  LIVE PROTOCOL SPECIMEN · STEP 0{activeProtocolIdx + 1}
                </span>
                <div className="flex gap-2">
                  {([0, 1, 2] as const).map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setActiveProtocolIdx(n)}
                      className={`h-7 rounded-full px-3 text-[10px] font-bold transition-colors cursor-pointer ${
                        activeProtocolIdx === n
                          ? "bg-[#0C261C] text-[#D4F257]"
                          : "text-[#0C261C]/55 hover:text-[#0C261C]"
                      }`}
                    >
                      0{n + 1}
                    </button>
                  ))}
                </div>
              </div>

              <div className="relative mt-6 min-h-[340px]">
                <AnimatePresence mode="wait">
                  {activeProtocolIdx === 0 && (
                    <motion.div
                      key="spec-01"
                      initial={{ opacity: 0, y: 18, scale: 0.985 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -14, scale: 0.985 }}
                      transition={{ duration: 0.35, ease: EXPO_EASE }}
                      className="space-y-6"
                    >
                      <div>
                        <p className="font-editorial text-2xl italic text-[#0C261C] sm:text-3xl">
                          &ldquo;Multi-country peatland, salinity &amp; smallholder
                          resilience wave — N = 600.&rdquo;
                        </p>
                        <p className="mt-2 font-mono text-xs text-[#0C261C]/60">
                          STRATIFIED_QUOTA · ≥40% women-led plots · IRB-SEA-2026-07
                        </p>
                      </div>

                      <div className="space-y-3.5 border-t border-[#0C261C]/12 pt-5">
                        {CORRIDOR_QUOTAS.map((c, idx) => (
                          <div key={c.label} className="space-y-1.5">
                            <div className="flex items-center justify-between text-xs font-semibold">
                              <span>{c.label}</span>
                              <span className="font-mono text-[#0C261C]/65">
                                {c.pct}% target · {c.currency}
                              </span>
                            </div>
                            <div className="h-2.5 overflow-hidden rounded-full bg-[#0C261C]/8">
                              <motion.div
                                initial={{ scaleX: 0 }}
                                animate={{ scaleX: c.pct / 100 }}
                                transition={{
                                  duration: 0.65,
                                  delay: idx * 0.06,
                                  ease: EXPO_EASE,
                                }}
                                style={{
                                  backgroundColor: c.color,
                                  transformOrigin: "left",
                                }}
                                className="h-full rounded-full"
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}

                  {activeProtocolIdx === 1 && (
                    <motion.div
                      key="spec-02"
                      initial={{ opacity: 0, y: 18, scale: 0.985 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -14, scale: 0.985 }}
                      transition={{ duration: 0.35, ease: EXPO_EASE }}
                      className="divide-y divide-[#0C261C]/14 border-y-2 border-[#0C261C]"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 py-5">
                        <div>
                          <span className="font-mono text-xs font-bold text-[#0D7A5F]">
                            var_peat_water_table_cm
                          </span>
                          <p className="mt-0.5 text-sm font-semibold">
                            Dipwell water-table depth below peat surface
                          </p>
                        </div>
                        <span className="font-mono text-xs font-semibold text-[#0C261C]/70">
                          NUMERIC [-10..180 cm]
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2 py-5">
                        <div>
                          <span className="font-mono text-xs font-bold text-[#0D7A5F]">
                            var_steward_voice_note
                          </span>
                          <p className="mt-0.5 text-sm font-semibold">
                            Native dialect reflection on fire &amp; monsoon risk
                          </p>
                        </div>
                        <span className="inline-flex items-center gap-2 font-mono text-[11px] font-bold">
                          <Mic className="h-3.5 w-3.5 text-[#0D7A5F]" aria-hidden="true" />
                          audio
                          <Camera className="h-3.5 w-3.5 text-[#0D7A5F]" aria-hidden="true" />
                          photo
                          <MapPin className="h-3.5 w-3.5 text-[#0D7A5F]" aria-hidden="true" />
                          gps
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2 bg-amber-100/70 px-4 py-5">
                        <div>
                          <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-amber-950">
                            <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                            hp_biome_control · HIDDEN HONEYPOT
                          </span>
                          <p className="mt-0.5 text-sm font-medium text-amber-950">
                            Mismatch against local biome benchmark freezes payout
                            automatically.
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {activeProtocolIdx === 2 && (
                    <motion.div
                      key="spec-03"
                      initial={{ opacity: 0, y: 18, scale: 0.985 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -14, scale: 0.985 }}
                      transition={{ duration: 0.35, ease: EXPO_EASE }}
                      className="grid gap-6 sm:grid-cols-12 sm:items-center"
                    >
                      {/* Pulsing Radar Geofence Visual */}
                      <div className="flex items-center justify-center sm:col-span-5">
                        <svg viewBox="0 0 220 220" className="h-52 w-52" aria-hidden="true">
                          <circle cx="110" cy="110" r="96" fill="none" stroke="rgba(13,122,95,0.2)" strokeDasharray="5 5" />
                          <motion.circle
                            cx="110"
                            cy="110"
                            r="68"
                            fill="rgba(13,122,95,0.1)"
                            stroke="#0D7A5F"
                            strokeWidth="2"
                            animate={{ scale: [0.92, 1.06, 0.92], opacity: [0.6, 1, 0.6] }}
                            transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
                            style={{ transformOrigin: "110px 110px" }}
                          />
                          <circle cx="110" cy="110" r="7" fill="#0C261C" />
                          <circle cx="136" cy="90" r="5" fill="#10B981" />
                          <text x="110" y="206" textAnchor="middle" fill="#0C261C" fontFamily="monospace" fontSize="11" fontWeight="700">
                            ±150m GEOFENCE LOCK
                          </text>
                        </svg>
                      </div>

                      {/* Focused single curved SVG pointer into FPIC Ethics */}
                      <div className="space-y-4 border-l-2 border-[#B45309] pl-5 sm:col-span-7">
                        <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#B45309]">
                          ↳ Mandatory Before Q1 Unlocks
                        </p>
                        <p className="font-editorial text-xl italic leading-relaxed text-[#0C261C]">
                          &ldquo;Bahasa Indonesia · Cebuano · Vietnamese · Swahili —
                          spoken voluntary consent sealed with a 90-day revocation
                          window.&rdquo;
                        </p>
                        <p className="font-mono text-xs text-[#0C261C]/65">
                          Min Trust Score: ≥72/100 · Dialect Match Required
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================
          ACT II — FULL-BLEED GEODESIC ESCROW GO-LIVE BROADCAST (STEP 04)
          ================================================================= */}
      <section
        id="act-golive"
        ref={actTwoRef}
        className="relative overflow-hidden bg-[#071E16] py-24 text-[#F5F8F4] sm:py-32"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(212,242,87,0.12),transparent_60%)]"
        />
        <div className="relative z-10 mx-auto max-w-[1320px] px-5 sm:px-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 font-mono text-xs font-bold text-[#D4F257]">
                <Radio className="h-4 w-4 animate-pulse" aria-hidden="true" />
                STEP 04 · ESCROW LOCK &amp; GLOBAL GO-LIVE
              </span>
              <h2 className="font-display mt-3 text-3xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl">
                One click publishes live{" "}
                <span className="font-editorial font-normal italic text-[#7CECC5]">
                  across six currencies.
                </span>
              </h2>
            </div>

            <div className="text-left lg:text-right">
              <div className="font-mono text-[10px] uppercase tracking-widest text-white/60">
                Sample Multi-Country Vault Lock
              </div>
              <div className="font-display text-4xl font-extrabold text-[#D4F257] sm:text-5xl">
                $12,400 USD
              </div>
              <div className="inline-flex items-center gap-1.5 font-mono text-xs text-[#7CECC5]">
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                Scout bounty + 20% verifier stipend + 3.5% fee
              </div>
            </div>
          </div>

          {/* Animated Geodesic Broadcast Map Strip */}
          <motion.div
            style={{ scale: arcScale, y: arcY }}
            className="mt-12 overflow-hidden border-y border-white/15 py-6"
          >
            <svg viewBox="0 0 760 250" className="h-[220px] w-full sm:h-[260px]" aria-hidden="true">
              {/* Origin Singapore / Research Hub */}
              <circle cx="380" cy="185" r="9" fill="#D4F257" />
              <text x="380" y="218" textAnchor="middle" fill="#D4F257" fontFamily="monospace" fontSize="11" fontWeight="700">
                ESCROW HUB · LIVE DISPATCH
              </text>

              {BROADCAST_HUBS.map((hub, idx) => (
                <g key={hub.code}>
                  <motion.path
                    d={`M 380 185 Q ${(380 + hub.x) / 2} ${Math.min(hub.y, 185) - 52} ${hub.x} ${hub.y}`}
                    fill="none"
                    stroke={idx < 4 ? "#D4F257" : "#6EE7EE"}
                    strokeWidth="2"
                    strokeOpacity="0.82"
                    initial={{ pathLength: 0 }}
                    whileInView={{ pathLength: 1 }}
                    viewport={{ once: false, amount: 0.2 }}
                    transition={{ duration: 0.9, delay: idx * 0.1, ease: EXPO_EASE }}
                  />
                  <circle cx={hub.x} cy={hub.y} r="6" fill={idx < 4 ? "#7CECC5" : "#6EE7EE"} />
                  <text x={hub.x} y={hub.y - 14} textAnchor="middle" fill="#F8FAFC" fontFamily="monospace" fontSize="10.5" fontWeight="700">
                    {hub.city} ({hub.fx})
                  </text>
                </g>
              ))}
            </svg>
          </motion.div>
        </div>
      </section>

      {/* =================================================================
          ACT III — ASYMMETRIC FIELD DISPATCH & OFFLINE VAULT (STEPS 05–07)
          ================================================================= */}
      <section
        id="act-field"
        ref={actThreeRef}
        className="bg-[#F3EEE3] py-20 text-[#0C261C] sm:py-28"
      >
        <div className="mx-auto max-w-[1320px] space-y-16 px-5 sm:px-8">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-bold uppercase tracking-widest text-[#166534]">
              Act III · Field Scout Experience (Steps 05–07)
            </p>
            <h2 className="font-display mt-2 text-3xl font-extrabold leading-tight sm:text-5xl">
              Built for muddy trails,{" "}
              <span className="font-editorial font-normal italic text-[#0D7A5F]">
                not office Wi-Fi.
              </span>
            </h2>
          </div>

          <div className="grid gap-10 lg:grid-cols-2">
            {/* Step 05 — Tilted Field Dispatch Pass settling flat on scroll */}
            <motion.article
              style={{ rotate: cardTiltLeft }}
              className="flex flex-col justify-between space-y-6 rounded-3xl bg-white p-7 shadow-lg sm:p-9"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between font-mono text-xs">
                  <span className="font-bold text-[#166534]">STEP 05 · DISCOVER</span>
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 font-bold text-emerald-900">
                    ● LIVE
                  </span>
                </div>
                <h3 className="font-display text-2xl font-extrabold">
                  Briefing quiz with tab-focus monitor
                </h3>
                <p className="text-sm leading-relaxed text-[#0C261C]/72">
                  Scouts across Vietnam, Indonesia, the Philippines, and Kenya
                  match by dialect and province—passing a tab-monitored FPIC
                  check to claim real quota slots.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#0C261C]/12 pt-4 font-mono text-xs">
                <span className="text-[#0C261C]/65">Focus Monitor: 0 tab leaves</span>
                <span className="font-extrabold text-[#0E241B]">
                  VND · IDR · PHP · THB
                </span>
              </div>
            </motion.article>

            {/* Step 06 — FPIC Consent Shutter physically sliding open */}
            <motion.article
              style={{ rotate: cardTiltRight }}
              className="flex flex-col justify-between space-y-6 rounded-3xl bg-[#0C261C] p-7 text-[#FAF7F0] shadow-lg sm:p-9"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between font-mono text-xs">
                  <span className="font-bold text-[#D4F257]">STEP 06 · CONSENT GATE</span>
                  <CheckCircle2 className="h-4 w-4 text-[#7CECC5]" aria-hidden="true" />
                </div>
                <h3 className="font-display text-2xl font-extrabold">
                  FPIC unlocks the dynamic form
                </h3>
                <p className="text-sm leading-relaxed text-white/75">
                  Q1 remains locked until respondent consent and quota stratum
                  are confirmed. Numeric inputs catch impossible outliers right
                  on-screen during the interview.
                </p>
              </div>

              <motion.div
                initial={{ clipPath: "inset(0 100% 0 0)" }}
                whileInView={{ clipPath: "inset(0 0% 0 0)" }}
                viewport={{ once: false, amount: 0.35 }}
                transition={{ duration: 0.75, ease: EXPO_EASE }}
                className="flex items-center justify-between border-t border-white/15 pt-4 font-mono text-xs text-[#7CECC5]"
              >
                <span>✓ FPIC Sealed · Stratum Locked</span>
                <span className="text-[#D4F257]">Q1–Q5 Active</span>
              </motion.div>
            </motion.article>
          </div>

          {/* Step 07 — Full-width Offline Vault Dark Cutaway */}
          <motion.div
            initial={{ opacity: 0.35, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.25 }}
            transition={{ duration: 0.55, ease: EXPO_EASE }}
            className="grid items-center gap-8 rounded-3xl bg-[#0E241B] p-8 text-[#F5F8F4] sm:p-11 lg:grid-cols-12"
          >
            <div className="space-y-3 lg:col-span-5">
              <span className="inline-flex items-center gap-2 font-mono text-xs font-bold text-amber-300">
                <WifiOff className="h-4 w-4" aria-hidden="true" />
                STEP 07 · OFFLINE VAULT &amp; SENSORS
              </span>
              <h3 className="font-display text-2xl font-extrabold sm:text-3xl">
                45s voice cap, image SHA-256 &amp; zero-signal queue.
              </h3>
              <p className="text-sm leading-relaxed text-white/75">
                Real microphone clips use lightweight session blobs with a
                45-second cap so browsers never overflow storage—while photo
                hashes and GPS seal locally and auto-sync the instant signal
                returns.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-3 lg:col-span-7">
              <div className="border-t border-[#7CECC5]/40 pt-3 font-mono text-xs">
                <Mic className="mb-2 h-4 w-4 text-[#7CECC5]" aria-hidden="true" />
                <div className="font-bold text-white">32kbps Live Mic</div>
                <div className="mt-1 text-white/60">Auto-stop 45s · SHA-256</div>
              </div>
              <div className="border-t border-[#D4F257]/40 pt-3 font-mono text-xs">
                <Camera className="mb-2 h-4 w-4 text-[#D4F257]" aria-hidden="true" />
                <div className="font-bold text-white">EXIF Photo Bytes</div>
                <div className="mt-1 text-white/60">Compressed + hashed</div>
              </div>
              <div className="border-t border-cyan-300/40 pt-3 font-mono text-xs">
                <MapPin className="mb-2 h-4 w-4 text-[#6EE7EE]" aria-hidden="true" />
                <div className="font-bold text-white">Haversine GNSS</div>
                <div className="mt-1 text-white/60">±m offset verified</div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* =================================================================
          ACT IV — LASER FORENSIC SCANNER, RUBRIC EQUALIZER & FINALE (08–10)
          ================================================================= */}
      <section id="act-audit" className="bg-[#0C1720] py-20 text-[#EAF2F7] sm:py-28">
        <div className="mx-auto max-w-[1320px] space-y-16 px-5 sm:px-8">
          {/* Step 08 — Laser Forensic Scanner */}
          <div className="relative overflow-hidden border-y border-white/15 py-10">
            <motion.div
              aria-hidden="true"
              animate={{ x: ["-10%", "110%"] }}
              transition={{ duration: 3.4, repeat: Infinity, ease: "linear" }}
              className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-transparent via-[#6EE7EE]/18 to-transparent"
            />
            <div className="relative z-10 grid items-center gap-6 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <span className="font-mono text-xs font-bold text-[#6EE7EE]">
                  STEP 08 · AUTOMATED PRE-AUDIT
                </span>
                <h2 className="font-display mt-2 text-3xl font-extrabold">
                  Catch spoofs before humans read a line.
                </h2>
              </div>
              <dl className="grid grid-cols-3 gap-6 font-mono text-xs lg:col-span-7">
                <div>
                  <dt className="text-white/55">PHOTO HASH</dt>
                  <dd className="mt-1 font-bold text-emerald-400">UNIQUE</dd>
                </div>
                <div>
                  <dt className="text-white/55">HONEYPOT</dt>
                  <dd className="mt-1 font-bold text-emerald-400">PASSED</dd>
                </div>
                <div>
                  <dt className="text-white/55">RISK SCORE</dt>
                  <dd className="mt-1 text-lg font-extrabold text-[#6EE7EE]">
                    06 / 100
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          {/* Step 09 — 5-Axis Methodological Rubric Equalizer */}
          <div className="grid items-end gap-12 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-5">
              <span className="font-mono text-xs font-bold text-[#D4F257]">
                STEP 09 · BLIND 5-POINT VERIFIER RUBRIC
              </span>
              <h2 className="font-display text-3xl font-extrabold sm:text-4xl">
                Quantified quality,{" "}
                <span className="font-editorial font-normal italic text-[#6EE7EE]">
                  scored to 96%.
                </span>
              </h2>
              <p className="text-sm leading-relaxed text-white/75">
                Independent specialists review audio, photo, and variables blind.
                Approve to release escrow, request re-collection with clear
                remediation notes, or freeze fraud instantly.
              </p>
              <div className="flex flex-wrap gap-2.5 pt-2 text-xs font-bold">
                <span className="rounded-full bg-[#0D7A5F] px-4 py-1.5 text-white">
                  Approve &amp; Pay
                </span>
                <span className="rounded-full border border-amber-400/60 px-4 py-1.5 text-amber-200">
                  Request Re-collect
                </span>
                <span className="rounded-full border border-rose-400/60 px-4 py-1.5 text-rose-200">
                  Freeze Escrow
                </span>
              </div>
            </div>

            <div className="flex h-48 items-end justify-between gap-3 border-b border-white/20 pb-3 sm:gap-5 lg:col-span-7">
              {RUBRIC_BARS.map((bar, idx) => (
                <div
                  key={bar.label}
                  className="flex h-full flex-1 flex-col items-center justify-end gap-2"
                >
                  <span className="font-mono text-[11px] font-bold text-white">
                    {bar.score}/5
                  </span>
                  <motion.div
                    initial={{ scaleY: 0 }}
                    whileInView={{ scaleY: bar.pct / 100 }}
                    viewport={{ once: false, amount: 0.3 }}
                    transition={{
                      duration: 0.65,
                      delay: idx * 0.08,
                      ease: EXPO_EASE,
                    }}
                    style={{
                      transformOrigin: "bottom",
                      backgroundColor: bar.color === "#0C1720" ? "#6EE7EE" : bar.color,
                    }}
                    className="h-32 w-full rounded-t-xl"
                  />
                  <span className="truncate font-mono text-[10px] text-white/70">
                    {bar.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Step 10 — Multi-Currency Settlement & Research Export Climax */}
      <section className="bg-[#F7ECE1] py-20 text-[#261610] sm:py-28">
        <div className="mx-auto grid max-w-[1320px] items-center gap-12 px-5 sm:px-8 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-6">
            <span className="inline-flex items-center gap-2 font-mono text-xs font-bold text-[#B84623]">
              <Wallet className="h-4 w-4" aria-hidden="true" />
              STEP 10 · SETTLEMENT &amp; EXPORTS
            </span>
            <h2 className="font-display text-3xl font-extrabold leading-[1.06] sm:text-5xl">
              Scouts paid locally.{" "}
              <span className="font-editorial block font-normal italic text-[#0D7A5F]">
                Datasets ready for Stata &amp; R.
              </span>
            </h2>
            <p className="max-w-lg text-[15.5px] leading-relaxed text-[#261610]/76">
              Approved submissions credit wallets in{" "}
              <strong>VND, IDR, PHP, THB, KES, INR, PEN, or MXN</strong>{" "}
              immediately—while research teams export wide-format CSV tables,
              full Methodology Codebooks, and checksummed ZIP bundles.
            </p>
            <button
              type="button"
              onClick={() => openAuthModal(currentUser?.role ?? "organization")}
              className="inline-flex min-h-[52px] items-center gap-2 rounded-full bg-[#0C261C] px-7 text-sm font-bold text-[#D4F257] transition-transform hover:-translate-y-0.5 cursor-pointer"
            >
              <span>
                {currentUser
                  ? "Enter Live Workspace"
                  : "Sign in to launch your first study"}
              </span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Fanned Export Stack */}
          <div className="grid gap-4 sm:grid-cols-3 lg:col-span-6">
            <motion.div
              whileHover={{ y: -6, rotate: -1 }}
              className="space-y-3 rounded-2xl bg-white p-5 shadow-md"
            >
              <FileSpreadsheet className="h-6 w-6 text-[#0D7A5F]" aria-hidden="true" />
              <div className="font-display text-lg font-extrabold">Wide .CSV</div>
              <p className="text-xs text-[#261610]/70">
                Every `var_*` question column + rubric % + GPS + SHA-256.
              </p>
            </motion.div>

            <motion.div
              whileHover={{ y: -6, rotate: 0 }}
              className="space-y-3 rounded-2xl bg-[#0C261C] p-5 text-[#FAF7F0] shadow-md"
            >
              <FileText className="h-6 w-6 text-[#D4F257]" aria-hidden="true" />
              <div className="font-display text-lg font-extrabold">Codebook .MD</div>
              <p className="text-xs text-white/75">
                Sampling rules, IRB ID, FPIC script &amp; variable dictionary.
              </p>
            </motion.div>

            <motion.div
              whileHover={{ y: -6, rotate: 1 }}
              className="space-y-3 rounded-2xl bg-[#B84623] p-5 text-white shadow-md"
            >
              <FileArchive className="h-6 w-6 text-[#FDE68A]" aria-hidden="true" />
              <div className="font-display text-lg font-extrabold">Pack .ZIP</div>
              <p className="text-xs text-white/85">
                CSV + Codebook + SHA-256 manifest + per-packet JSON proofs.
              </p>
            </motion.div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#261610]/14 pt-6 font-mono text-xs text-[#261610]/70 lg:col-span-12">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-[#0D7A5F]" aria-hidden="true" />
              End-to-end cryptographic provenance · Zero mock records
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Download className="h-4 w-4 text-[#B84623]" aria-hidden="true" />
              VND · IDR · PHP · THB · KES · INR · PEN · MXN
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
