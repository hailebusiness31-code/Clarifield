"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

const SPECS = [
  {
    title: "Profile & IRB Verification",
    detail:
      "Organizations verify credentials and ethics approvals; scouts declare residence, dialect fluency, and device specs.",
  },
  {
    title: "Dual Competency Exam",
    detail:
      "Ethics/FPIC quiz, mic & GPS hardware check, regional dialect comprehension, and tab-leave monitoring.",
  },
  {
    title: "Smart Geofence Matching",
    detail:
      "Assigns Field Scout mode inside target zones and anonymized Data Validator mode outside.",
  },
  {
    title: "Offline Modular Capture",
    detail:
      "Structured answers, voice recordings, site photos, and GPS saved locally and auto-synced when back online.",
  },
  {
    title: "Real-Time Geo-Heatmap",
    detail:
      "Live coverage density, parcel geofences, and instant flags for borderline or out-of-zone samples.",
  },
  {
    title: "Cross-Validation & Anti-Fraud",
    detail:
      "Anonymized audio review paired with IP subnet overlap, velocity math, and embedded honeypot controls.",
  },
  {
    title: "Escrow Payout & Exports",
    detail:
      "Automatic local-currency disbursement on approval, plus CSV, JSON, and complete ZIP evidence bundles.",
  },
] as const;

export function SystemArchitectureSection() {
  return (
    <section
      id="architecture"
      className="bg-[#FAF7F0] py-20 text-[#0C261C] sm:py-28"
    >
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-6 border-b border-[#0C261C]/15 pb-8 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wide text-[#0D7A5F]">
              System overview
            </p>
            <h2 className="font-display mt-2 text-3xl font-extrabold tracking-tight sm:text-5xl">
              Seven capabilities, one honest pipeline.
            </h2>
          </div>
          <Link
            href="/workspace/organization"
            className="inline-flex min-h-[48px] shrink-0 items-center gap-2 rounded-full bg-[#0C261C] px-6 text-sm font-bold text-[#D4F257] transition-transform hover:-translate-y-0.5"
          >
            <span>Open live platform</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {/* Clean open typographic ledger (zero heavy boxes) */}
        <ol className="divide-y divide-[#0C261C]/12">
          {SPECS.map((item, idx) => (
            <li
              key={item.title}
              className="grid gap-2 py-6 sm:grid-cols-12 sm:items-baseline sm:gap-6"
            >
              <span className="font-mono text-xs text-[#0D7A5F] sm:col-span-1">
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
