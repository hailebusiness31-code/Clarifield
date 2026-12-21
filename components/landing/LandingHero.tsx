"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import {
  ArrowDown,
  ArrowUpRight,
  Camera,
  CheckCircle2,
  MapPin,
  Mic,
} from "lucide-react";
import { NETWORK_TRACTION_STATS } from "@/lib/clarifield-seed";
import { useClarifield } from "@/lib/clarifield-context";
import {
  EXPO_EASE,
  KineticActionButton,
  NumberPopIn,
  SNAPPY_EASE,
  TextReveal,
} from "@/components/ui/interactive-primitives";

const WAVE_BARS = [28, 56, 88, 42, 74, 96, 52, 68, 36, 84, 62, 92, 46, 30];

export function LandingHero() {
  const { currentUser, openAuthModal } = useClarifield();

  return (
    <section
      id="top-hero"
      className="relative flex min-h-[100svh] w-full flex-col justify-end overflow-hidden bg-[#0A2017] text-[#FAF7F0]"
    >
      {/* Full-bleed Nature Photography Backdrop */}
      <motion.div
        initial={{ scale: 1.07 }}
        animate={{ scale: 1 }}
        transition={{ duration: 1.35, ease: EXPO_EASE }}
        className="pointer-events-none absolute inset-0"
      >
        <Image
          src="/images/hero-highlands.jpg"
          alt="Sunlit emerald highland ridges and river valley representing Clarifield global and Southeast Asia field corridors"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
      </motion.div>

      {/* Atmospheric forest to dawn gradient scrim */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#061811]/95 via-[#092117]/48 to-[#0B2318]/44"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#061811]/88 via-[#071A12]/42 to-transparent"
      />

      <div className="relative z-10 mx-auto w-full max-w-[1320px] px-5 pt-28 pb-12 sm:px-8 sm:pb-14">
        <div className="grid items-end gap-10 lg:grid-cols-12">
          {/* Left Editorial Headline */}
          <div className="lg:col-span-8">
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: SNAPPY_EASE }}
              className="font-editorial text-xl italic text-[#F4D37E] sm:text-2xl"
            >
              Real voices. Real proof. Worldwide.
            </motion.p>

            <h1 className="font-display mt-3 text-4xl font-extrabold leading-[1.01] tracking-tight text-[#FAF7F0] sm:text-6xl lg:text-[78px]">
              <TextReveal>Hear the field</TextReveal>
              <span className="mt-2 block">
                <span className="font-editorial font-normal italic text-[#0C261C] marker-citron">
                  before you decide.
                </span>
              </span>
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.22, ease: SNAPPY_EASE }}
              className="mt-6 max-w-xl text-[17px] leading-[1.65] text-[#FAF7F0]/92 sm:text-[19px]"
            >
              Local scouts across Southeast Asia and global frontiers capture{" "}
              <span className="font-semibold text-[#D4F257]">
                voice, photo, and GPS proof
              </span>{" "}
              offline. Independent reviewers verify every answer before instant
              local payout.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.34, ease: SNAPPY_EASE }}
              className="mt-8 flex flex-wrap items-center gap-4"
            >
              <KineticActionButton
                onClick={() => {
                  document
                    .getElementById("step-01")
                    ?.scrollIntoView({ behavior: "smooth" });
                }}
                icon={<ArrowDown className="h-4 w-4" aria-hidden="true" />}
                className="min-h-[54px] bg-[#D4F257] px-7 text-sm font-extrabold text-[#0C261C] shadow-lg"
              >
                See all 9 pages
              </KineticActionButton>

              <button
                type="button"
                onClick={() =>
                  openAuthModal(currentUser?.role ?? "organization")
                }
                className="inline-flex min-h-[54px] items-center gap-2 rounded-full border border-[#FAF7F0]/55 bg-[#0C261C]/35 px-6 text-sm font-semibold text-[#FAF7F0] backdrop-blur-sm transition-colors hover:border-[#FAF7F0] hover:bg-[#FAF7F0] hover:text-[#0C261C] cursor-pointer"
              >
                <span>
                  {currentUser ? "Open Workspace" : "Sign In to Start"}
                </span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </motion.div>
          </div>

          {/* Right Floating Live Field Proof Card */}
          <motion.aside
            initial={{ opacity: 0, y: 26, rotate: 2 }}
            animate={{ opacity: 1, y: 0, rotate: 1.5 }}
            transition={{ duration: 0.85, delay: 0.28, ease: EXPO_EASE }}
            className="hidden lg:col-span-4 lg:block"
            aria-label="Preview of a verified field submission"
          >
            <div className="rounded-3xl border border-white/20 bg-[#0D241B]/82 p-5 text-[#FAF7F0] shadow-2xl backdrop-blur-md">
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 font-bold text-[#7CECC5]">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-[#7CECC5]" />
                  Live Field Capture
                </span>
                <span className="font-mono text-[11px] text-white/70">
                  Mekong · VN
                </span>
              </div>

              <div className="mt-4 flex items-center gap-2 rounded-2xl bg-white/10 p-3">
                <Mic className="h-4 w-4 shrink-0 text-[#D4F257]" aria-hidden="true" />
                <div className="flex h-7 flex-1 items-center gap-1" aria-hidden="true">
                  {WAVE_BARS.map((h, i) => (
                    <motion.span
                      key={i}
                      animate={{
                        scaleY: [0.45, h / 100, 0.55],
                      }}
                      transition={{
                        duration: 1.1 + (i % 4) * 0.18,
                        repeat: Infinity,
                        ease: "easeInOut",
                      }}
                      className="h-full flex-1 origin-center rounded-full bg-[#D4F257]"
                    />
                  ))}
                </div>
                <span className="font-mono text-[10px] text-white/80">0:32</span>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2.5 text-[11px]">
                <div className="flex items-center gap-2 rounded-xl bg-white/8 px-3 py-2">
                  <Camera className="h-3.5 w-3.5 text-[#7CECC5]" aria-hidden="true" />
                  <span>Photo Sealed</span>
                </div>
                <div className="flex items-center gap-2 rounded-xl bg-white/8 px-3 py-2">
                  <MapPin className="h-3.5 w-3.5 text-[#F4D37E]" aria-hidden="true" />
                  <span>GPS ±3.1m</span>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-white/14 pt-3 text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#7CECC5]">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  Reviewed 96%
                </span>
                <span className="font-mono font-bold text-[#D4F257]">
                  Paid Instantly
                </span>
              </div>
            </div>
          </motion.aside>
        </div>

        {/* Borderless Network Traction Strip */}
        <motion.dl
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.44, ease: SNAPPY_EASE }}
          className="mt-12 grid max-w-5xl grid-cols-1 gap-6 border-t border-[#FAF7F0]/25 pt-6 sm:grid-cols-3 sm:gap-10"
        >
          <div>
            <dd className="font-display text-4xl font-extrabold tracking-tight text-[#D4F257] sm:text-5xl">
              <NumberPopIn value={NETWORK_TRACTION_STATS.researchOrganizations} />
            </dd>
            <dt className="mt-0.5 text-sm font-bold text-[#FAF7F0]">
              Research Organizations
            </dt>
          </div>

          <div>
            <dd className="font-display text-4xl font-extrabold tracking-tight text-[#FAF7F0] sm:text-5xl">
              <NumberPopIn
                value={NETWORK_TRACTION_STATS.vietnamScouts}
                suffix="+"
              />
            </dd>
            <dt className="mt-0.5 text-sm font-bold text-[#FAF7F0]">
              Local Scouts in Vietnam &amp; SEA
            </dt>
          </div>

          <div>
            <dd className="font-display text-4xl font-extrabold tracking-tight text-[#7CECC5] sm:text-5xl">
              <NumberPopIn value={NETWORK_TRACTION_STATS.independentVerifiers} />
            </dd>
            <dt className="mt-0.5 text-sm font-bold text-[#FAF7F0]">
              Language &amp; Quality Reviewers
            </dt>
          </div>
        </motion.dl>
      </div>
    </section>
  );
}
