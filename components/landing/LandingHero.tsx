"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowDown, ArrowUpRight, ShieldCheck } from "lucide-react";
import { useClarifield } from "@/lib/clarifield-context";
import {
  Highlight,
  KineticActionButton,
  SNAPPY_EASE,
  TextReveal,
} from "@/components/ui/interactive-primitives";
import { FieldPaperCollage } from "@/components/landing/FieldPaperCollage";

const PERSPECTIVES = [
  {
    id: "mission",
    label: "Why we built it",
    artifactId: "award",
    line: "40% of global field research budgets vanish into travel and middlemen.",
    highlight: "40% of global field research budgets",
    tail: " We turn local voices directly into cryptographic proof.",
  },
  {
    id: "collector",
    label: "For field collectors",
    artifactId: "capture",
    line: "No translator warping your words. Record in Quechua, Vietnamese, or Kalenjin.",
    highlight: "No translator warping your words.",
    tail: " Seal FPIC consent and get paid locally.",
  },
  {
    id: "escrow",
    label: "Instant escrow",
    artifactId: "escrow",
    line: "Verified packets trigger locked payouts straight to the field in under 4.5 minutes.",
    highlight: "under 4.5 minutes.",
    tail: " 84% of every dollar reaches the people on the ground.",
  },
] as const;

export function LandingHero() {
  const [idx, setIdx] = useState(0);
  const { openAuthModal } = useClarifield();
  const active = PERSPECTIVES[idx];

  const handleArtifactFocus = (artifactId: string) => {
    const found = PERSPECTIVES.findIndex((p) => p.artifactId === artifactId);
    if (found >= 0) setIdx(found);
  };

  const parts = active.line.split(active.highlight);

  return (
    <section
      id="story-prologue"
      className="paper-grain relative overflow-hidden bg-[#FAF9F6] text-[#0C261C]"
    >
      <div className="mx-auto max-w-[1320px] px-4 pt-6 pb-16 sm:px-8 sm:pt-10 sm:pb-20">
        {/* Top Metadata Hairline */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#0C261C]/15 pb-3.5 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0C261C]/75">
          <span>PE · VN · KE · IN · MX</span>
          <span className="inline-flex items-center gap-1.5 text-emerald-800">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            ED4C 2026 Silver Award
          </span>
        </div>

        <div className="mt-10 grid items-center gap-12 lg:grid-cols-[1.06fr_0.94fr]">
          {/* Left: Inspiring Origin Story */}
          <div>
            <p className="font-editorial text-2xl italic text-[#D9482B] sm:text-3xl">
              Truth lives beyond the paved road.
            </p>

            <h1 className="font-display mt-3 text-4xl font-extrabold leading-[1.03] tracking-tight sm:text-6xl xl:text-[72px]">
              <TextReveal>Every local voice.</TextReveal>
              <span className="font-editorial mt-1 block font-normal italic text-[#0C261C]">
                <TextReveal delay={0.1}>Proven at the source.</TextReveal>
              </span>
            </h1>

            {/* Staging the Focus + Text State Swap perspective chips */}
            <div className="mt-7">
              <div className="flex flex-wrap gap-2">
                {PERSPECTIVES.map((item, i) => {
                  const isActive = i === idx;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setIdx(i)}
                      className={`min-h-[42px] rounded-full border px-4 text-xs font-bold transition-all cursor-pointer ${
                        isActive
                          ? "border-[#0C261C] bg-[#0C261C] text-[#D4F257] shadow-sm"
                          : "border-[#0C261C]/18 bg-white/85 text-[#0C261C] hover:border-[#0C261C]"
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>

              <AnimatePresence mode="wait">
                <motion.p
                  key={active.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2, ease: SNAPPY_EASE }}
                  className="mt-4 max-w-xl text-[16px] leading-[1.68] text-[#0C261C]/90"
                >
                  {parts.length === 2 ? (
                    <>
                      {parts[0]}
                      <Highlight tone="citron">{active.highlight}</Highlight>
                      {parts[1]}
                    </>
                  ) : (
                    active.line
                  )}
                  {active.tail}
                </motion.p>
              </AnimatePresence>
            </div>

            {/* Hick's Law: strictly 2 high-impact Fitts's Law CTAs */}
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <KineticActionButton
                onClick={() => {
                  document
                    .getElementById("story-quest")
                    ?.scrollIntoView({ behavior: "smooth" });
                }}
                icon={<ArrowDown className="h-4 w-4" aria-hidden="true" />}
                className="min-h-[54px] bg-[#D4F257] px-7 text-sm font-extrabold text-[#0C261C] shadow-[4px_5px_0px_#0C261C]"
              >
                Start Interactive Story
              </KineticActionButton>

              <button
                type="button"
                onClick={() => openAuthModal("organization")}
                className="inline-flex min-h-[54px] items-center gap-2 rounded-full border-2 border-[#0C261C] bg-transparent px-6 text-sm font-bold text-[#0C261C] transition-colors hover:bg-[#0C261C] hover:text-[#FAF7F0] cursor-pointer"
              >
                <span>Sign In &amp; Try Workspace</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Right: Paper-Wrapping Collage #1 */}
          <FieldPaperCollage
            activeArtifactId={active.artifactId}
            onFocusArtifact={handleArtifactFocus}
          />
        </div>
      </div>

      {/* High-Contrast Citron Signal Band (Le Duc Hai signature chapter divider) */}
      <div className="border-y border-[#0C261C]/15 bg-[#D4F257] py-4 text-[#0C261C]">
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-center gap-x-7 gap-y-1.5 px-4 text-center font-display text-xs font-extrabold uppercase tracking-[0.15em] sm:text-sm">
          <span>Unlock 01 · Protocol &amp; Escrow</span>
          <span className="font-editorial text-lg italic">*</span>
          <span>Unlock 02 · SHA-256 Capture</span>
          <span className="font-editorial text-lg italic">*</span>
          <span>Unlock 03 · Forensic AI Triage</span>
          <span className="font-editorial text-lg italic">*</span>
          <span>Unlock 04 · Instant Settlement</span>
        </div>
      </div>
    </section>
  );
}
