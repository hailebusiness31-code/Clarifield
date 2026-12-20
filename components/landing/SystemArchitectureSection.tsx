"use client";

import { ArrowUpRight } from "lucide-react";
import { NETWORK_TRACTION_STATS } from "@/lib/clarifield-seed";
import { useClarifield } from "@/lib/clarifield-context";

const STANDARDS = [
  {
    title: "Sampling & Strata Integrity",
    detail:
      "Every study encodes its sampling frame (Stratified Quota, Cluster Random, Purposive, or Panel), inclusion/exclusion rules, and IRB code before dispatch.",
  },
  {
    title: "Dynamic Stata / R Variable Schema",
    detail:
      "Researchers assign snake_case varName identifiers, numeric min/max plausibility guards, skip logic, and hidden honeypot control benchmarks to every instrument.",
  },
  {
    title: "Mandatory FPIC Ethics Gate",
    detail:
      "Field Scouts cannot unlock Q1 until respondent consent is recorded with a local-language script, witness token, and 90-day revocation window.",
  },
  {
    title: "Hardware Proof & Offline Vault",
    detail:
      "Live microphone recordings, raw image file SHA-256 checksums, and Haversine GNSS geofence checks seal offline and sync automatically when signal returns.",
  },
  {
    title: "Blind 5-Point Verifier Rubric",
    detail:
      "Independent dialect specialists score protocol adherence, dialect authenticity, spatial/visual proof, FPIC ethics, and internal plausibility—able to approve, request re-collection, or freeze escrow.",
  },
  {
    title: "Transparent Multi-Currency Escrow & Exports",
    detail:
      "Unit bounties lock in escrow upfront, disburse in VND, IDR, PHP, THB, KES, PEN, INR, or MXN on approval, and export as wide-format CSV, Codebook (.MD), JSON, or ZIP Evidence Pack.",
  },
] as const;

export function SystemArchitectureSection() {
  const { openAuthModal } = useClarifield();

  return (
    <section
      id="architecture"
      className="bg-[#FAF8F3] py-20 text-[#0C261C] sm:py-28"
    >
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-8 border-b border-[#0C261C]/16 pb-10 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-widest text-[#0D7A5F]">
              Global &amp; Southeast Asia Field Network
            </p>
            <h2 className="font-display mt-2 text-3xl font-extrabold tracking-tight sm:text-5xl">
              Built like a research lab, not a survey form.
            </h2>
            <p className="mt-4 text-[16px] leading-relaxed text-[#0C261C]/72">
              Serving{" "}
              <strong className="text-[#0C261C]">
                {NETWORK_TRACTION_STATS.researchOrganizations} research organizations
              </strong>
              ,{" "}
              <strong className="text-[#0C261C]">
                {NETWORK_TRACTION_STATS.vietnamScouts}+ local scouts across Vietnam &amp; SEA
              </strong>{" "}
              (plus global frontier corridors), and{" "}
              <strong className="text-[#0C261C]">
                {NETWORK_TRACTION_STATS.independentVerifiers} independent verifiers
              </strong>{" "}
              with end-to-end cryptographic accountability.
            </p>
          </div>
          <button
            type="button"
            onClick={() => openAuthModal("organization")}
            className="inline-flex min-h-[50px] shrink-0 items-center gap-2 rounded-full bg-[#0C261C] px-7 text-sm font-bold text-[#D4F257] transition-transform hover:-translate-y-0.5 cursor-pointer"
          >
            <span>Sign in to start a study</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Open hairline typographic ledger — zero heavy boxes */}
        <ol className="divide-y divide-[#0C261C]/12">
          {STANDARDS.map((item, idx) => (
            <li
              key={item.title}
              className="grid gap-2 py-6 sm:grid-cols-12 sm:items-baseline sm:gap-6"
            >
              <span className="font-mono text-xs font-semibold text-[#0D7A5F] sm:col-span-1">
                0{idx + 1}
              </span>
              <h3 className="font-display text-lg font-bold text-[#0C261C] sm:col-span-4">
                {item.title}
              </h3>
              <p className="text-[15px] leading-relaxed text-[#0C261C]/75 sm:col-span-7">
                {item.detail}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
