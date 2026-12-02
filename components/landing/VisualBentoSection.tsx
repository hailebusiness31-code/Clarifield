"use client";

import { motion } from "framer-motion";
import {
  AudioLines,
  BarChart3,
  Database,
  GraduationCap,
  LocateFixed,
  Radar,
  Sprout,
  Wallet,
} from "lucide-react";

const BENTO_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const ACOUSTIC_BARS = [
  0.34, 0.72, 0.56, 0.91, 0.64, 0.85, 0.42, 0.96, 0.78, 0.51, 0.88, 0.63, 0.74,
  0.46, 0.82, 0.58, 0.69, 0.38,
];

const COMPACT_DOMAINS = [
  {
    icon: GraduationCap,
    title: "Academic & NGO M&E",
    tag: "Cusco · Assam",
  },
  {
    icon: Database,
    title: "Low-Resource AI Corpora",
    tag: "Rift Valley · 48kHz",
  },
  {
    icon: Sprout,
    title: "Climate & Carbon MRV",
    tag: "Mekong · ±3.1m",
  },
  {
    icon: BarChart3,
    title: "Frontier Market Pulse",
    tag: "Oaxaca · <24h",
  },
] as const;

export function VisualBentoSection() {
  return (
    <section
      id="architecture"
      className="border-t border-slate-200/80 bg-white py-14 sm:py-20"
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.55, ease: BENTO_EASE }}
          className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end"
        >
          <div>
            <span className="font-mono text-xs font-medium text-emerald-700">
              EVIDENCE ARCHITECTURE
            </span>
            <h2 className="mt-1 text-2xl font-semibold tracking-[-0.025em] text-slate-900 sm:text-3xl">
              Built on cryptographic proof, not middleman trust.
            </h2>
          </div>
          <span className="font-mono text-xs text-slate-500">
            6-ARTIFACT CUSTODY CHAIN
          </span>
        </motion.div>

        {/* Visual Bento Grid */}
        <div className="mt-8 grid gap-4 md:grid-cols-12">
          {/* TILE 1: Native Dialect Voice + FPIC Lock (7 cols) */}
          <motion.article
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, ease: BENTO_EASE }}
            className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-[#FAF9F6] p-5 sm:p-6 md:col-span-7"
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold text-slate-800">
                <AudioLines
                  className="h-4 w-4 text-emerald-600"
                  aria-hidden="true"
                />
                DIALECT VOICE + FPIC LOCK
              </span>
              <span className="rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-mono text-[11px] font-medium text-emerald-800">
                97% Semantic Match
              </span>
            </div>

            {/* Animated Waveform Graphic */}
            <div className="my-6 rounded-xl border border-slate-200/80 bg-white p-4">
              <div
                className="flex h-16 items-center gap-1.5"
                aria-hidden="true"
              >
                {ACOUSTIC_BARS.map((bar, idx) => (
                  <motion.span
                    key={idx}
                    animate={{
                      height: [
                        `${Math.max(20, bar * 45)}%`,
                        `${Math.max(30, bar * 100)}%`,
                        `${Math.max(20, bar * 52)}%`,
                      ],
                    }}
                    transition={{
                      duration: 1.1 + (idx % 5) * 0.14,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                    className="flex-1 rounded-full bg-emerald-500/85"
                  />
                ))}
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5 font-mono text-[10px] text-slate-600">
                {["Quechua", "Kalenjin", "Vietnamese", "Assamese", "Zapotec"].map(
                  (lang) => (
                    <span
                      key={lang}
                      className="rounded border border-slate-200 bg-[#FAF9F6] px-2 py-0.5"
                    >
                      {lang}
                    </span>
                  )
                )}
              </div>
            </div>

            <p className="text-sm font-medium text-slate-700">
              Spoken responses & revocable consent bound directly to SHA-256.
            </p>
          </motion.article>

          {/* TILE 2: Sub-5m GNSS Parcel Grid (5 cols) */}
          <motion.article
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, delay: 0.06, ease: BENTO_EASE }}
            className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-slate-900 p-5 text-zinc-100 sm:p-6 md:col-span-5"
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold text-zinc-100">
                <LocateFixed
                  className="h-4 w-4 text-emerald-400"
                  aria-hidden="true"
                />
                GNSS GEOFENCE
              </span>
              <span className="font-mono text-xs text-emerald-400">±2.6m</span>
            </div>

            {/* Animated Parcel Radar SVG */}
            <div className="relative my-5 flex h-32 items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-[#09090B]">
              <svg
                viewBox="0 0 260 130"
                className="h-full w-full"
                aria-hidden="true"
              >
                <path
                  d="M0 32 H260 M0 65 H260 M0 98 H260 M52 0 V130 M104 0 V130 M156 0 V130 M208 0 V130"
                  stroke="rgba(255,255,255,0.07)"
                  strokeWidth="1"
                />
                <circle
                  cx="130"
                  cy="65"
                  r="44"
                  fill="rgba(16,185,129,0.10)"
                  stroke="#10B981"
                  strokeWidth="1.25"
                  strokeDasharray="4 3"
                />
                <circle
                  cx="130"
                  cy="65"
                  r="22"
                  fill="none"
                  stroke="rgba(52,211,153,0.35)"
                  strokeWidth="1"
                />
                <circle cx="130" cy="65" r="4.5" fill="#10B981" />
              </svg>
            </div>

            <p className="text-sm font-medium text-zinc-300">
              Hardware GNSS + barometric altitude lock inside target parcels.
            </p>
          </motion.article>

          {/* TILE 3: Anti-Collusion & Honeypot Graph (5 cols) */}
          <motion.article
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, delay: 0.1, ease: BENTO_EASE }}
            className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-[#FAF9F6] p-5 sm:p-6 md:col-span-5"
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold text-slate-800">
                <Radar className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                ANTI-COLLUSION RADAR
              </span>
              <span className="rounded-md border border-rose-200 bg-rose-50 px-2 py-0.5 font-mono text-[10px] font-semibold text-rose-700">
                1 SPOOF BLOCKED
              </span>
            </div>

            {/* Node Graph Visual */}
            <div className="my-5 rounded-xl border border-slate-200/80 bg-white p-3.5">
              <svg
                viewBox="0 0 260 112"
                className="h-28 w-full"
                aria-hidden="true"
              >
                <line
                  x1="48"
                  y1="30"
                  x2="122"
                  y2="56"
                  stroke="#10B981"
                  strokeWidth="1.5"
                />
                <line
                  x1="44"
                  y1="82"
                  x2="122"
                  y2="56"
                  stroke="#10B981"
                  strokeWidth="1.5"
                />
                <line
                  x1="122"
                  y1="56"
                  x2="208"
                  y2="34"
                  stroke="#E11D48"
                  strokeWidth="1.5"
                  strokeDasharray="4 3"
                />
                <line
                  x1="122"
                  y1="56"
                  x2="202"
                  y2="84"
                  stroke="#10B981"
                  strokeWidth="1.5"
                />

                <circle cx="48" cy="30" r="7" fill="#10B981" />
                <circle cx="44" cy="82" r="7" fill="#10B981" />
                <circle cx="122" cy="56" r="9" fill="#0F172A" />
                <circle cx="202" cy="84" r="7" fill="#10B981" />
                <circle cx="208" cy="34" r="8" fill="#E11D48" />
              </svg>
              <div className="flex items-center justify-between font-mono text-[10px] text-slate-500">
                <span className="text-emerald-700">● Verified Velocity</span>
                <span className="text-rose-600">● 118 km/h Quarantine</span>
              </div>
            </div>

            <p className="text-sm font-medium text-slate-700">
              GPS velocity math & embedded honeypots isolate spoofed farms.
            </p>
          </motion.article>

          {/* TILE 4: Multi-Currency Escrow & Cost Split (7 cols) */}
          <motion.article
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, delay: 0.14, ease: BENTO_EASE }}
            className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-[#FAF9F6] p-5 sm:p-6 md:col-span-7"
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold text-slate-800">
                <Wallet className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                DIRECT MULTI-CURRENCY ESCROW
              </span>
              <span className="font-mono text-xs font-semibold text-emerald-700">
                &lt; 4.5m Settlement
              </span>
            </div>

            <div className="my-5 space-y-4 rounded-xl border border-slate-200/80 bg-white p-4">
              {/* Currency Flow Pills */}
              <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
                <span className="rounded-lg bg-slate-900 px-3 py-1.5 font-semibold text-white">
                  USD / EUR VAULT
                </span>
                <span className="text-emerald-600">──────▶</span>
                <div className="flex flex-wrap gap-1.5">
                  {["PEN", "VND", "KES", "INR", "MXN"].map((cur) => (
                    <span
                      key={cur}
                      className="rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-800"
                    >
                      {cur}
                    </span>
                  ))}
                </div>
              </div>

              {/* Visual Efficiency Bar (Replaces Long Comparison Table) */}
              <div className="space-y-2 pt-1">
                <div>
                  <div className="flex justify-between font-mono text-[11px]">
                    <span className="font-semibold text-slate-900">
                      Clarifield Direct Protocol
                    </span>
                    <span className="font-semibold text-emerald-700">
                      84% Reaches Field
                    </span>
                  </div>
                  <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <motion.div
                      initial={{ width: "0%" }}
                      whileInView={{ width: "84%" }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.9, ease: BENTO_EASE }}
                      className="h-full rounded-full bg-emerald-500"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between font-mono text-[11px] text-slate-500">
                    <span>Traditional Fly-In Agency</span>
                    <span>40% Lost in Transit</span>
                  </div>
                  <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full w-[58%] rounded-full bg-slate-300" />
                  </div>
                </div>
              </div>
            </div>

            <p className="text-sm font-medium text-slate-700">
              Zero subcontractor skimming—automated FX-locked local payouts.
            </p>
          </motion.article>
        </div>

        {/* Compact 4-Domain Visual Strip */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, ease: BENTO_EASE }}
          id="domains"
          className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
        >
          {COMPACT_DOMAINS.map((domain) => {
            const Icon = domain.icon;
            return (
              <div
                key={domain.title}
                className="flex items-center gap-3 rounded-xl border border-slate-200/90 bg-[#FAF9F6] p-4"
              >
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-emerald-700">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <div className="truncate text-xs font-semibold text-slate-900 sm:text-sm">
                    {domain.title}
                  </div>
                  <div className="font-mono text-[11px] text-slate-500">
                    {domain.tag}
                  </div>
                </div>
              </div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
