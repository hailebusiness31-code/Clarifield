"use client";

import { motion } from "framer-motion";
import { ArrowUpRight, Globe2, TrendingDown, Zap } from "lucide-react";
import { FIELD_REGIONS, NETWORK_TRACTION_STATS } from "@/lib/clarifield-seed";
import { useClarifield } from "@/lib/clarifield-context";
import { EXPO_EASE } from "@/components/ui/interactive-primitives";

const COMPARISON_METRICS = [
  {
    label: "Budget reaching local field workers",
    agencyLabel: "22%",
    agencyPct: 22,
    clarifieldLabel: "78%",
    clarifieldPct: 78,
  },
  {
    label: "First verified answers delivered",
    agencyLabel: "6 to 8 weeks",
    agencyPct: 90,
    clarifieldLabel: "48 hours",
    clarifieldPct: 16,
  },
  {
    label: "Answers backed by voice, photo & GPS",
    agencyLabel: "18%",
    agencyPct: 18,
    clarifieldLabel: "100%",
    clarifieldPct: 100,
  },
] as const;

export function SystemArchitectureSection() {
  const { openAuthModal } = useClarifield();

  return (
    <section
      id="architecture"
      className="riso-grain bg-[#FAF6ED] py-20 text-[#0C261C] sm:py-28"
    >
      <div className="mx-auto max-w-[1320px] space-y-16 px-5 sm:px-8">
        {/* Header */}
        <div className="flex flex-col justify-between gap-6 border-b border-[#0C261C]/15 pb-8 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-[#0D7A5F]">
              <Zap className="h-3.5 w-3.5" aria-hidden="true" />
              Proof &amp; Network Data
            </p>
            <h2 className="font-display mt-2 text-3xl font-extrabold leading-[1.06] sm:text-5xl">
              Why teams switch{" "}
              <span className="font-editorial font-normal italic marker-sun text-[#0C261C]">
                from fly in agencies.
              </span>
            </h2>
          </div>

          <button
            type="button"
            onClick={() => openAuthModal("organization")}
            className="inline-flex min-h-[50px] shrink-0 items-center gap-2 rounded-full bg-[#0C261C] px-7 text-sm font-bold text-[#D4F257] transition-transform hover:-translate-y-0.5 cursor-pointer"
          >
            <span>Start Your First Study</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Visual Empirical Comparison Dashboard */}
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="space-y-7 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-5 text-xs font-bold">
              <span className="inline-flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-[#0D7A5F]" />
                Clarifield Local Network
              </span>
              <span className="inline-flex items-center gap-2 text-[#0C261C]/55">
                <span className="h-3 w-3 rounded-full bg-[#C85532]/45" />
                Traditional Fly In Agency
              </span>
            </div>

            <div className="space-y-6">
              {COMPARISON_METRICS.map((metric, idx) => (
                <div key={metric.label} className="space-y-2.5">
                  <p className="text-sm font-bold text-[#0C261C]">
                    {metric.label}
                  </p>
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-3">
                      <div className="h-4 flex-1 overflow-hidden rounded-full bg-[#0C261C]/8">
                        <motion.div
                          initial={{ scaleX: 0 }}
                          whileInView={{ scaleX: metric.clarifieldPct / 100 }}
                          viewport={{ once: false, amount: 0.4 }}
                          transition={{
                            duration: 0.7,
                            delay: idx * 0.08,
                            ease: EXPO_EASE,
                          }}
                          style={{ transformOrigin: "left" }}
                          className="h-full rounded-full bg-[#0D7A5F]"
                        />
                      </div>
                      <span className="w-24 shrink-0 font-mono text-xs font-extrabold text-[#0D7A5F]">
                        {metric.clarifieldLabel}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="h-3 flex-1 overflow-hidden rounded-full bg-[#0C261C]/6">
                        <motion.div
                          initial={{ scaleX: 0 }}
                          whileInView={{ scaleX: metric.agencyPct / 100 }}
                          viewport={{ once: false, amount: 0.4 }}
                          transition={{
                            duration: 0.7,
                            delay: 0.1 + idx * 0.08,
                            ease: EXPO_EASE,
                          }}
                          style={{ transformOrigin: "left" }}
                          className="h-full rounded-full bg-[#C85532]/45"
                        />
                      </div>
                      <span className="w-24 shrink-0 font-mono text-xs text-[#0C261C]/60">
                        {metric.agencyLabel}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Highlight Callout */}
          <div className="flex flex-col justify-between gap-6 rounded-3xl bg-[#0C261C] p-8 text-[#FAF7F0] lg:col-span-5">
            <div className="space-y-3">
              <TrendingDown
                className="h-7 w-7 text-[#D4F257]"
                aria-hidden="true"
              />
              <p className="font-display text-5xl font-extrabold text-[#D4F257] sm:text-6xl">
                30 to 40%
              </p>
              <p className="font-editorial text-2xl italic text-[#FAF7F0]">
                lower field cost with zero travel middlemen.
              </p>
            </div>
            <dl className="grid grid-cols-3 gap-4 border-t border-white/15 pt-5 text-xs">
              <div>
                <dd className="font-display text-2xl font-extrabold text-[#7CECC5]">
                  {NETWORK_TRACTION_STATS.researchOrganizations}
                </dd>
                <dt className="text-white/70">Teams</dt>
              </div>
              <div>
                <dd className="font-display text-2xl font-extrabold text-[#D4F257]">
                  {NETWORK_TRACTION_STATS.vietnamScouts}+
                </dd>
                <dt className="text-white/70">Scouts</dt>
              </div>
              <div>
                <dd className="font-display text-2xl font-extrabold text-white">
                  {NETWORK_TRACTION_STATS.independentVerifiers}
                </dd>
                <dt className="text-white/70">Reviewers</dt>
              </div>
            </dl>
          </div>
        </div>

        {/* Southeast Asia & Global Coverage Grid */}
        <div className="space-y-5 border-t border-[#0C261C]/14 pt-12">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-display inline-flex items-center gap-2 text-2xl font-extrabold">
              <Globe2 className="h-5 w-5 text-[#0D7A5F]" aria-hidden="true" />
              Active Regions Across Southeast Asia &amp; Worldwide
            </h3>
            <span className="font-mono text-xs text-[#0C261C]/60">
              {FIELD_REGIONS.length} active regions · Local payout currencies
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {FIELD_REGIONS.map((reg) => {
              const isSea = ["VN", "ID", "PH", "TH"].includes(reg.countryCode);
              return (
                <div
                  key={reg.id}
                  className={`rounded-2xl p-4 transition-transform hover:-translate-y-0.5 ${
                    isSea
                      ? "bg-[#E5F1EA] text-[#0C261C]"
                      : "bg-white text-[#0C261C] shadow-xs"
                  }`}
                >
                  <div className="flex items-center justify-between font-mono text-[10px] font-bold">
                    <span className={isSea ? "text-[#0D7A5F]" : "text-[#B84623]"}>
                      {isSea ? "SEA HUB" : "GLOBAL"}
                    </span>
                    <span className="text-[#0C261C]/60">
                      {reg.localCurrency}
                    </span>
                  </div>
                  <p className="font-display mt-1.5 text-base font-extrabold">
                    {reg.country}
                  </p>
                  <p className="text-xs font-semibold text-[#0C261C]/75">
                    {reg.name}
                  </p>
                  <p className="mt-1 text-[11px] text-[#0C261C]/58">
                    {reg.languages.slice(0, 2).join(", ")}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
