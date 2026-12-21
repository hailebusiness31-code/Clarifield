"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Camera,
  CheckCircle2,
  Download,
  FileArchive,
  FileSpreadsheet,
  FileText,
  Lock,
  MapPin,
  Mic,
  Radio,
  ShieldCheck,
  Sparkles,
  Wallet,
  WifiOff,
} from "lucide-react";
import { useClarifield } from "@/lib/clarifield-context";
import { EXPO_EASE } from "@/components/ui/interactive-primitives";

const PAGE_NAV = [
  { id: "step-01", num: "01", label: "Pick Locations" },
  { id: "step-02", num: "02", label: "Build Survey" },
  { id: "step-03", num: "03", label: "GPS & Consent" },
  { id: "step-04", num: "04", label: "Budget & Go Live" },
  { id: "step-05", num: "05", label: "Nearby Studies" },
  { id: "step-06", num: "06", label: "Offline Capture" },
  { id: "step-07", num: "07", label: "Fraud Filter" },
  { id: "step-08", num: "08", label: "Quality Review" },
  { id: "step-09", num: "09", label: "Payout & Exports" },
] as const;

const QUOTA_ROWS = [
  { name: "Vietnam", sub: "Mekong & Highlands", pct: 86, fx: "VND", color: "#0D7A5F" },
  { name: "Indonesia", sub: "Kalimantan & Java", pct: 74, fx: "IDR", color: "#15803D" },
  { name: "Philippines", sub: "Mindanao Uplands", pct: 68, fx: "PHP", color: "#0E7490" },
  { name: "Thailand", sub: "Chiang Mai Belt", pct: 58, fx: "THB", color: "#B45309" },
  { name: "Kenya", sub: "Rift Valley", pct: 52, fx: "KES", color: "#0C261C" },
] as const;

const QUALITY_BARS = [
  { label: "Complete", score: "5/5", pct: 100, color: "#0E7490" },
  { label: "Language", score: "5/5", pct: 100, color: "#0D7A5F" },
  { label: "GPS & Photo", score: "5/5", pct: 100, color: "#15803D" },
  { label: "Consent", score: "5/5", pct: 100, color: "#0C1720" },
  { label: "Honesty", score: "4/5", pct: 80, color: "#B45309" },
] as const;

const SCREEN_FUNNEL = [
  { label: "Packets received", count: "240", pct: 100, color: "#6EE7EE" },
  { label: "Inside GPS map zone", count: "228", pct: 95, color: "#34D399" },
  { label: "Unique photo & audio", count: "221", pct: 92, color: "#D4F257" },
  { label: "Passed check question", count: "216", pct: 90, color: "#10B981" },
] as const;

const BROADCAST_PINS = [
  { city: "Mekong", fx: "VND", x: 515, y: 120 },
  { city: "Kalimantan", fx: "IDR", x: 540, y: 196 },
  { city: "Mindanao", fx: "PHP", x: 648, y: 138 },
  { city: "Chiang Mai", fx: "THB", x: 432, y: 106 },
  { city: "Rift Valley", fx: "KES", x: 186, y: 175 },
  { city: "Cusco", fx: "PEN", x: 96, y: 112 },
] as const;

