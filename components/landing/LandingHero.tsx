"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { NETWORK_TRACTION_STATS } from "@/lib/clarifield-seed";
import { useClarifield } from "@/lib/clarifield-context";
import {
  EXPO_EASE,
  KineticActionButton,
  NumberPopIn,
  SNAPPY_EASE,
  TextReveal,
} from "@/components/ui/interactive-primitives";

export function LandingHero() {
  const { currentUser, openAuthModal } = useClarifield();

  return (
    <section
      id="top-hero"
      className="relative flex min-h-[95svh] w-full flex-col justify-end overflow-hidden bg-[#0A2017] text-[#FAF7F0]"
    >
      {/* Full-bleed Nature Photography Backdrop (Vietnam Central Highlands) */}
      <motion.div
        initial={{ scale: 1.07 }}
        animate={{ scale: 1 }}
        transition={{ duration: 1.35, ease: EXPO_EASE }}
        className="pointer-events-none absolute inset-0"
      >
        <Image
          src="/images/hero-highlands.jpg"
          alt="Misty emerald ridges and sunlit river valley in Vietnam Central Highlands"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
      </motion.div>

      {/* Atmospheric forest-to-dawn scrim for crisp editorial legibility */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#061811]/95 via-[#092117]/48 to-[#0B2318]/44"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#061811]/86 via-[#071A12]/42 to-transparent"
      />

      {/* Open, zero-box editorial hero composition */}
      <div className="relative z-10 mx-auto w-full max-w-[1320px] px-5 pt-32 pb-12 sm:px-8 sm:pb-16">
        <div className="max-w-3xl">
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: SNAPPY_EASE }}
            className="font-editorial text-xl italic text-[#F4D37E] sm:text-2xl"
          >
            Primary field evidence, designed for rigorous researchers.
          </motion.p>

          <h1 className="font-display mt-4 text-4xl font-extrabold leading-[1.03] tracking-tight text-[#FAF7F0] sm:text-6xl lg:text-[74px]">
            <TextReveal>From study design</TextReveal>
            <span className="font-editorial mt-1 block font-normal italic text-[#D4F257]">
              <TextReveal delay={0.1}>to verified ground truth.</TextReveal>
            </span>
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.22, ease: SNAPPY_EASE }}
            className="mt-6 max-w-2xl text-[17px] leading-[1.68] text-[#FAF7F0]/92 sm:text-[19px]"
          >
            Define sampling quotas, build multi-type questionnaires with built-in
            honeypots, and dispatch directly to vetted community scouts across
            Vietnam. Every observation returns with voice, photo, GPS, and FPIC
            consent—audited blind before escrow pays out.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.34, ease: SNAPPY_EASE }}
            className="mt-9 flex flex-wrap items-center gap-4"
          >
            <KineticActionButton
              onClick={() => {
                document
                  .getElementById("journey")
                  ?.scrollIntoView({ behavior: "smooth" });
              }}
              icon={<ArrowDown className="h-4 w-4" aria-hidden="true" />}
              className="min-h-[54px] bg-[#D4F257] px-7 text-sm font-extrabold text-[#0C261C] shadow-lg"
            >
              Walk through all 10 steps
            </KineticActionButton>

            <button
              type="button"
              onClick={() => openAuthModal(currentUser?.role ?? "organization")}
              className="inline-flex min-h-[54px] items-center gap-2 rounded-full border border-[#FAF7F0]/50 bg-[#0C261C]/30 px-6 text-sm font-semibold text-[#FAF7F0] backdrop-blur-sm transition-colors hover:border-[#FAF7F0] hover:bg-[#FAF7F0] hover:text-[#0C261C] cursor-pointer"
            >
              <span>
                {currentUser ? "Open your workspace" : "Sign in to launch a study"}
              </span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </motion.div>
        </div>

        {/* Borderless Network Traction Strip (15 / 100 / 20) */}
        <motion.dl
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.44, ease: SNAPPY_EASE }}
          className="mt-14 grid max-w-5xl grid-cols-1 gap-7 border-t border-[#FAF7F0]/24 pt-7 sm:grid-cols-3 sm:gap-10"
        >
          <div className="space-y-1">
            <dd className="font-display text-4xl font-extrabold tracking-tight text-[#D4F257] sm:text-5xl">
              <NumberPopIn value={NETWORK_TRACTION_STATS.researchOrganizations} />
            </dd>
            <dt className="text-sm font-bold text-[#FAF7F0]">
              Research Organizations
            </dt>
            <p className="text-xs leading-relaxed text-[#FAF7F0]/72">
              Universities, policy labs &amp; ESG teams commissioning primary
              studies
            </p>
          </div>

          <div className="space-y-1">
            <dd className="font-display text-4xl font-extrabold tracking-tight text-[#FAF7F0] sm:text-5xl">
              <NumberPopIn value={NETWORK_TRACTION_STATS.vietnamScouts} />
            </dd>
            <dt className="text-sm font-bold text-[#FAF7F0]">
              Local Scouts across Vietnam
            </dt>
            <p className="text-xs leading-relaxed text-[#FAF7F0]/72">
              Sơn La, Nam Trà My, Đắk Lắk &amp; Mekong Delta community
              gatekeepers
            </p>
          </div>

          <div className="space-y-1">
            <dd className="font-display text-4xl font-extrabold tracking-tight text-[#7CECC5] sm:text-5xl">
              <NumberPopIn value={NETWORK_TRACTION_STATS.independentVerifiers} />
            </dd>
            <dt className="text-sm font-bold text-[#FAF7F0]">
              Independent Verifiers
            </dt>
            <p className="text-xs leading-relaxed text-[#FAF7F0]/72">
              Dialect &amp; methodology specialists auditing every packet blind
            </p>
          </div>
        </motion.dl>
      </div>
    </section>
  );
}
