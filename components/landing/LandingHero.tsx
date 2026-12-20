"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { useClarifield } from "@/lib/clarifield-context";
import {
  EXPO_EASE,
  KineticActionButton,
  SNAPPY_EASE,
  TextReveal,
} from "@/components/ui/interactive-primitives";

export function LandingHero() {
  const { openAuthModal } = useClarifield();

  return (
    <section
      id="top-hero"
      className="relative flex min-h-[92svh] w-full flex-col justify-end overflow-hidden bg-[#0A2017] text-[#FAF7F0]"
    >
      {/* Full-bleed Nature Photography Backdrop (Vietnam Central Highlands) */}
      <motion.div
        initial={{ scale: 1.07 }}
        animate={{ scale: 1 }}
        transition={{ duration: 1.3, ease: EXPO_EASE }}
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

      {/* Warm natural forest-to-amber sunrise atmospheric gradient scrim */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#071A12]/92 via-[#092117]/48 to-[#0B2318]/45"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#071A12]/82 via-[#071A12]/38 to-transparent"
      />

      {/* Open, un-boxed editorial typography */}
      <div className="relative z-10 mx-auto w-full max-w-[1320px] px-5 pt-32 pb-14 sm:px-8 sm:pb-20">
        <div className="max-w-3xl">
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: SNAPPY_EASE }}
            className="font-editorial text-xl italic text-[#F4D37E] sm:text-2xl"
          >
            Built for places where roads end and real data begins.
          </motion.p>

          <h1 className="font-display mt-4 text-4xl font-extrabold leading-[1.04] tracking-tight text-[#FAF7F0] sm:text-6xl lg:text-[72px]">
            <TextReveal>Hear communities</TextReveal>
            <span className="font-editorial mt-1 block font-normal italic text-[#D4F257]">
              <TextReveal delay={0.1}>in their own voice.</TextReveal>
            </span>
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.22, ease: SNAPPY_EASE }}
            className="mt-6 max-w-2xl text-[17px] leading-[1.68] text-[#FAF7F0]/92 sm:text-[19px]"
          >
            Clarifield connects research teams directly with local gatekeepers
            in remote highlands and deltas. Capture offline with voice, photo,
            and GPS proof—cross-validated by dialect peers and paid straight
            through escrow.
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
              Read how it works
            </KineticActionButton>

            <button
              type="button"
              onClick={() => openAuthModal("organization")}
              className="inline-flex min-h-[54px] items-center gap-2 rounded-full border border-[#FAF7F0]/45 bg-[#0C261C]/35 px-6 text-sm font-semibold text-[#FAF7F0] backdrop-blur-sm transition-colors hover:border-[#FAF7F0] hover:bg-[#FAF7F0] hover:text-[#0C261C] cursor-pointer"
            >
              <span>Try live workspace</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </motion.div>
        </div>

        {/* Clean borderless typographic facts row (zero boxes) */}
        <motion.dl
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.46, ease: SNAPPY_EASE }}
          className="mt-14 grid max-w-4xl grid-cols-1 gap-6 border-t border-[#FAF7F0]/22 pt-7 sm:grid-cols-3 sm:gap-8"
        >
          <div>
            <dt className="text-xs font-medium text-[#FAF7F0]/70">
              Middleman travel overhead cut
            </dt>
            <dd className="font-display mt-1 text-2xl font-extrabold text-[#D4F257] sm:text-3xl">
              30–40%
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-[#FAF7F0]/70">
              Capture where cell signal drops
            </dt>
            <dd className="font-display mt-1 text-2xl font-extrabold text-[#FAF7F0] sm:text-3xl">
              Offline-first
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-[#FAF7F0]/70">
              Pilot highland corridor
            </dt>
            <dd className="mt-1">
              <Link
                href="/workspace/collector"
                className="font-display inline-flex items-center gap-1 text-2xl font-extrabold text-[#7CECC5] transition-colors hover:text-[#D4F257] sm:text-3xl"
              >
                Nam Trà My
              </Link>
            </dd>
          </div>
        </motion.dl>
      </div>
    </section>
  );
}
