"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  Copy,
  FileKey2,
  Lock,
  MapPin,
  Mic,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Unlock,
  Wallet,
} from "lucide-react";
import { useClarifield } from "@/lib/clarifield-context";
import { FIELD_REGIONS, getRegionById } from "@/lib/clarifield-seed";
import type { RegionId, StoryChapterIndex } from "@/lib/clarifield-types";
import {
  ArcPathConnector,
  Highlight,
  KineticActionButton,
  NumberPopIn,
  SNAPPY_EASE,
  ShutterReveal,
  TextStateButton,
} from "@/components/ui/interactive-primitives";

const QUEST_CORRIDORS: readonly RegionId[] = [
  "mekong-vietnam",
  "cusco-peru",
  "rift-valley-kenya",
];

const CHAPTER_LABELS: ReadonlyArray<{
  index: StoryChapterIndex;
  title: string;
}> = [
  { index: 1, title: "Protocol" },
  { index: 2, title: "Capture" },
  { index: 3, title: "AI Triage" },
  { index: 4, title: "Escrow" },
];

const WAVE_HEIGHTS = [
  0.34, 0.78, 0.56, 0.94, 0.62, 0.88, 0.45, 0.96, 0.68, 0.52, 0.82, 0.4,
];

export function StorytellingFeatureQuest() {
  const {
    unlockedChapter,
    activeCorridorId,
    setActiveCorridorId,
    unlockChapter,
    unlockAllChapters,
    resetStoryProgress,
    storyCreatedSampleId,
    setStoryCreatedSampleId,
    projects,
    samples,
    submitFieldPacket,
    certifyPacket,
    openAgentDrawer,
    setExpandedSampleId,
    openAuthModal,
    copyWithToast,
  } = useClarifield();

  // Chapter 01 controls
  const [fpicRequired, setFpicRequired] = useState(true);
  const [honeypotRate, setHoneypotRate] = useState(10);

  // Chapter 02 controls
  const [sealing, setSealing] = useState(false);

  // Chapter 03 Click-Path Reveal control
  const [driverMode, setDriverMode] = useState<"authentic" | "spoof">(
    "authentic"
  );

  const region = getRegionById(activeCorridorId);
  const corridorProject = useMemo(
    () =>
      projects.find((p) => p.regionId === activeCorridorId) ?? projects[0],
    [activeCorridorId, projects]
  );

  const storySample = useMemo(
    () =>
      (storyCreatedSampleId
        ? samples.find((s) => s.id === storyCreatedSampleId)
        : undefined) ??
      samples.find((s) => s.regionId === activeCorridorId) ??
      samples[0],
    [activeCorridorId, samples, storyCreatedSampleId]
  );

  const spoofSample =
    samples.find((s) => s.id === "EVD-MX-3302") ??
    samples.find((s) => s.riskTriage.riskLevel === "High") ??
    samples[0];

  const handleDispatchChapter1 = () => {
    unlockChapter(2);
    window.setTimeout(() => {
      document
        .getElementById("chapter-2")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 280);
  };

  const handleSealChapter2 = async () => {
    setSealing(true);
    const created = await submitFieldPacket({
      projectId: corridorProject.id,
      questionPrompt:
        activeCorridorId === "mekong-vietnam"
          ? "High-tide canal refractometer salinity reading (ppt)"
          : activeCorridorId === "cusco-peru"
            ? "Observed post-frost cultivar foliage recovery"
            : "Spoken diagnosis & parcel crop moisture reading",
      answerText:
        activeCorridorId === "mekong-vietnam"
          ? "14.2 ppt salinity at sluice intake; mangrove saplings healthy"
          : activeCorridorId === "cusco-peru"
            ? "91% canopy survival on Qompis ridge plot"
            : "Moderate leaf streak on upper plot after late rains",
      dialectTerm:
        activeCorridorId === "mekong-vietnam"
          ? "Nuoc man dau mua kho"
          : activeCorridorId === "cusco-peru"
            ? "Qasa hark'aq muhu"
            : "Miondo ab bandek",
      audioTranscript:
        activeCorridorId === "mekong-vietnam"
          ? "Do man luc nuoc lon la muoi bon phay hai phan ngan, cay mam non xanh tot."
          : activeCorridorId === "cusco-peru"
            ? "Kay pampapi qasa chayamuptinpas muhunchik allintam takyan."
            : "Bandek che mi barak eng mbaret ko kotoi kobit miondo.",
      englishGloss:
        "Field reading recorded on-site in native dialect with hardware GNSS lock and spoken FPIC consent.",
      audioDurationSeconds: 31,
      photoLabel: `${region.name} Instrument & Plot Verification Frame`,
      fpicMethod: fpicRequired ? "VOICE_SIGNATURE" : "DIGITAL_MARK",
      simulateSpoof: false,
    });
    setStoryCreatedSampleId(created.id);
    setSealing(false);
    unlockChapter(3);
    window.setTimeout(() => {
      document
        .getElementById("chapter-3")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 300);
  };

  const handleCertifyChapter3 = () => {
    certifyPacket(storySample.id);
    unlockChapter(4);
    window.setTimeout(() => {
      document
        .getElementById("chapter-4")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 280);
  };

  const isAuthenticMode = driverMode === "authentic";

  return (
    <div id="story-quest" className="relative">
      {/* Sticky Progressive Unlocking Quest Rail (Moving in Arcs) */}
      <div className="sticky top-[70px] z-30 border-b border-[#0C261C]/12 bg-[#FAF9F6]/94 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-2 px-4 py-2.5 sm:px-8">
          <div className="flex flex-wrap items-center gap-1 sm:gap-1.5">
            {CHAPTER_LABELS.map((ch, idx) => {
              const unlocked = ch.index <= unlockedChapter;
              return (
                <div key={ch.index} className="flex items-center">
                  <button
                    type="button"
                    disabled={!unlocked}
                    onClick={() => {
                      document
                        .getElementById(`chapter-${ch.index}`)
                        ?.scrollIntoView({ behavior: "smooth" });
                    }}
                    className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-full px-3 text-[11px] font-bold transition-all ${
                      unlocked
                        ? "bg-[#0C261C] text-[#D4F257] cursor-pointer hover:brightness-110"
                        : "bg-[#0C261C]/8 text-[#0C261C]/45 cursor-not-allowed"
                    }`}
                  >
                    {unlocked ? (
                      <Unlock className="h-3 w-3" aria-hidden="true" />
                    ) : (
                      <Lock className="h-3 w-3" aria-hidden="true" />
                    )}
                    <span className="font-mono">0{ch.index}</span>
                    <span className="hidden sm:inline">{ch.title}</span>
                  </button>
                  {idx < CHAPTER_LABELS.length - 1 ? (
                    <ArcPathConnector
                      active={ch.index < unlockedChapter}
                      className="hidden md:block text-[#0C261C]"
                    />
                  ) : null}
                </div>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            {unlockedChapter < 4 ? (
              <button
                type="button"
                onClick={unlockAllChapters}
                className="min-h-[34px] rounded-full border border-[#0C261C]/20 bg-white px-3 text-[11px] font-bold text-[#0C261C] hover:border-[#0C261C] cursor-pointer"
              >
                Unlock all
              </button>
            ) : (
              <button
                type="button"
                onClick={resetStoryProgress}
                className="inline-flex min-h-[34px] items-center gap-1 rounded-full border border-[#0C261C]/20 bg-white px-3 text-[11px] font-bold text-[#0C261C] hover:border-[#0C261C] cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                <span>Replay Quest</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ============================================================
          CHAPTER 01 — #F3EDE1 Washed Linen: Commission & Escrow Protocol
          ============================================================ */}
      <section
        id="chapter-1"
        className="bg-[#F3EDE1] py-16 text-[#0C261C] sm:py-24"
      >
        <div className="mx-auto max-w-[1320px] px-4 sm:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <span className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-[#C85A32]">
                Chapter 01 · Unlocked First
              </span>
              <h2 className="font-display mt-2 text-3xl font-extrabold leading-[1.06] tracking-tight sm:text-5xl">
                Lock the rules{" "}
                <span className="font-editorial font-normal italic">
                  before a single step.
                </span>
              </h2>
              <p className="mt-4 text-[15.5px] leading-[1.68] text-[#0C261C]/85">
                Pick a corridor. Define <Highlight tone="terracotta">GPS geofence, FPIC, and honeypot rate</Highlight>.
                Your USD budget locks upfront—never swallowed by brokers.
              </p>
            </div>

            <ShutterReveal className="lg:col-span-7">
              <div className="rounded-3xl border-2 border-[#0C261C]/15 bg-[#FFFDF8] p-5 shadow-[8px_10px_0px_#0C261C] sm:p-7">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#0C261C]/10 pb-4">
                  <span className="font-mono text-xs font-bold uppercase text-[#0C261C]">
                    Mission Protocol Builder
                  </span>
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 font-mono text-[10px] font-bold text-emerald-800">
                    {corridorProject.code} · {region.localCurrency}
                  </span>
                </div>

                {/* Corridor selector (Staging the Focus) */}
                <div className="mt-5 grid gap-2.5 sm:grid-cols-3">
                  {QUEST_CORRIDORS.map((id) => {
                    const r = FIELD_REGIONS.find((item) => item.id === id)!;
                    const active = id === activeCorridorId;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setActiveCorridorId(id)}
                        className={`min-h-[68px] rounded-2xl border p-3.5 text-left transition-all cursor-pointer ${
                          active
                            ? "border-[#0C261C] bg-[#0C261C] text-[#D4F257] scale-[1.01]"
                            : "border-[#0C261C]/15 bg-[#FAF7F0] text-[#0C261C] opacity-75 hover:opacity-100"
                        }`}
                      >
                        <div className="font-mono text-[10px] font-bold opacity-80">
                          {r.countryCode} · {r.localCurrency}
                        </div>
                        <div className="mt-0.5 text-sm font-extrabold">
                          {r.name}
                        </div>
                        <div className="font-mono text-[10px] opacity-75">
                          ±{r.medianAccuracyMeters}m GNSS
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* 2 clean toggle locks */}
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setFpicRequired((v) => !v)}
                    className={`flex min-h-[52px] items-center justify-between rounded-2xl border px-4 text-xs font-bold transition-colors cursor-pointer ${
                      fpicRequired
                        ? "border-emerald-600 bg-emerald-50 text-emerald-950"
                        : "border-slate-200 bg-white text-slate-600"
                    }`}
                  >
                    <span>Spoken FPIC Consent</span>
                    <span className="font-mono text-[10px]">
                      {fpicRequired ? "VOICE_SIG" : "DIGITAL"}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setHoneypotRate((r) => (r === 10 ? 15 : r === 15 ? 8 : 10))
                    }
                    className="flex min-h-[52px] items-center justify-between rounded-2xl border border-[#0C261C]/15 bg-[#FAF7F0] px-4 text-xs font-bold text-[#0C261C] cursor-pointer hover:border-[#0C261C]"
                  >
                    <span>Honeypot Trap Rate</span>
                    <span className="font-mono text-xs text-emerald-800">
                      {honeypotRate}% embedded
                    </span>
                  </button>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#0C261C]/10 pt-5">
                  <div className="font-mono text-xs">
                    <div className="text-[#0C261C]/60">Unit Collector Payout</div>
                    <div className="text-base font-extrabold text-[#0C261C]">
                      ${corridorProject.unitPayoutUsd} USD →{" "}
                      {corridorProject.unitPayoutLocal.toLocaleString("en-US")}{" "}
                      {region.localCurrency}
                    </div>
                  </div>

                  <KineticActionButton
                    onClick={handleDispatchChapter1}
                    activeLabel="Dispatched · Ch 02 Open"
                    icon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
                    className="bg-[#0C261C] text-[#D4F257] shadow-[4px_4px_0px_#10B981]"
                  >
                    Lock Escrow &amp; Unlock Ch. 02
                  </KineticActionButton>
                </div>
              </div>
            </ShutterReveal>
          </div>
        </div>
      </section>

      {/* ============================================================
          CHAPTER 02 — #0D241B Deep Botanical Pine: Ground-Truth Capture
          ============================================================ */}
      <section
        id="chapter-2"
        className="bg-[#0D241B] py-16 text-[#F4F8F2] sm:py-24"
      >
        <div className="mx-auto max-w-[1320px] px-4 sm:px-8">
          {unlockedChapter < 2 ? (
            <div className="flex flex-col items-center justify-between gap-5 rounded-3xl border border-dashed border-[#D4F257]/35 bg-[#143326]/65 p-8 text-center sm:flex-row sm:text-left">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-2 font-mono text-[11px] font-bold uppercase text-[#D4F257]">
                  <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                  Chapter 02 Locked
                </div>
                <h2 className="font-display text-2xl font-extrabold sm:text-3xl">
                  Ground-Truth Capture &amp; SHA-256 Sealing
                </h2>
                <p className="text-sm text-[#F4F8F2]/75">
                  Dispatch a mission in Chapter 01 to unlock live field sealing.
                </p>
              </div>
              <button
                type="button"
                onClick={() => unlockChapter(2)}
                className="min-h-[46px] shrink-0 rounded-full border border-[#D4F257]/60 px-5 text-xs font-bold text-[#D4F257] hover:bg-[#D4F257] hover:text-[#0D241B] cursor-pointer"
              >
                Skip &amp; Unlock Now
              </button>
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: SNAPPY_EASE }}
              className="grid items-center gap-10 lg:grid-cols-12"
            >
              <div className="lg:col-span-5">
                <span className="font-mono inline-flex items-center gap-2 rounded-full bg-[#1F4B37] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[#D4F257]">
                  <Unlock className="h-3 w-3" aria-hidden="true" />
                  Chapter 02 · Unlocked
                </span>
                <h2 className="font-display mt-3 text-3xl font-extrabold leading-[1.06] sm:text-5xl">
                  Six artifacts.{" "}
                  <span className="font-editorial font-normal italic text-[#D4F257]">
                    One tamper-proof hash.
                  </span>
                </h2>
                <p className="mt-4 text-[15.5px] leading-[1.68] text-[#F4F8F2]/85">
                  In {region.name}, your collector seals{" "}
                  <Highlight tone="citron">
                    Answer + Audio + Photo + GPS + FPIC
                  </Highlight>{" "}
                  into a real WebCrypto SHA-256 packet before it leaves the phone.
                </p>
              </div>

              <div className="rounded-3xl border border-[#D4F257]/30 bg-[#081912] p-5 shadow-2xl sm:p-7 lg:col-span-7">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl border border-white/10 bg-[#10291E] p-4">
                    <div className="font-mono text-[10px] text-[#D4F257]">
                      01 · NATIVE DIALECT ({region.languages[0]})
                    </div>
                    <div className="my-3 flex h-10 items-center gap-1" aria-hidden="true">
                      {WAVE_HEIGHTS.map((amp, i) => (
                        <motion.span
                          key={i}
                          animate={{
                            height: [
                              `${Math.max(20, amp * 42)}%`,
                              `${Math.max(30, amp * 100)}%`,
                              `${Math.max(20, amp * 46)}%`,
                            ],
                          }}
                          transition={{
                            duration: 0.78 + (i % 4) * 0.14,
                            repeat: Infinity,
                            ease: "easeInOut",
                          }}
                          className="flex-1 rounded-full bg-[#D4F257]"
                        />
                      ))}
                    </div>
                    <p className="font-mono text-[10px] text-white/75">
                      48kHz · {fpicRequired ? "VOICE_SIGNATURE" : "DIGITAL_MARK"}{" "}
                      FPIC bound
                    </p>
                  </div>

                  <div className="rounded-2xl border border-white/10 bg-[#10291E] p-4">
                    <div className="inline-flex items-center gap-1 font-mono text-[10px] text-[#5CE1E6]">
                      <MapPin className="h-3 w-3" aria-hidden="true" />
                      02 · HARDWARE GNSS LOCK
                    </div>
                    <div className="mt-2 font-mono text-lg font-extrabold tabular-nums">
                      {region.coordinates[0].toFixed(4)}°,{" "}
                      {region.coordinates[1].toFixed(4)}°
                    </div>
                    <p className="mt-1 font-mono text-[10px] text-emerald-300">
                      INSIDE GEOFENCE · ±{region.medianAccuracyMeters}m accuracy
                    </p>
                    <p className="mt-1 text-[11px] text-white/70">
                      {region.subRegion}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#D4F257]/25 bg-[#133526] p-4">
                  <div className="flex items-center gap-2.5 text-xs">
                    <Mic
                      className="h-4 w-4 shrink-0 text-[#D4F257]"
                      aria-hidden="true"
                    />
                    <span className="font-mono text-[11px] text-[#FAF7F0]/90">
                      Ready to compute live 64-char SHA-256 digest
                    </span>
                  </div>

                  <KineticActionButton
                    disabled={sealing}
                    onClick={() => void handleSealChapter2()}
                    activeLabel="Sealed · Ch 03 Open"
                    icon={<FileKey2 className="h-4 w-4" aria-hidden="true" />}
                    className="bg-[#D4F257] text-[#0D241B] hover:brightness-95"
                  >
                    {sealing ? "Sealing SHA-256..." : "Seal Packet & Unlock Ch. 03"}
                  </KineticActionButton>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </section>

      {/* ============================================================
          CHAPTER 03 — #0E1A2B Midnight Blueprint: Forensic AI Click-Path
          ============================================================ */}
      <section
        id="chapter-3"
        className="blueprint-grid bg-[#0E1A2B] py-16 text-[#E8F1FA] sm:py-24"
      >
        <div className="mx-auto max-w-[1320px] px-4 sm:px-8">
          {unlockedChapter < 3 ? (
            <div className="flex flex-col items-center justify-between gap-5 rounded-3xl border border-dashed border-[#5CE1E6]/35 bg-[#091321]/75 p-8 text-center sm:flex-row sm:text-left">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-2 font-mono text-[11px] font-bold uppercase text-[#5CE1E6]">
                  <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                  Chapter 03 Locked
                </div>
                <h2 className="font-display text-2xl font-extrabold sm:text-3xl">
                  Risk-Adaptive AI Triage &amp; Honeypot Funnel
                </h2>
                <p className="text-sm text-[#E8F1FA]/75">
                  Seal an evidence packet in Chapter 02 to test live forensic
                  routing.
                </p>
              </div>
              <button
                type="button"
                onClick={() => unlockChapter(3)}
                className="min-h-[46px] shrink-0 rounded-full border border-[#5CE1E6]/60 px-5 text-xs font-bold text-[#5CE1E6] hover:bg-[#5CE1E6] hover:text-[#0E1A2B] cursor-pointer"
              >
                Skip &amp; Unlock Now
              </button>
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: SNAPPY_EASE }}
            >
              <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
                <div>
                  <span className="font-mono inline-flex items-center gap-2 rounded-full bg-[#1E3554] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[#5CE1E6]">
                    <Unlock className="h-3 w-3" aria-hidden="true" />
                    Chapter 03 · Click Path Reveal
                  </span>
                  <h2 className="font-display mt-3 text-3xl font-extrabold sm:text-5xl">
                    Watch fraud get caught{" "}
                    <span className="font-editorial font-normal italic text-[#D4F257]">
                      before payout.
                    </span>
                  </h2>
                </div>

                {/* Click Path Switcher */}
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setDriverMode("authentic")}
                    className={`min-h-[44px] rounded-full px-5 text-xs font-bold transition-all cursor-pointer ${
                      isAuthenticMode
                        ? "bg-[#D4F257] text-[#0C261C]"
                        : "border border-white/20 bg-white/5 text-white hover:bg-white/15"
                    }`}
                  >
                    Authentic ({storySample.id})
                  </button>
                  <button
                    type="button"
                    onClick={() => setDriverMode("spoof")}
                    className={`min-h-[44px] rounded-full px-5 text-xs font-bold transition-all cursor-pointer ${
                      !isAuthenticMode
                        ? "bg-rose-500 text-white"
                        : "border border-white/20 bg-white/5 text-white hover:bg-white/15"
                    }`}
                  >
                    Spoof Trap ({spoofSample.id})
                  </button>
                </div>
              </div>

              {/* Interactive SVG Click-Path Reveal Diagram (Inspired by Le Duc Hai PLS-SEM Diagram) */}
              <div className="mt-8 rounded-3xl border border-[#5CE1E6]/25 bg-[#091321]/92 p-5 shadow-2xl sm:p-7">
                <div className="overflow-x-auto">
                  <svg
                    viewBox="0 0 820 190"
                    className="min-w-[660px] w-full"
                    aria-label="Risk-Adaptive Validation Pipeline"
                  >
                    {/* Node 1: Sealed Packet */}
                    <rect
                      x="12"
                      y="52"
                      width="158"
                      height="86"
                      rx="18"
                      fill="#13263E"
                      stroke={isAuthenticMode ? "#D4F257" : "#FB7185"}
                      strokeWidth="2.5"
                    />
                    <text
                      x="91"
                      y="86"
                      textAnchor="middle"
                      className="fill-white text-[13px] font-bold"
                    >
                      1. Evidence Packet
                    </text>
                    <text
                      x="91"
                      y="108"
                      textAnchor="middle"
                      className="fill-[#5CE1E6] font-mono text-[11px]"
                    >
                      {isAuthenticMode ? storySample.id : spoofSample.id}
                    </text>

                    {/* Node 2: AI Pre-Audit */}
                    <rect
                      x="220"
                      y="52"
                      width="162"
                      height="86"
                      rx="18"
                      fill="#13263E"
                      stroke="#5CE1E6"
                      strokeWidth="1.5"
                    />
                    <text
                      x="301"
                      y="86"
                      textAnchor="middle"
                      className="fill-white text-[13px] font-bold"
                    >
                      2. AI Pre-Audit
                    </text>
                    <text
                      x="301"
                      y="108"
                      textAnchor="middle"
                      className="fill-[#D4F257] font-mono text-[11px]"
                    >
                      {isAuthenticMode ? "96% Semantic" : "74% Drift"}
                    </text>

                    {/* Node 3: Anti-Collusion + Honeypot */}
                    <rect
                      x="432"
                      y="52"
                      width="172"
                      height="86"
                      rx="18"
                      fill={isAuthenticMode ? "#183B2E" : "#4C1D24"}
                      stroke={isAuthenticMode ? "#10B981" : "#F43F5E"}
                      strokeWidth="2"
                    />
                    <text
                      x="518"
                      y="86"
                      textAnchor="middle"
                      className="fill-white text-[13px] font-bold"
                    >
                      3. Velocity &amp; Trap
                    </text>
                    <text
                      x="518"
                      y="108"
                      textAnchor="middle"
                      className="fill-white/90 font-mono text-[11px]"
                    >
                      {isAuthenticMode ? "5.4 km/h · PASS" : "118 km/h · FAIL"}
                    </text>

                    {/* Node 4: Outcome */}
                    <rect
                      x="652"
                      y="52"
                      width="156"
                      height="86"
                      rx="18"
                      fill={isAuthenticMode ? "#D4F257" : "#E11D48"}
                    />
                    <text
                      x="730"
                      y="88"
                      textAnchor="middle"
                      className={
                        isAuthenticMode
                          ? "fill-[#0C261C] text-[13px] font-extrabold"
                          : "fill-white text-[13px] font-extrabold"
                      }
                    >
                      {isAuthenticMode ? "FAST-TRACK" : "QUARANTINED"}
                    </text>
                    <text
                      x="730"
                      y="110"
                      textAnchor="middle"
                      className={
                        isAuthenticMode
                          ? "fill-[#0C261C] font-mono text-[11px] font-bold"
                          : "fill-white/90 font-mono text-[11px] font-bold"
                      }
                    >
                      {isAuthenticMode ? "Escrow Ready" : "Payout Frozen"}
                    </text>

                    {/* Animated Bezier Paths */}
                    <motion.path
                      key={`p1-${driverMode}`}
                      d="M 170 95 Q 195 62 220 95"
                      fill="none"
                      stroke={isAuthenticMode ? "#D4F257" : "#FB7185"}
                      strokeWidth="3.5"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 0.4 }}
                    />
                    <motion.path
                      key={`p2-${driverMode}`}
                      d="M 382 95 Q 407 128 432 95"
                      fill="none"
                      stroke={isAuthenticMode ? "#10B981" : "#F43F5E"}
                      strokeWidth="3.5"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 0.45, delay: 0.14 }}
                    />
                    <motion.path
                      key={`p3-${driverMode}`}
                      d="M 604 95 Q 628 62 652 95"
                      fill="none"
                      stroke={isAuthenticMode ? "#D4F257" : "#F43F5E"}
                      strokeWidth="3.5"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 0.45, delay: 0.28 }}
                    />
                  </svg>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() =>
                        openAgentDrawer({
                          role: "verifier",
                          packetId: isAuthenticMode
                            ? storySample.id
                            : spoofSample.id,
                          prompt: `Run full SHA-256 verification, anti-collusion risk audit, and escrow payout calculation for ${
                            isAuthenticMode ? storySample.id : spoofSample.id
                          }`,
                        })
                      }
                      className="inline-flex min-h-[46px] items-center gap-2 rounded-full border border-[#5CE1E6]/45 bg-[#5CE1E6]/12 px-5 text-xs font-bold text-[#5CE1E6] hover:bg-[#5CE1E6]/22 cursor-pointer"
                    >
                      <Bot className="h-4 w-4" aria-hidden="true" />
                      <span>Test in Live AI Drawer</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setExpandedSampleId(
                          isAuthenticMode ? storySample.id : spoofSample.id
                        )
                      }
                      className="inline-flex min-h-[46px] items-center gap-2 rounded-full border border-white/20 bg-white/5 px-5 text-xs font-bold text-white hover:bg-white/15 cursor-pointer"
                    >
                      {isAuthenticMode ? (
                        <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <ShieldAlert className="h-4 w-4" aria-hidden="true" />
                      )}
                      <span>Inspect 6 Artifacts</span>
                    </button>
                  </div>

                  <KineticActionButton
                    onClick={handleCertifyChapter3}
                    activeLabel="Settled · Ch 04 Open"
                    icon={<CheckCircle2 className="h-4 w-4" aria-hidden="true" />}
                    className="bg-[#D4F257] text-[#0C261C]"
                  >
                    Co-Sign &amp; Unlock Ch. 04
                  </KineticActionButton>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </section>

      {/* ============================================================
          CHAPTER 04 — #F8ECE0 Heritage Parchment: Escrow Voucher Collage #2
          ============================================================ */}
      <section
        id="chapter-4"
        className="bg-[#F8ECE0] py-16 text-[#23150E] sm:py-24"
      >
        <div className="mx-auto max-w-[1320px] px-4 sm:px-8">
          {unlockedChapter < 4 ? (
            <div className="flex flex-col items-center justify-between gap-5 rounded-3xl border border-dashed border-[#B83320]/40 bg-[#FFF8F0] p-8 text-center sm:flex-row sm:text-left">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-2 font-mono text-[11px] font-bold uppercase text-[#B83320]">
                  <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                  Chapter 04 Locked
                </div>
                <h2 className="font-display text-2xl font-extrabold sm:text-3xl">
                  Instant Multi-Currency Escrow Settlement
                </h2>
                <p className="text-sm text-[#23150E]/75">
                  Co-sign the packet in Chapter 03 to print your settlement
                  receipt.
                </p>
              </div>
              <button
                type="button"
                onClick={() => unlockChapter(4)}
                className="min-h-[46px] shrink-0 rounded-full bg-[#B83320] px-5 text-xs font-bold text-[#FAF7F0] hover:brightness-110 cursor-pointer"
              >
                Skip &amp; Unlock Now
              </button>
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: SNAPPY_EASE }}
              className="grid items-center gap-12 lg:grid-cols-12"
            >
              <div className="space-y-5 lg:col-span-6">
                <span className="font-mono inline-flex items-center gap-2 rounded-full bg-[#F3D3BE] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[#5A190F]">
                  <Unlock className="h-3 w-3" aria-hidden="true" />
                  Chapter 04 · Story Complete
                </span>

                <h2 className="font-display text-3xl font-extrabold leading-[1.05] sm:text-5xl">
                  Paid straight to the field in{" "}
                  <span className="font-editorial font-normal italic text-[#B83320]">
                    local currency.
                  </span>
                </h2>

                <div className="grid grid-cols-2 gap-3.5 pt-2">
                  <div className="rounded-2xl border border-[#23150E]/12 bg-[#FFF8F0] p-4">
                    <div className="text-3xl font-extrabold text-[#B83320]">
                      <NumberPopIn value={84} suffix="%" />
                    </div>
                    <p className="mt-1 text-xs font-semibold text-[#23150E]/80">
                      Reaches local field teams
                    </p>
                  </div>
                  <div className="rounded-2xl border border-[#23150E]/12 bg-[#0C261C] p-4 text-[#D4F257]">
                    <div className="text-3xl font-extrabold">
                      <NumberPopIn value={3.9} decimals={1} suffix="m" />
                    </div>
                    <p className="mt-1 text-xs font-semibold text-[#FAF7F0]/80">
                      Median escrow release
                    </p>
                  </div>
                </div>

                {/* Comparison Progress Bar */}
                <div className="space-y-2 rounded-2xl border border-[#23150E]/12 bg-[#FFF8F0] p-4">
                  <div>
                    <div className="flex justify-between font-mono text-[11px] font-bold">
                      <span>Clarifield Direct Escrow</span>
                      <span className="text-emerald-700">84% Net Impact</span>
                    </div>
                    <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-[#23150E]/10">
                      <motion.div
                        initial={{ width: "0%" }}
                        whileInView={{ width: "84%" }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.85, ease: SNAPPY_EASE }}
                        className="h-full rounded-full bg-emerald-600"
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between font-mono text-[11px] text-[#23150E]/60">
                      <span>Traditional Fly-In Agency</span>
                      <span>~40% lost in transit</span>
                    </div>
                    <div className="mt-1 h-2 overflow-hidden rounded-full bg-[#23150E]/10">
                      <div className="h-full w-[58%] rounded-full bg-[#23150E]/30" />
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => openAuthModal("verifier")}
                    className="inline-flex min-h-[52px] items-center gap-2 rounded-full bg-[#B83320] px-7 text-sm font-extrabold text-[#FAF7F0] shadow-[4px_5px_0px_#23150E] transition-transform hover:-translate-y-0.5 cursor-pointer"
                  >
                    <span>Sign In &amp; Enter Full App</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <Link
                    href="/workspace/organization"
                    className="inline-flex min-h-[52px] items-center gap-2 rounded-full border-2 border-[#23150E] px-6 text-sm font-bold text-[#23150E] hover:bg-[#23150E] hover:text-[#F8ECE0]"
                  >
                    <span>Browse Workspaces</span>
                  </Link>
                </div>
              </div>

              {/* Paper-Wrapping Collage #2: Perforated Settlement Voucher Board */}
              <div className="relative grid gap-4 sm:grid-cols-2 lg:col-span-6">
                <motion.div
                  whileHover={{ y: -5, rotate: 0 }}
                  className="relative rounded-2xl bg-[#FFFDF8] p-5 shadow-[8px_8px_0px_#23150E] sm:-rotate-2 sm:col-span-2"
                >
                  {/* Tape Strip */}
                  <span
                    aria-hidden="true"
                    className="absolute -top-3 left-10 h-5 w-20 -rotate-2 bg-[#E3D7B7]/90 shadow-xs"
                  />
                  <div className="flex items-center justify-between font-mono text-[10px] font-bold text-[#B83320]">
                    <span className="inline-flex items-center gap-1.5">
                      <Wallet className="h-3.5 w-3.5" aria-hidden="true" />
                      ESCROW SETTLEMENT RECEIPT
                    </span>
                    <span className="rounded-full bg-[#D4F257] px-2.5 py-0.5 text-[#0C261C]">
                      SETTLED
                    </span>
                  </div>
                  <div className="mt-3 font-display text-3xl font-extrabold text-[#0C261C]">
                    <NumberPopIn
                      value={corridorProject.unitPayoutLocal}
                      suffix={` ${region.localCurrency}`}
                    />
                  </div>
                  <p className="mt-1 font-mono text-[11px] text-slate-600">
                    Packet {storySample.id} · FX 1 USD = {region.fxPerUsd}{" "}
                    {region.localCurrency}
                  </p>
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-dashed border-[#23150E]/20 pt-3">
                    <span className="font-mono text-[10px] text-slate-500">
                      SHA-256: {storySample.sha256Hash.slice(0, 18)}...
                    </span>
                    <TextStateButton
                      idleLabel="Copy Receipt Hash"
                      activeLabel="Copied"
                      idleIcon={<Copy className="h-3.5 w-3.5" aria-hidden="true" />}
                      onAction={() =>
                        copyWithToast(
                          storySample.sha256Hash,
                          `${storySample.id} receipt`
                        )
                      }
                      className="min-h-[36px] bg-[#23150E] px-3 py-1 text-[11px] text-[#FAF7F0]"
                    />
                  </div>
                  {/* Perforation strip */}
                  <div
                    className="receipt-perforation -mx-5 mt-4 -mb-5 h-3"
                    aria-hidden="true"
                  />
                </motion.div>

                <motion.button
                  type="button"
                  whileHover={{ y: -4, rotate: 0 }}
                  onClick={() => setExpandedSampleId(storySample.id)}
                  className="rounded-2xl border-2 border-dashed border-[#23150E]/30 bg-[#FFF8F0] p-4 text-left shadow-[5px_6px_0px_#B83320] sm:rotate-1 cursor-pointer"
                >
                  <div className="font-mono text-[10px] font-bold uppercase text-[#B83320]">
                    Proof Certificate
                  </div>
                  <div className="mt-1 font-display text-lg font-extrabold text-[#23150E]">
                    {storySample.id}
                  </div>
                  <p className="mt-1 text-xs text-[#23150E]/75">
                    Tap to expand all 6 cryptographic artifacts →
                  </p>
                </motion.button>

                <motion.div
                  whileHover={{ y: -4, rotate: 0 }}
                  className="rounded-2xl bg-[#0C261C] p-4 text-[#FAF7F0] shadow-[5px_6px_0px_#10B981] sm:-rotate-1"
                >
                  <div className="font-mono text-[10px] font-bold uppercase text-[#D4F257]">
                    5 Live Corridors
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5 font-mono text-[11px]">
                    {["PEN", "VND", "KES", "INR", "MXN"].map((cur) => (
                      <span
                        key={cur}
                        className="rounded-md bg-white/12 px-2 py-0.5 text-[#D4F257]"
                      >
                        {cur}
                      </span>
                    ))}
                  </div>
                </motion.div>
              </div>
            </motion.div>
          )}
        </div>
      </section>
    </div>
  );
}