function FloatingPageRail({ activeId }: { activeId: string }) {
  return (
    <nav
      aria-label="Story page navigation"
      className="fixed top-1/2 right-5 z-30 hidden -translate-y-1/2 flex-col items-end gap-2.5 xl:flex"
    >
      {PAGE_NAV.map((item) => {
        const active = activeId === item.id;
        return (
          <a
            key={item.id}
            href={`#${item.id}`}
            className="group flex items-center gap-2.5"
          >
            <span
              className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold transition-all ${
                active
                  ? "bg-[#0C261C] text-[#D4F257] opacity-100"
                  : "bg-white/90 text-[#0C261C] opacity-0 shadow-xs group-hover:opacity-100"
              }`}
            >
              {item.num} · {item.label}
            </span>
            <span
              className={`block rounded-full border transition-all ${
                active
                  ? "h-3.5 w-3.5 border-[#0C261C] bg-[#D4F257] shadow-sm"
                  : "h-2.5 w-2.5 border-[#0C261C]/35 bg-white/75 group-hover:bg-[#0D7A5F]"
              }`}
            />
          </a>
        );
      })}
    </nav>
  );
}

export function StorytellingFeatureQuest() {
  const { openAuthModal, currentUser } = useClarifield();
  const [activeId, setActiveId] = useState<string>("step-01");

  useEffect(() => {
    const sections = PAGE_NAV.map((p) => document.getElementById(p.id)).filter(
      (el): el is HTMLElement => Boolean(el)
    );
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { threshold: [0.35, 0.55, 0.75] }
    );

    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, []);

  return (
    <div id="journey" className="relative">
      <FloatingPageRail activeId={activeId} />

      {/* =================================================================
          PAGE 01 · PICK LOCATIONS & SAMPLE SIZE (Risograph Cartography)
          ================================================================= */}
      <section
        id="step-01"
        className="riso-grain flex min-h-[100svh] items-center bg-[#FAF6ED] py-24 text-[#0C261C]"
      >
        <div className="mx-auto grid w-full max-w-[1320px] items-center gap-12 px-5 sm:px-8 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.3 }}
            transition={{ duration: 0.6, ease: EXPO_EASE }}
            className="space-y-6 lg:col-span-5"
          >
            <span className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-[#0D7A5F]">
              Page 01 of 09 · Research Team
            </span>
            <h2 className="font-display text-4xl font-extrabold leading-[1.03] sm:text-6xl">
              Pick locations{" "}
              <span className="font-editorial block font-normal italic marker-citron text-[#0C261C]">
                &amp; fair sample goals.
              </span>
            </h2>
            <p className="max-w-md text-[17px] leading-relaxed text-[#0C261C]/75">
              Balance quotas across villages, islands, and households so your
              study reflects{" "}
              <strong className="text-[#0C261C]">every community</strong>, not
              just towns near highways.
            </p>

            {/* Compact Quota Dashboard */}
            <div className="space-y-3 border-t border-[#0C261C]/15 pt-5">
              {QUOTA_ROWS.map((row, idx) => (
                <div key={row.name} className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span>
                      {row.name}{" "}
                      <span className="font-normal text-[#0C261C]/58">
                        · {row.sub}
                      </span>
                    </span>
                    <span className="font-mono text-[#0C261C]/70">
                      {row.pct}% · {row.fx}
                    </span>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-[#0C261C]/8">
                    <motion.div
                      initial={{ scaleX: 0 }}
                      whileInView={{ scaleX: row.pct / 100 }}
                      viewport={{ once: false, amount: 0.35 }}
                      transition={{
                        duration: 0.65,
                        delay: idx * 0.06,
                        ease: EXPO_EASE,
                      }}
                      style={{
                        backgroundColor: row.color,
                        transformOrigin: "left",
                      }}
                      className="h-full rounded-full"
                    />
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.94, rotate: -1.5 }}
            whileInView={{ opacity: 1, scale: 1, rotate: -0.6 }}
            viewport={{ once: false, amount: 0.3 }}
            transition={{ duration: 0.72, ease: EXPO_EASE }}
            className="lg:col-span-7"
          >
            <div className="overflow-hidden rounded-[30px] shadow-2xl">
              <Image
                src="/images/art-sea-map-collage.jpg"
                alt="Warm risograph botanical cartography illustrating Southeast Asian river deltas and highlands"
                width={960}
                height={540}
                sizes="(max-width: 1024px) 100vw, 720px"
                className="h-auto w-full object-cover"
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* =================================================================
          PAGE 02 · BUILD YOUR SURVEY (Tactile Layered Index Card Studio)
          ================================================================= */}
      <section
        id="step-02"
        className="flex min-h-[100svh] items-center bg-[#E5F1EA] py-24 text-[#0C261C]"
      >
        <div className="mx-auto grid w-full max-w-[1320px] items-center gap-12 px-5 sm:px-8 lg:grid-cols-12">
          {/* Left Layered Survey Card Deck */}
          <div className="order-2 space-y-4 lg:order-1 lg:col-span-7">
            <motion.div
              initial={{ opacity: 0, x: -24, rotate: -1 }}
              whileInView={{ opacity: 1, x: 0, rotate: -0.8 }}
              viewport={{ once: false, amount: 0.3 }}
              transition={{ duration: 0.55, ease: EXPO_EASE }}
              className="rounded-3xl bg-white p-6 shadow-md"
            >
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="font-mono text-[#0D7A5F]">NUMBER RANGE</span>
                <span className="rounded-full bg-[#E5F1EA] px-3 py-0.5 font-mono text-[10px]">
                  water_depth_cm
                </span>
              </div>
              <p className="font-display mt-2 text-xl font-extrabold">
                How deep is water below the soil surface?
              </p>
              <div className="mt-3 flex items-center gap-3 font-mono text-xs text-[#0C261C]/70">
                <span className="rounded-lg bg-[#FAF6ED] px-3 py-1.5 font-bold">
                  42 cm
                </span>
                <span className="text-emerald-700">Valid range: 0 to 180 cm</span>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 24, rotate: 1 }}
              whileInView={{ opacity: 1, x: 0, rotate: 0.6 }}
              viewport={{ once: false, amount: 0.3 }}
              transition={{ duration: 0.6, delay: 0.08, ease: EXPO_EASE }}
              className="rounded-3xl bg-[#0C261C] p-6 text-[#FAF7F0] shadow-lg sm:ml-8"
            >
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="font-mono text-[#D4F257]">
                  VOICE ANSWER + SITE PHOTO
                </span>
                <span className="inline-flex items-center gap-2 text-[#7CECC5]">
                  <Mic className="h-3.5 w-3.5" aria-hidden="true" />
                  <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </div>
              <p className="font-display mt-2 text-xl font-extrabold">
                Record the farmer in their own language.
              </p>
              <p className="mt-1 text-xs text-white/70">
                Every column exports ready for Excel, Stata, or R.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20, rotate: -0.5 }}
              whileInView={{ opacity: 1, y: 0, rotate: -0.4 }}
              viewport={{ once: false, amount: 0.3 }}
              transition={{ duration: 0.6, delay: 0.14, ease: EXPO_EASE }}
              className="rounded-3xl border-2 border-amber-400 bg-[#FFF8E6] p-6 text-[#451A03] shadow-sm sm:mr-6"
            >
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="inline-flex items-center gap-1.5 font-mono text-amber-900">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  CHECK QUESTION (HIDDEN)
                </span>
                <span className="font-mono text-[10px] text-amber-800">
                  AUTO QUALITY TRAP
                </span>
              </div>
              <p className="mt-2 text-sm font-bold">
                Catches fake or rushed answers automatically before payout.
              </p>
            </motion.div>
          </div>

          {/* Right Copy */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.3 }}
            transition={{ duration: 0.6, ease: EXPO_EASE }}
            className="order-1 space-y-6 lg:order-2 lg:col-span-5"
          >
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#0D7A5F]">
              Page 02 of 09 · Survey Builder
            </span>
            <h2 className="font-display text-4xl font-extrabold leading-[1.03] sm:text-6xl">
              Ask clearly.{" "}
              <span className="font-editorial block font-normal italic marker-sun text-[#0C261C]">
                Verify every reply.
              </span>
            </h2>
            <p className="max-w-md text-[17px] leading-relaxed text-[#0C261C]/78">
              Mix multiple choice, 1 to 5 ratings, numbers, voice notes, and
              photos in minutes. Or type one sentence and let{" "}
              <strong>AI Survey Maker</strong> draft it for you.
            </p>
            <div className="flex flex-wrap gap-2 text-xs font-bold">
              <span className="rounded-full bg-white px-3.5 py-1.5 shadow-xs">
                Multiple Choice
              </span>
              <span className="rounded-full bg-white px-3.5 py-1.5 shadow-xs">
                1 to 5 Rating
              </span>
              <span className="rounded-full bg-white px-3.5 py-1.5 shadow-xs">
                Number Range
              </span>
              <span className="rounded-full bg-white px-3.5 py-1.5 shadow-xs">
                Voice &amp; Photo Proof
              </span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* =================================================================
          PAGE 03 · SET GPS ZONE & CONSENT (Sunlit Editorial Poster)
          ================================================================= */}
      <section
        id="step-03"
        className="flex min-h-[100svh] items-center bg-[#F6EAD9] py-24 text-[#261610]"
      >
        <div className="mx-auto grid w-full max-w-[1320px] items-center gap-12 px-5 sm:px-8 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.3 }}
            transition={{ duration: 0.6, ease: EXPO_EASE }}
            className="space-y-6 lg:col-span-5"
          >
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#B84623]">
              Page 03 of 09 · Safety &amp; Ethics
            </span>
            <h2 className="font-display text-4xl font-extrabold leading-[1.03] sm:text-6xl">
              Right place.{" "}
              <span className="font-editorial block font-normal italic marker-coral text-[#261610]">
                Clear consent first.
              </span>
            </h2>
            <p className="max-w-md text-[17px] leading-relaxed text-[#261610]/78">
              Set a GPS map zone around your target villages and require{" "}
              <strong>local language consent</strong> before question one ever
              opens.
            </p>
            <div className="flex flex-wrap gap-6 border-t border-[#261610]/15 pt-5 text-xs font-bold">
              <div>
                <div className="font-display text-3xl font-extrabold text-[#B84623]">
                  ±150m
                </div>
                <div className="text-[#261610]/65">GPS Map Zone</div>
              </div>
              <div>
                <div className="font-display text-3xl font-extrabold text-[#0C261C]">
                  90 days
                </div>
                <div className="text-[#261610]/65">Participant Opt Out</div>
              </div>
            </div>
          </motion.div>

          {/* Animated Concentric Radar + Consent Seal */}
          <div className="grid gap-6 sm:grid-cols-12 sm:items-center lg:col-span-7">
            <div className="flex justify-center sm:col-span-6">
              <svg viewBox="0 0 260 260" className="h-64 w-64" aria-hidden="true">
                <circle
                  cx="130"
                  cy="130"
                  r="116"
                  fill="none"
                  stroke="rgba(184,70,35,0.22)"
                  strokeDasharray="6 6"
                  strokeWidth="1.5"
                />
                <motion.circle
                  cx="130"
                  cy="130"
                  r="82"
                  fill="rgba(184,70,35,0.09)"
                  stroke="#B84623"
                  strokeWidth="2.5"
                  animate={{ scale: [0.92, 1.08, 0.92], opacity: [0.65, 1, 0.65] }}
                  transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
                  style={{ transformOrigin: "130px 130px" }}
                />
                <circle cx="130" cy="130" r="42" fill="rgba(13,122,95,0.16)" stroke="#0D7A5F" strokeWidth="1.5" />
                <circle cx="130" cy="130" r="8" fill="#0C261C" />
                <circle cx="158" cy="108" r="6" fill="#10B981" />
                <text x="130" y="248" textAnchor="middle" fill="#261610" fontFamily="monospace" fontSize="11" fontWeight="700">
                  VERIFIED GPS ZONE
                </text>
              </svg>
            </div>

            <motion.div
              initial={{ opacity: 0, rotate: 2, y: 16 }}
              whileInView={{ opacity: 1, rotate: 1, y: 0 }}
              viewport={{ once: false, amount: 0.3 }}
              transition={{ duration: 0.6, ease: EXPO_EASE }}
              className="space-y-4 rounded-3xl bg-[#FFFDF8] p-6 shadow-xl sm:col-span-6"
            >
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E5F1EA] px-3 py-1 font-mono text-[10px] font-bold text-[#0D7A5F]">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                CONSENT SEALED
              </span>
              <p className="font-editorial text-lg italic leading-relaxed text-[#0C261C]">
                &ldquo;Your voice and location stay anonymous for research. You
                may stop anytime or delete your answer within 90 days.&rdquo;
              </p>
              <p className="font-mono text-[11px] text-[#261610]/60">
                Vietnamese · Indonesian · Cebuano · Thai · Swahili
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* =================================================================
          PAGE 04 · FUND BUDGET & GO LIVE (Deep Rainforest Data Cinema)
          ================================================================= */}
      <section
        id="step-04"
        className="relative flex min-h-[100svh] items-center overflow-hidden bg-[#082017] py-24 text-[#F5F8F4]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_70%_35%,rgba(212,242,87,0.14),transparent_58%)]"
        />
        <div className="relative z-10 mx-auto w-full max-w-[1320px] space-y-12 px-5 sm:px-8">
          <div className="grid items-end gap-8 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <span className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-[#D4F257]">
                <Radio className="h-4 w-4 animate-pulse" aria-hidden="true" />
                Page 04 of 09 · Go Live
              </span>
              <h2 className="font-display text-4xl font-extrabold leading-[1.03] sm:text-6xl">
                Lock the budget.{" "}
                <span className="font-editorial font-normal italic text-[#7CECC5]">
                  Reach scouts in seconds.
                </span>
              </h2>
              <p className="max-w-xl text-[17px] leading-relaxed text-white/80">
                No hidden middlemen. Every study shows the exact split before
                publishing live to local scouts across Southeast Asia and global
                hubs.
              </p>
            </div>

            {/* Budget Split Stacked Bar */}
            <div className="space-y-3 rounded-3xl border border-white/15 bg-white/6 p-6 backdrop-blur-sm lg:col-span-5">
              <div className="flex items-baseline justify-between">
                <span className="font-mono text-xs text-white/65">
                  Where every $100 goes
                </span>
                <span className="inline-flex items-center gap-1 font-mono text-[10px] font-bold text-[#7CECC5]">
                  <Lock className="h-3 w-3" aria-hidden="true" />
                  PROTECTED
                </span>
              </div>
              <div className="flex h-5 w-full overflow-hidden rounded-full">
                <div className="h-full w-[78%] bg-[#D4F257]" title="Scout payout 78%" />
                <div className="h-full w-[16%] bg-[#7CECC5]" title="Reviewer 16%" />
                <div className="h-full w-[6%] bg-[#6EE7EE]" title="Platform 6%" />
              </div>
              <div className="flex flex-wrap justify-between gap-2 font-mono text-[11px]">
                <span className="text-[#D4F257]">78% Scout Payout</span>
                <span className="text-[#7CECC5]">16% Reviewer</span>
                <span className="text-[#6EE7EE]">6% Fee</span>
              </div>
            </div>
          </div>

          {/* Geodesic Broadcast Map */}
          <div className="overflow-hidden border-y border-white/15 py-4">
            <svg viewBox="0 0 760 250" className="h-[220px] w-full sm:h-[260px]" aria-hidden="true">
              <circle cx="380" cy="188" r="10" fill="#D4F257" />
              <text
                x="380"
                y="222"
                textAnchor="middle"
                fill="#D4F257"
                fontFamily="monospace"
                fontSize="11"
                fontWeight="700"
              >
                LIVE STUDY DISPATCH
              </text>
              {BROADCAST_PINS.map((pin, idx) => (
                <g key={pin.city}>
                  <motion.path
                    d={`M 380 188 Q ${(380 + pin.x) / 2} ${Math.min(pin.y, 188) - 54} ${pin.x} ${pin.y}`}
                    fill="none"
                    stroke={idx < 4 ? "#D4F257" : "#6EE7EE"}
                    strokeWidth="2.2"
                    strokeOpacity="0.88"
                    initial={{ pathLength: 0 }}
                    whileInView={{ pathLength: 1 }}
                    viewport={{ once: false, amount: 0.25 }}
                    transition={{
                      duration: 0.85,
                      delay: idx * 0.1,
                      ease: EXPO_EASE,
                    }}
                  />
                  <circle
                    cx={pin.x}
                    cy={pin.y}
                    r="6"
                    fill={idx < 4 ? "#7CECC5" : "#6EE7EE"}
                  />
                  <text
                    x={pin.x}
                    y={pin.y - 14}
                    textAnchor="middle"
                    fill="#F8FAFC"
                    fontFamily="monospace"
                    fontSize="11"
                    fontWeight="700"
                  >
                    {pin.city} · {pin.fx}
                  </text>
                </g>
              ))}
            </svg>
          </div>
        </div>
      </section>

      {/* =================================================================
          PAGE 05 · NEARBY STUDIES (Sunlit Gouache Documentary Spread)
          ================================================================= */}
      <section
        id="step-05"
        className="flex min-h-[100svh] items-center bg-[#FFF9F2] py-24 text-[#0C261C]"
      >
        <div className="mx-auto grid w-full max-w-[1320px] items-center gap-12 px-5 sm:px-8 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: false, amount: 0.3 }}
            transition={{ duration: 0.68, ease: EXPO_EASE }}
            className="lg:col-span-7"
          >
            <div className="overflow-hidden rounded-[30px] shadow-2xl">
              <Image
                src="/images/art-scout-community.jpg"
                alt="Hand painted editorial illustration of a local Southeast Asian scout listening to a village farmer"
                width={960}
                height={540}
                sizes="(max-width: 1024px) 100vw, 720px"
                className="h-auto w-full object-cover"
              />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.3 }}
            transition={{ duration: 0.6, ease: EXPO_EASE }}
            className="space-y-6 lg:col-span-5"
          >
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#166534]">
              Page 05 of 09 · Nearby Studies
            </span>
            <h2 className="font-display text-4xl font-extrabold leading-[1.03] sm:text-5xl">
              Trusted neighbors{" "}
              <span className="font-editorial block font-normal italic marker-mint text-[#0C261C]">
                join nearby studies.
              </span>
            </h2>
            <p className="text-[17px] leading-relaxed text-[#0C261C]/76">
              Scouts browse studies matching their language and region, pass a
              quick 3 question readiness quiz, and see take home pay upfront.
            </p>

            {/* Compact Phone Mission Preview */}
            <div className="space-y-3 rounded-3xl border border-[#0C261C]/12 bg-white p-5 shadow-md">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-emerald-700">● Open Nearby</span>
                <span className="font-mono text-[#0C261C]/55">3 Quiz Checks</span>
              </div>
              <div className="divide-y divide-[#0C261C]/10 text-xs">
                <div className="flex items-center justify-between py-2.5">
                  <span className="font-bold">Mekong Salinity Check</span>
                  <span className="font-mono font-extrabold text-[#0D7A5F]">
                    355,880 VND
                  </span>
                </div>
                <div className="flex items-center justify-between py-2.5">
                  <span className="font-bold">Kalimantan Peat Station</span>
                  <span className="font-mono font-extrabold text-[#0D7A5F]">
                    253,600 IDR
                  </span>
                </div>
                <div className="flex items-center justify-between py-2.5">
                  <span className="font-bold">Mindanao Cacao Survey</span>
                  <span className="font-mono font-extrabold text-[#0D7A5F]">
                    867 PHP
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* =================================================================
          PAGE 06 · OFFLINE RECORDING (Field Polaroid Collage)
          ================================================================= */}
      <section
        id="step-06"
        className="flex min-h-[100svh] items-center bg-[#0F261C] py-24 text-[#F5F8F4]"
      >
        <div className="mx-auto grid w-full max-w-[1320px] items-center gap-12 px-5 sm:px-8 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.3 }}
            transition={{ duration: 0.6, ease: EXPO_EASE }}
            className="space-y-6 lg:col-span-5"
          >
            <span className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-amber-300">
              <WifiOff className="h-4 w-4" aria-hidden="true" />
              Page 06 of 09 · Record Offline
            </span>
            <h2 className="font-display text-4xl font-extrabold leading-[1.03] sm:text-6xl">
              Zero signal.{" "}
              <span className="font-editorial block font-normal italic text-[#D4F257]">
                Zero lost stories.
              </span>
            </h2>
            <p className="max-w-md text-[17px] leading-relaxed text-white/80">
              Record clear 45 second voice clips, snap site photos, and lock GPS
              completely offline. Everything saves safely and syncs once back in
              town.
            </p>
            <div className="grid grid-cols-3 gap-4 border-t border-white/15 pt-5 text-xs">
              <div>
                <Mic className="mb-1.5 h-5 w-5 text-[#D4F257]" aria-hidden="true" />
                <div className="font-bold">45s Voice</div>
              </div>
              <div>
                <Camera className="mb-1.5 h-5 w-5 text-[#7CECC5]" aria-hidden="true" />
                <div className="font-bold">Site Photo</div>
              </div>
              <div>
                <MapPin className="mb-1.5 h-5 w-5 text-[#6EE7EE]" aria-hidden="true" />
                <div className="font-bold">Saved GPS</div>
              </div>
            </div>
          </motion.div>

          {/* Polaroid Trail Collage */}
          <motion.div
            initial={{ opacity: 0, rotate: -4, y: 24 }}
            whileInView={{ opacity: 1, rotate: -2, y: 0 }}
            viewport={{ once: false, amount: 0.3 }}
            transition={{ duration: 0.72, ease: EXPO_EASE }}
            className="flex justify-center lg:col-span-7"
          >
            <div className="polaroid-card relative w-full max-w-lg text-[#0C261C]">
              <div
                aria-hidden="true"
                className="absolute -top-3 left-1/2 h-6 w-28 -translate-x-1/2 rotate-[-1.5deg] bg-[#F4D37E]/80 shadow-xs"
              />
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-sm">
                <Image
                  src="/images/highland-trail.jpg"
                  alt="Sunlit earthen trail winding through tropical highland trees"
                  fill
                  sizes="(max-width: 1024px) 100vw, 520px"
                  className="object-cover"
                />
              </div>
              <div className="mt-3 flex items-center justify-between font-mono text-[11px] font-bold">
                <span>Saved in Offline Queue</span>
                <span className="text-[#0D7A5F]">Auto Sync Ready</span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* =================================================================
          PAGE 07 · AUTO-SYNC & SMART FRAUD FILTER (Midnight Blueprint)
          ================================================================= */}
      <section
        id="step-07"
        className="blueprint-grid flex min-h-[100svh] items-center bg-[#0B1822] py-24 text-[#EAF2F7]"
      >
        <div className="mx-auto grid w-full max-w-[1320px] items-center gap-12 px-5 sm:px-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#6EE7EE]">
              Page 07 of 09 · Smart Screening
            </span>
            <h2 className="font-display text-4xl font-extrabold leading-[1.03] sm:text-6xl">
              Bad data gets{" "}
              <span className="font-editorial block font-normal italic text-[#D4F257]">
                stopped automatically.
              </span>
            </h2>
            <p className="max-w-md text-[17px] leading-relaxed text-white/78">
              Before a human reviewer even clicks play, Clarifield checks GPS
              distance, duplicate photos, and hidden check questions.
            </p>
          </div>

          {/* 4-Stage Visual Screening Funnel */}
          <div className="relative space-y-5 overflow-hidden rounded-3xl border border-white/14 bg-[#0F2231]/90 p-7 sm:p-9 lg:col-span-7">
            <motion.div
              aria-hidden="true"
              animate={{ x: ["-20%", "120%"] }}
              transition={{ duration: 3.4, repeat: Infinity, ease: "linear" }}
              className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-transparent via-[#6EE7EE]/15 to-transparent"
            />
            {SCREEN_FUNNEL.map((row, idx) => (
              <div key={row.label} className="relative z-10 space-y-1.5">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span>{row.label}</span>
                  <span className="font-mono text-[#D4F257]">
                    {row.count} ({row.pct}%)
                  </span>
                </div>
                <div className="h-4 overflow-hidden rounded-full bg-white/10">
                  <motion.div
                    initial={{ scaleX: 0 }}
                    whileInView={{ scaleX: row.pct / 100 }}
                    viewport={{ once: false, amount: 0.35 }}
                    transition={{
                      duration: 0.7,
                      delay: idx * 0.1,
                      ease: EXPO_EASE,
                    }}
                    style={{
                      backgroundColor: row.color,
                      transformOrigin: "left",
                    }}
                    className="h-full rounded-full"
                  />
                </div>
              </div>
            ))}
            <p className="relative z-10 border-t border-white/12 pt-4 font-mono text-xs text-rose-300">
              24 flagged entries paused before any money leaves your budget
            </p>
          </div>
        </div>
      </section>

      {/* =================================================================
          PAGE 08 · HUMAN QUALITY REVIEW (Archival Botanical Collage)
          ================================================================= */}
      <section
        id="step-08"
        className="flex min-h-[100svh] items-center bg-[#EDF2F6] py-24 text-[#0C1720]"
      >
        <div className="mx-auto grid w-full max-w-[1320px] items-center gap-12 px-5 sm:px-8 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: false, amount: 0.3 }}
            transition={{ duration: 0.68, ease: EXPO_EASE }}
            className="lg:col-span-6"
          >
            <div className="overflow-hidden rounded-[30px] shadow-2xl">
              <Image
                src="/images/art-audio-botanical.jpg"
                alt="Mixed media collage with pressed leaves, golden soundwave ribbons, and compass needle"
                width={960}
                height={540}
                sizes="(max-width: 1024px) 100vw, 620px"
                className="h-auto w-full object-cover"
              />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.3 }}
            transition={{ duration: 0.6, ease: EXPO_EASE }}
            className="space-y-6 lg:col-span-6"
          >
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#0E7490]">
              Page 08 of 09 · Quality Review Desk
            </span>
            <h2 className="font-display text-4xl font-extrabold leading-[1.03] sm:text-5xl">
              Real reviewers check{" "}
              <span className="font-editorial font-normal italic marker-mint text-[#0C1720]">
                voice, nuance &amp; truth.
              </span>
            </h2>
            <p className="max-w-lg text-[17px] leading-relaxed text-[#0C1720]/76">
              Native language reviewers listen blind, score 5 quality checks,
              and approve, ask to retake, or hold payment.
            </p>

            {/* 5-Bar Quality Score Equalizer */}
            <div className="rounded-3xl bg-white p-6 shadow-md">
              <div className="mb-4 flex items-baseline justify-between">
                <span className="font-mono text-xs font-bold text-[#0E7490]">
                  5-Point Quality Score
                </span>
                <span className="font-display text-3xl font-extrabold text-[#0C1720]">
                  96%
                </span>
              </div>
              <div className="flex h-36 items-end justify-between gap-3 border-b border-[#0C1720]/12 pb-2">
                {QUALITY_BARS.map((bar, idx) => (
                  <div
                    key={bar.label}
                    className="flex h-full flex-1 flex-col items-center justify-end gap-1.5"
                  >
                    <span className="font-mono text-[10px] font-bold">
                      {bar.score}
                    </span>
                    <motion.div
                      initial={{ scaleY: 0 }}
                      whileInView={{ scaleY: bar.pct / 100 }}
                      viewport={{ once: false, amount: 0.35 }}
                      transition={{
                        duration: 0.65,
                        delay: idx * 0.08,
                        ease: EXPO_EASE,
                      }}
                      style={{
                        backgroundColor: bar.color,
                        transformOrigin: "bottom",
                      }}
                      className="h-24 w-full rounded-t-xl"
                    />
                    <span className="truncate font-mono text-[9.5px] text-[#0C1720]/65">
                      {bar.label}
                    </span>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex flex-wrap gap-2 text-xs font-bold">
                <span className="rounded-full bg-[#0D7A5F] px-3.5 py-1 text-white">
                  Approve &amp; Pay
                </span>
                <span className="rounded-full bg-amber-100 px-3.5 py-1 text-amber-900">
                  Ask to Retake
                </span>
                <span className="rounded-full bg-rose-100 px-3.5 py-1 text-rose-800">
                  Reject &amp; Hold
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* =================================================================
          PAGE 09 · INSTANT PAYOUT & CLEAN DOWNLOADS (Perforated Receipt)
          ================================================================= */}
      <section
        id="step-09"
        className="flex min-h-[100svh] items-center bg-[#F5E6D8] py-24 text-[#261610]"
      >
        <div className="mx-auto grid w-full max-w-[1320px] items-center gap-12 px-5 sm:px-8 lg:grid-cols-12">
          {/* Left Perforated Local Payout Receipt */}
          <motion.div
            initial={{ opacity: 0, rotate: -1.5, y: 20 }}
            whileInView={{ opacity: 1, rotate: -0.6, y: 0 }}
            viewport={{ once: false, amount: 0.3 }}
            transition={{ duration: 0.65, ease: EXPO_EASE }}
            className="lg:col-span-5"
          >
            <div className="receipt-ticket overflow-hidden rounded-t-3xl p-7">
              <div className="flex items-center justify-between text-xs font-bold text-[#B84623]">
                <span className="inline-flex items-center gap-1.5">
                  <Wallet className="h-4 w-4" aria-hidden="true" />
                  LOCAL PAYOUT RECEIPT
                </span>
                <span className="inline-flex items-center gap-1 text-emerald-700">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  Paid
                </span>
              </div>
              <p className="font-display mt-4 text-5xl font-extrabold text-[#0C261C]">
                355,880 VND
              </p>
              <p className="mt-1 font-mono text-xs text-[#261610]/65">
                Also settles in IDR · PHP · THB · KES · PEN · INR · MXN
              </p>
              <dl className="mt-6 space-y-2 border-t border-dashed border-[#261610]/20 pt-4 font-mono text-xs">
                <div className="flex justify-between">
                  <dt className="text-[#261610]/60">Quality score</dt>
                  <dd className="font-bold">96%</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#261610]/60">Settlement time</dt>
                  <dd className="font-bold text-emerald-800">Instant</dd>
                </div>
              </dl>
            </div>
            <div className="receipt-perforation h-3 rotate-180 bg-transparent" />
          </motion.div>

          {/* Right Exports & Final CTA */}
          <div className="space-y-6 lg:col-span-7">
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#B84623]">
              Page 09 of 09 · Payout &amp; Downloads
            </span>
            <h2 className="font-display text-4xl font-extrabold leading-[1.03] sm:text-6xl">
              Scouts paid fairly.{" "}
              <span className="font-editorial block font-normal italic marker-citron text-[#0C261C]">
                Clean data in one click.
              </span>
            </h2>
            <p className="max-w-xl text-[17px] leading-relaxed text-[#261610]/78">
              Download analysis ready spreadsheets, clear documentation, and
              complete proof folders ready for journals, donors, and boards.
            </p>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-2 rounded-2xl bg-white p-5 shadow-md">
                <FileSpreadsheet className="h-6 w-6 text-[#0D7A5F]" aria-hidden="true" />
                <div className="font-display text-lg font-extrabold">
                  Excel &amp; CSV
                </div>
                <p className="text-xs text-[#261610]/65">
                  Clean columns ready for Stata, R, or Excel.
                </p>
              </div>
              <div className="space-y-2 rounded-2xl bg-[#0C261C] p-5 text-[#FAF7F0] shadow-md">
                <FileText className="h-6 w-6 text-[#D4F257]" aria-hidden="true" />
                <div className="font-display text-lg font-extrabold">
                  Data Guide
                </div>
                <p className="text-xs text-white/75">
                  Full sampling plan &amp; column definitions.
                </p>
              </div>
              <div className="space-y-2 rounded-2xl bg-[#B84623] p-5 text-white shadow-md">
                <FileArchive className="h-6 w-6 text-[#FDE68A]" aria-hidden="true" />
                <div className="font-display text-lg font-extrabold">
                  Proof ZIP
                </div>
                <p className="text-xs text-white/85">
                  All records, checksums &amp; summaries bundled.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={() =>
                  openAuthModal(currentUser?.role ?? "organization")
                }
                className="inline-flex min-h-[54px] items-center gap-2 rounded-full bg-[#0C261C] px-8 text-sm font-bold text-[#D4F257] transition-transform hover:-translate-y-0.5 cursor-pointer"
              >
                <span>
                  {currentUser
                    ? "Enter Your Workspace"
                    : "Sign In to Launch Your Study"}
                </span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#261610]/68">
                <Download className="h-4 w-4 text-[#B84623]" aria-hidden="true" />
                Ready in under 48 hours
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
