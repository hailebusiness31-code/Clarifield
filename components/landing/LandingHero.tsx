"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Building2,
  Compass,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import {
  FIELD_REGIONS,
  GLOBAL_NETWORK_METRICS,
  ROLE_LIST,
} from "@/lib/clarifield-seed";
import type { ClarifieldRole } from "@/lib/clarifield-types";

const MORPH_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const ROLE_ICONS: Record<ClarifieldRole, typeof Building2> = {
  organization: Building2,
  collector: Compass,
  verifier: ShieldAlert,
};

export function LandingHero() {
  return (
    <section
      id="roles"
      className="mx-auto w-full max-w-7xl px-4 pb-16 pt-8 sm:px-8 sm:pb-24 sm:pt-12"
    >
      <motion.div
        layoutId="clarifield-hero-frame"
        transition={{ duration: 0.8, ease: MORPH_EASE }}
        className="rounded-2xl border border-slate-200/90 bg-white p-6 sm:p-10 lg:p-12"
      >
        {/* Top Editorial Meta Strip */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <motion.div
            layoutId="global-trust-telemetry-card"
            transition={{ duration: 0.8, ease: MORPH_EASE }}
            className="inline-flex flex-wrap items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50/90 px-3.5 py-1 font-mono text-xs text-emerald-800"
          >
            <Sparkles className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
            <span>
              5 CORRIDORS · 4 RESEARCH HUBS ·{" "}
              {GLOBAL_NETWORK_METRICS.chainIntegrityPercent} SHA-256 INTEGRITY
            </span>
          </motion.div>

          <div className="font-mono text-xs text-slate-500">
            PROTOCOL v2.4 · ZERO INTERMEDIARY ESCROW
          </div>
        </div>

        {/* Main Editorial Headline */}
        <div className="mt-7 grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <h1 className="text-3xl font-semibold leading-[1.08] tracking-[-0.03em] text-slate-900 sm:text-5xl lg:text-[54px]">
              The Global Trust Layer for Ground-Truth Field Data.
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
              Clarifield connects global research institutions directly with
              accredited local field collectors and independent domain
              verifiers—binding spoken native-dialect audio, GNSS coordinates,
              revocable FPIC consent, and multi-currency escrow into a single
              cryptographic chain of custody.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 rounded-xl border border-slate-200/80 bg-[#FAF9F6] p-4 lg:col-span-4">
            <div>
              <div className="font-mono text-[11px] text-slate-500">
                VERIFIED SAMPLES
              </div>
              <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-900">
                {GLOBAL_NETWORK_METRICS.verifiedSamplesTotal.toLocaleString(
                  "en-US"
                )}
              </div>
              <div className="mt-0.5 text-xs text-emerald-700">
                +184 certified today
              </div>
            </div>
            <div>
              <div className="font-mono text-[11px] text-slate-500">
                BUDGET EFFICIENCY
              </div>
              <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-emerald-700">
                {GLOBAL_NETWORK_METRICS.budgetSavedVsAgencyPercent}
              </div>
              <div className="mt-0.5 text-xs text-slate-600">
                Saved vs. fly-in agencies
              </div>
            </div>
          </div>
        </div>

        {/* 3 Role Entry Cards */}
        <div className="mt-10">
          <div className="mb-3 flex items-center justify-between">
            <span className="font-mono text-xs font-medium text-slate-500">
              SELECT YOUR ROLE WORKSPACE
            </span>
            <span className="hidden font-mono text-xs text-slate-500 sm:inline">
              INSTANT ROLE SWITCHER ENABLED IN EVERY WORKSPACE
            </span>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {ROLE_LIST.map((item) => {
              const Icon = ROLE_ICONS[item.role];
              return (
                <Link
                  key={item.role}
                  href={item.href}
                  className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-[#FAF9F6]/70 p-6 transition-all duration-150 hover:border-emerald-500/70 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/70"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-900 transition-colors group-hover:border-emerald-500/40 group-hover:bg-emerald-50 group-hover:text-emerald-700">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span className="rounded-md border border-slate-200 bg-white px-2.5 py-1 font-mono text-[10px] font-medium text-slate-600">
                        {item.badgeLabel}
                      </span>
                    </div>

                    <h2 className="mt-5 text-lg font-semibold tracking-tight text-slate-900">
                      {item.title}
                    </h2>

                    {/* Exact required 1-line description */}
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                      {item.tagline}
                    </p>
                  </div>

                  <div className="mt-6 border-t border-slate-200/80 pt-4">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-mono text-[11px] text-slate-500">
                        {item.primaryMetricLabel}
                      </span>
                      <span className="font-mono text-xs font-semibold tabular-nums text-slate-900">
                        {item.primaryMetricValue}
                      </span>
                    </div>

                    <div className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 group-hover:text-emerald-800">
                      <span>Enter {item.shortTitle} Workspace</span>
                      <ArrowRight
                        className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Active 5-Region Seed Telemetry Strip */}
        <div className="mt-8 border-t border-slate-200/80 pt-6">
          <div className="mb-3 font-mono text-[11px] text-slate-500">
            ACTIVE GROUND-TRUTH CORRIDORS (LIVE TELEMETRY SEED)
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
            {FIELD_REGIONS.map((region) => (
              <div
                key={region.id}
                className="flex flex-col justify-between rounded-lg border border-slate-200/80 bg-[#FAF9F6] px-3.5 py-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-900">
                    {region.name}
                  </span>
                  <span className="font-mono text-[10px] font-medium text-emerald-700">
                    {region.countryCode} · {region.localCurrency}
                  </span>
                </div>
                <div className="mt-1.5 flex items-center justify-between font-mono text-[11px] tabular-nums text-slate-500">
                  <span>{region.verifiedSamples} certified</span>
                  <span>±{region.medianAccuracyMeters}m GPS</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    </section>
  );
}
