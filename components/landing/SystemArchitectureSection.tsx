"use client";

import dynamic from "next/dynamic";
import { ArrowUpRight, Globe2, TrendingDown, Zap } from "lucide-react";
import { FIELD_REGIONS, NETWORK_TRACTION_STATS } from "@/lib/clarifield-seed";
import { useClarifield } from "@/lib/clarifield-context";

const LandingBenchmarkChart = dynamic(
  () => import("@/components/landing/LandingBenchmarkChart"),
  {
    ssr: false,
    loading: () => (
      <div className="h-[260px] w-full animate-pulse rounded-2xl bg-[#0C261C]/8" />
    ),
  }
);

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
    agencyPct: 92,
    clarifieldLabel: "48 hours",
    clarifieldPct: 18,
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
            <span className="inline-flex items-center gap-2 rounded-full bg-[#E5F1EA] px-4 py-1.5 text-sm font-semibold text-[#0D7A5F]">
              <Zap className="h-4 w-4" aria-hidden="true" />
              Proof &amp; Network Data
            </span>
            <h2 className="font-display mt-3 text-3xl font-extrabold leading-[1.06] sm:text-5xl">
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

        {/* Visual Empirical Comparison Dashboard (Explicit CSS widths, never empty) */}
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="space-y-8 rounded-3xl bg-white p-6 shadow-md sm:p-8 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-display text-xl font-extrabold">
                Side by Side Field Performance
              </h3>
              <div className="flex flex-wrap items-center gap-4 text-xs font-bold">
                <span className="inline-flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full bg-[#0D7A5F]" />
                  Clarifield Local
                </span>
                <span className="inline-flex items-center gap-2 text-[#0C261C]/60">
                  <span className="h-3 w-3 rounded-full bg-[#C85532]/65" />
                  Fly In Agency
                </span>
              </div>
            </div>

            <div className="space-y-6">
              {COMPARISON_METRICS.map((metric) => (
                <div key={metric.label} className="space-y-2.5">
                  <p className="text-sm font-bold text-[#0C261C]">
                    {metric.label}
                  </p>
                  <div className="space-y-2">
                    <div className="flex items-center gap-3">
                      <div className="h-4 flex-1 overflow-hidden rounded-full bg-[#0C261C]/10">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#0D7A5F] to-[#10B981] transition-all duration-700"
                          style={{ width: `${metric.clarifieldPct}%` }}
                        />
                      </div>
                      <span className="w-24 shrink-0 text-right font-mono text-sm font-extrabold text-[#0D7A5F]">
                        {metric.clarifieldLabel}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="h-3.5 flex-1 overflow-hidden rounded-full bg-[#0C261C]/8">
                        <div
                          className="h-full rounded-full bg-[#C85532]/60 transition-all duration-700"
                          style={{ width: `${metric.agencyPct}%` }}
                        />
                      </div>
                      <span className="w-24 shrink-0 text-right font-mono text-xs font-semibold text-[#0C261C]/65">
                        {metric.agencyLabel}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Recharts Cost per Verified Interview Chart */}
            <div className="border-t border-[#0C261C]/12 pt-6">
              <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
                <h4 className="font-display text-lg font-extrabold">
                  Median Cost per Verified Interview (USD)
                </h4>
                <span className="text-xs font-semibold text-[#0C261C]/60">
                  Direct local scout payout vs fly in teams
                </span>
              </div>
              <LandingBenchmarkChart />
            </div>
          </div>

          {/* Right Highlight Callout */}
          <div className="flex flex-col justify-between gap-6 rounded-3xl bg-[#0C261C] p-8 text-[#FAF7F0] shadow-xl lg:col-span-5">
            <div className="space-y-4">
              <TrendingDown
                className="h-8 w-8 text-[#D4F257]"
                aria-hidden="true"
              />
              <p className="font-display text-5xl font-extrabold text-[#D4F257] sm:text-6xl">
                30 to 40%
              </p>
              <p className="font-editorial text-2xl italic text-[#FAF7F0]">
                lower field cost with zero travel middlemen.
              </p>
              <p className="text-sm leading-relaxed text-white/78">
                Every interview stays backed by voice audio, site photography, GPS zone lock, and recorded participant consent.
              </p>
            </div>

            <div className="space-y-3 rounded-2xl bg-white/8 p-4">
              <div className="flex items-center justify-between text-xs font-semibold text-white/85">
                <span>Scout take home share</span>
                <span className="font-mono text-[#D4F257]">78%</span>
              </div>
              <div className="flex h-3 w-full overflow-hidden rounded-full bg-white/10">
                <div className="h-full bg-[#D4F257]" style={{ width: "78%" }} />
                <div className="h-full bg-[#7CECC5]" style={{ width: "16%" }} />
                <div className="h-full bg-[#6EE7EE]" style={{ width: "6%" }} />
              </div>
              <div className="flex flex-wrap justify-between gap-2 text-xs text-white/75">
                <span>Scout 78%</span>
                <span>Reviewer 16%</span>
                <span>Platform 6%</span>
              </div>
            </div>

            <dl className="grid grid-cols-3 gap-4 border-t border-white/15 pt-5 text-xs">
              <div>
                <dd className="font-display text-3xl font-extrabold text-[#7CECC5]">
                  {NETWORK_TRACTION_STATS.researchOrganizations}
                </dd>
                <dt className="font-medium text-white/75">Research Teams</dt>
              </div>
              <div>
                <dd className="font-display text-3xl font-extrabold text-[#D4F257]">
                  {NETWORK_TRACTION_STATS.vietnamScouts}+
                </dd>
                <dt className="font-medium text-white/75">Local Scouts</dt>
              </div>
              <div>
                <dd className="font-display text-3xl font-extrabold text-white">
                  {NETWORK_TRACTION_STATS.independentVerifiers}
                </dd>
                <dt className="font-medium text-white/75">Reviewers</dt>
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
            <span className="text-sm font-medium text-[#0C261C]/65">
              {FIELD_REGIONS.length} active regions · Local payout currencies
            </span>
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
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
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className={isSea ? "text-[#0D7A5F]" : "text-[#B84623]"}>
                      {isSea ? "Southeast Asia" : "Global Hub"}
                    </span>
                    <span className="rounded-full bg-white/80 px-2 py-0.5 font-mono text-xs text-[#0C261C]/80">
                      {reg.localCurrency}
                    </span>
                  </div>
                  <p className="font-display mt-2 text-lg font-extrabold">
                    {reg.country}
                  </p>
                  <p className="text-xs font-semibold text-[#0C261C]/78">
                    {reg.name}
                  </p>
                  <p className="mt-1 text-xs text-[#0C261C]/60">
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
