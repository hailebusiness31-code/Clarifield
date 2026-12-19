"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Bot,
  Database,
  FileKey2,
  GraduationCap,
  Radar,
  ShieldCheck,
  Sprout,
  Wallet,
} from "lucide-react";
import { SNAPPY_EASE } from "@/components/ui/interactive-primitives";

const LAYERS = [
  {
    id: "edge",
    label: "01 · Edge Capture",
    title: "WebCrypto SHA-256 + Offline Queue",
    detail:
      "Binds answer, 48kHz audio, EXIF photo, GNSS lock, and spoken FPIC into a deterministic 64-hex digest client-side.",
    stack: "React 19 · WebCrypto · MediaRecorder · GNSS",
    icon: FileKey2,
  },
  {
    id: "forensic",
    label: "02 · Forensic Engine",
    title: "Risk-Adaptive QA & Honeypots",
    detail:
      "Scores packets 0–100 across semantic match, km/h transit velocity, IP subnet overlap, and embedded benchmark traps.",
    stack: "Zod v4 · Deterministic Scoring · Dual-Verifier Routing",
    icon: Radar,
  },
  {
    id: "agent",
    label: "03 · AI Co-Auditor",
    title: "Vercel AI SDK Multi-Tool Agent",
    detail:
      "Streams reasoning + 3 interactive Generative UI Cards with Gemini 2.5 Flash or zero-key Smart Fallback Simulation.",
    stack: "ai v7 · @ai-sdk/google · useChat · Streaming Drawer",
    icon: Bot,
  },
  {
    id: "escrow",
    label: "04 · Escrow & Sync",
    title: "Multi-Currency Ledger + Supabase Ready",
    detail:
      "Settles USD vaults into PEN, VND, KES, INR, and MXN immediately on certification; mirrors optionally to Postgres + RLS.",
    stack: "Local Persistent Vault · Supabase REST · schema.sql",
    icon: Database,
  },
] as const;

const DOMAINS = [
  { icon: GraduationCap, title: "Academic & NGO M&E", tag: "Cusco · Assam" },
  { icon: Bot, title: "Low-Resource AI Corpora", tag: "Rift Valley · 48kHz" },
  { icon: Sprout, title: "Climate & Carbon MRV", tag: "Mekong · ±3.1m" },
  { icon: Wallet, title: "Frontier Market Pulse", tag: "Oaxaca · <24h" },
] as const;

export function SystemArchitectureSection() {
  const [activeId, setActiveId] = useState<(typeof LAYERS)[number]["id"]>("edge");
  const activeLayer = LAYERS.find((l) => l.id === activeId) ?? LAYERS[0];

  return (
    <section
      id="architecture"
      className="paper-grain border-t border-[#0C261C]/12 bg-[#FAF9F6] py-16 text-[#0C261C] sm:py-24"
    >
      <div className="mx-auto max-w-[1320px] px-4 sm:px-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <span className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-emerald-700">
              System Architecture
            </span>
            <h2 className="font-display mt-1.5 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Four layers built for real-world trust.
            </h2>
          </div>
          <Link
            href="/workspace/organization"
            className="inline-flex min-h-[46px] shrink-0 items-center gap-2 rounded-full bg-[#0C261C] px-6 text-xs font-bold text-[#D4F257] hover:bg-[#173A2B]"
          >
            <span>Open Live Workspaces</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {/* Interactive Click-Path Architecture Cards */}
        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {LAYERS.map((layer) => {
            const Icon = layer.icon;
            const isSelected = layer.id === activeId;
            return (
              <button
                key={layer.id}
                type="button"
                onClick={() => setActiveId(layer.id)}
                className={`group flex min-h-[120px] flex-col justify-between rounded-2xl border p-5 text-left transition-all cursor-pointer ${
                  isSelected
                    ? "border-[#0C261C] bg-[#0C261C] text-[#FAF7F0] shadow-[6px_6px_0px_#10B981]"
                    : "border-[#0C261C]/12 bg-white text-[#0C261C] hover:border-[#0C261C]"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`font-mono text-[10px] font-bold uppercase ${
                      isSelected ? "text-[#D4F257]" : "text-emerald-700"
                    }`}
                  >
                    {layer.label}
                  </span>
                  <Icon
                    className={`h-4 w-4 ${
                      isSelected ? "text-[#D4F257]" : "text-[#0C261C]/60"
                    }`}
                    aria-hidden="true"
                  />
                </div>
                <div className="mt-3 font-display text-base font-extrabold leading-snug">
                  {layer.title}
                </div>
              </button>
            );
          })}
        </div>

        <motion.div
          key={activeLayer.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: SNAPPY_EASE }}
          className="mt-4 flex flex-col justify-between gap-4 rounded-2xl border border-[#0C261C]/12 bg-[#F3EDE1] p-6 sm:flex-row sm:items-center"
        >
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase text-emerald-800">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Active Layer · {activeLayer.label}
            </div>
            <p className="max-w-2xl text-sm font-medium leading-relaxed text-[#0C261C]/90">
              {activeLayer.detail}
            </p>
          </div>
          <span className="shrink-0 rounded-full border border-[#0C261C]/15 bg-white px-4 py-2 font-mono text-[11px] font-semibold text-[#0C261C]">
            {activeLayer.stack}
          </span>
        </motion.div>

        {/* Compact 4-Domain Strip */}
        <div
          id="domains"
          className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
        >
          {DOMAINS.map((domain) => {
            const Icon = domain.icon;
            return (
              <div
                key={domain.title}
                className="flex items-center gap-3 rounded-2xl border border-[#0C261C]/10 bg-white p-4"
              >
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EFF6F0] text-emerald-800">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <div className="truncate text-xs font-bold text-[#0C261C] sm:text-sm">
                    {domain.title}
                  </div>
                  <div className="font-mono text-[11px] text-slate-500">
                    {domain.tag}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
