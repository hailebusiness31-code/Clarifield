"use client";

import Link from "next/link";
import { ArrowUp } from "lucide-react";
import { ROLE_LIST } from "@/lib/clarifield-seed";
import { ClarifieldLogo } from "@/components/brand/ClarifieldLogo";

export function LandingFooter() {
  return (
    <footer className="bg-[#091E16] text-[#FAF7F0] pb-[max(1.5rem,env(safe-area-inset-bottom))]">
      <div className="mx-auto max-w-[1320px] px-5 pt-14 pb-10 sm:px-8">
        <div className="flex flex-col justify-between gap-8 border-b border-white/12 pb-10 md:flex-row md:items-end">
          <div className="space-y-3">
            <ClarifieldLogo variant="light" size="lg" />
            <p className="max-w-md text-sm leading-relaxed text-[#FAF7F0]/75">
              Connecting 15 research organizations, 100+ local scouts across
              Southeast Asia, and 20 language reviewers with verified field
              proof and instant local payouts.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {ROLE_LIST.map((role) => (
              <Link
                key={role.role}
                href={role.href}
                className="inline-flex min-h-[42px] items-center rounded-full border border-white/15 px-4 text-xs font-semibold text-[#FAF7F0] transition-colors hover:border-[#D4F257] hover:text-[#D4F257]"
              >
                {role.role === "organization"
                  ? "Research Team"
                  : role.role === "collector"
                    ? "Field Scout"
                    : "Reviewer"}
              </Link>
            ))}
            <a
              href="#story-opening"
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-white/20 px-4 text-xs font-semibold text-[#FAF7F0] transition-colors hover:border-[#D4F257] hover:text-[#D4F257]"
            >
              <span>Replay Story</span>
              <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <a
              href="#top-hero"
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-[#D4F257] px-4 text-xs font-bold text-[#0C261C]"
            >
              <span>Back to Top</span>
              <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="mt-6 flex flex-col justify-between gap-2 text-xs text-[#FAF7F0]/58 sm:flex-row">
          <span>
            SEA: Vietnam · Indonesia · Philippines · Thailand · Global: Kenya · India · Peru · Mexico
          </span>
          <span>© 2026 Clarifield. Built for verified ground truth.</span>
        </div>
      </div>
    </footer>
  );
}
