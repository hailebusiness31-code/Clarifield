"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, Play, ShieldCheck } from "lucide-react";

const MORPH_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface LandingNavbarProps {
  onReplayIntro: () => void;
}

export function LandingNavbar({ onReplayIntro }: LandingNavbarProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/85 bg-[#FAF9F6]/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-4 sm:px-8">
        <motion.div
          layoutId="clarifield-brand-mark"
          transition={{ duration: 0.8, ease: MORPH_EASE }}
          className="flex items-center gap-2.5"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 text-emerald-400">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="flex flex-col">
            <span className="text-base font-semibold tracking-tight text-slate-900">
              Clarifield
            </span>
            <span className="font-mono text-[10px] tracking-wider text-slate-500">
              GLOBAL TRUST LAYER
            </span>
          </div>
        </motion.div>

        <nav
          aria-label="Primary Sections"
          className="hidden items-center gap-6 text-sm font-medium text-slate-600 lg:flex"
        >
          <a
            href="#roles"
            className="transition-colors hover:text-slate-900"
          >
            Role Workspaces
          </a>
          <a
            href="#pillars"
            className="transition-colors hover:text-slate-900"
          >
            6 Evidence Pillars
          </a>
          <a
            href="#comparison"
            className="transition-colors hover:text-slate-900"
          >
            Benchmark Matrix
          </a>
          <a
            href="#use-cases"
            className="transition-colors hover:text-slate-900"
          >
            Global Use Cases
          </a>
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={onReplayIntro}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-emerald-500/50 hover:bg-emerald-50/40 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/70 cursor-pointer"
          >
            <Play
              className="h-3.5 w-3.5 fill-emerald-600 text-emerald-600"
              aria-hidden="true"
            />
            <span>Replay Intro</span>
          </button>

          <Link
            href="/workspace/organization"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/70"
          >
            <span className="hidden sm:inline">Launch Workspace</span>
            <span className="sm:hidden">Workspace</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </header>
  );
}
