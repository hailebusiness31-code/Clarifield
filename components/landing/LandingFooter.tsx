"use client";

import Link from "next/link";
import { ArrowUp, Play, ShieldCheck } from "lucide-react";
import { ROLE_LIST } from "@/lib/clarifield-seed";

interface LandingFooterProps {
  onReplayIntro: () => void;
}

export function LandingFooter({ onReplayIntro }: LandingFooterProps) {
  return (
    <footer className="bg-[#091E16] text-[#FAF7F0] pb-[max(1.5rem,env(safe-area-inset-bottom))]">
      <div className="mx-auto max-w-[1320px] px-4 pt-12 pb-8 sm:px-8">
        <div className="flex flex-col justify-between gap-6 border-b border-white/12 pb-8 md:flex-row md:items-end">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#D4F257] text-[#0C261C]">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              </div>
              <span className="font-display text-lg font-extrabold tracking-tight">
                Clarifield<span className="text-[#D4F257]">.</span>
              </span>
            </div>
            <p className="mt-2 max-w-md text-xs leading-relaxed text-[#FAF7F0]/72">
              The Global Trust Layer for Ground-Truth Field Data · ED4C 2026
              Silver Award · PE · VN · KE · IN · MX
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {ROLE_LIST.map((role) => (
              <Link
                key={role.role}
                href={role.href}
                className="inline-flex min-h-[40px] items-center rounded-full border border-white/15 bg-white/8 px-4 text-xs font-semibold text-[#FAF7F0] transition-colors hover:border-[#D4F257] hover:text-[#D4F257]"
              >
                {role.shortTitle}
              </Link>
            ))}
            <button
              type="button"
              onClick={onReplayIntro}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#D4F257]/50 px-4 text-xs font-bold text-[#D4F257] hover:bg-[#D4F257] hover:text-[#0C261C] cursor-pointer"
            >
              <Play className="h-3 w-3 fill-current" aria-hidden="true" />
              <span>Replay Intro</span>
            </button>
            <a
              href="#story-prologue"
              className="inline-flex min-h-[40px] items-center gap-1 rounded-full bg-[#D4F257] px-4 text-xs font-bold text-[#0C261C]"
            >
              <span>Top</span>
              <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="mt-5 flex flex-col justify-between gap-2 font-mono text-[10px] text-[#FAF7F0]/55 sm:flex-row">
          <span>SHA-256 · GNSS · FPIC · RISK-ADAPTIVE QA · FX ESCROW</span>
          <span>© 2026 Clarifield · Built for verifiable ground truth</span>
        </div>
      </div>
    </footer>
  );
}
