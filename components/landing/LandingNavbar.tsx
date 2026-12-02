"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, Play, ShieldCheck } from "lucide-react";

const MORPH_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface LandingNavbarProps {
  onReplayIntro: () => void;
  isActiveSurface?: boolean;
}

export function LandingNavbar({
  onReplayIntro,
  isActiveSurface = true,
}: LandingNavbarProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/85 bg-[#FAF9F6]/92 pt-[env(safe-area-inset-top)] backdrop-blur-md">
      <div className="mx-auto flex h-15 w-full max-w-7xl items-center justify-between px-4 sm:px-8">
        <motion.div
          layoutId={isActiveSurface ? "clarifield-brand-mark" : undefined}
          transition={{ duration: 0.85, ease: MORPH_EASE }}
          className="flex items-center gap-2"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-emerald-400">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          </div>
          <span className="text-base font-semibold tracking-tight text-slate-900">
            Clarifield
          </span>
        </motion.div>

        <nav
          aria-label="Primary Sections"
          className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex"
        >
          <a href="#roles" className="transition-colors hover:text-slate-900">
            Live Proof
          </a>
          <a
            href="#architecture"
            className="transition-colors hover:text-slate-900"
          >
            Architecture
          </a>
          <a href="#domains" className="transition-colors hover:text-slate-900">
            Corridors
          </a>
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onReplayIntro}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-emerald-500/50 hover:text-slate-900 cursor-pointer"
          >
            <Play
              className="h-3 w-3 fill-emerald-600 text-emerald-600"
              aria-hidden="true"
            />
            <span>Replay Intro</span>
          </button>

          <Link
            href="/workspace/organization"
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-slate-800"
          >
            <span>Workspace</span>
            <ArrowUpRight
              className="h-3.5 w-3.5 text-emerald-400"
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>
    </header>
  );
}
