"use client";

import { motion } from "framer-motion";
import { ShieldCheck } from "lucide-react";

interface CryptographicProofHudProps {
  /** 0: Voice Wave -> 1: GPS Crosshair -> 2: AI Radar -> 3: SHA-256 Verified & Escrow */
  phase: 0 | 1 | 2 | 3;
}

const WAVE_BARS = [
  0.32, 0.58, 0.84, 0.62, 0.94, 0.48, 0.76, 1.0, 0.68, 0.9, 0.52, 0.82, 0.44,
  0.66, 0.36,
];

export default function CryptographicProofHud({
  phase,
}: CryptographicProofHudProps) {
  const isGpsLocked = phase >= 1;
  const isRadarScanning = phase === 2;
  const isCertified = phase === 3;

  return (
    <div className="relative flex h-[250px] w-[250px] items-center justify-center sm:h-[310px] sm:w-[310px]">
      {/* Outer Escrow Release Shockwave Ring on Phase 3 */}
      {isCertified ? (
        <motion.div
          initial={{ scale: 0.75, opacity: 0.9 }}
          animate={{ scale: 1.38, opacity: 0 }}
          transition={{ duration: 1.4, repeat: Infinity, ease: "easeOut" }}
          className="pointer-events-none absolute inset-0 rounded-full border-2 border-emerald-400"
        />
      ) : null}

      {/* SVG Precision Reticle + Radar + Corner Locks */}
      <svg
        viewBox="0 0 320 320"
        className="absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="hudGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#10B981" stopOpacity="0.22" />
            <stop offset="70%" stopColor="#10B981" stopOpacity="0.04" />
            <stop offset="100%" stopColor="#09090B" stopOpacity="0" />
          </radialGradient>
        </defs>

        <circle cx="160" cy="160" r="142" fill="url(#hudGlow)" />

        {/* Outer Degree Ring */}
        <circle
          cx="160"
          cy="160"
          r="138"
          fill="none"
          stroke="rgba(255,255,255,0.14)"
          strokeWidth="1"
          strokeDasharray="3 6"
        />

        {/* GPS Target Ring (Snaps Emerald at Phase >= 1) */}
        <motion.circle
          cx="160"
          cy="160"
          r="108"
          fill="none"
          initial={false}
          animate={{
            stroke: isGpsLocked ? "#10B981" : "rgba(255,255,255,0.22)",
            scale: isGpsLocked ? 1 : 1.08,
          }}
          transition={{ duration: 0.45 }}
          strokeWidth={isGpsLocked ? "1.75" : "1"}
        />

        {/* 4 GPS Crosshair Ticks */}
        <g
          stroke={isGpsLocked ? "#34D399" : "rgba(255,255,255,0.3)"}
          strokeWidth="2"
          strokeLinecap="round"
        >
          <line x1="160" y1="36" x2="160" y2="56" />
          <line x1="160" y1="264" x2="160" y2="284" />
          <line x1="36" y1="160" x2="56" y2="160" />
          <line x1="264" y1="160" x2="284" y2="160" />
        </g>

        {/* 4 Corner Lock Brackets */}
        <g
          stroke={isCertified ? "#10B981" : "rgba(255,255,255,0.28)"}
          strokeWidth="1.75"
          fill="none"
        >
          <path d="M 54 82 L 54 54 L 82 54" />
          <path d="M 266 82 L 266 54 L 238 54" />
          <path d="M 54 238 L 54 266 L 82 266" />
          <path d="M 266 238 L 266 266 L 238 266" />
        </g>

        {/* Telemetry Anomaly Check Nodes */}
        {[
          { cx: 112, cy: 108 },
          { cx: 214, cy: 118 },
          { cx: 198, cy: 208 },
          { cx: 104, cy: 198 },
        ].map((pt, idx) => (
          <circle
            key={idx}
            cx={pt.cx}
            cy={pt.cy}
            r={phase >= 2 ? 4 : 2.5}
            fill={phase >= 2 ? "#10B981" : "rgba(255,255,255,0.28)"}
          />
        ))}
      </svg>

      {/* Rotating AI Risk Radar Sweep Beam on Phase 2 */}
      {isRadarScanning ? (
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1.35, repeat: Infinity, ease: "linear" }}
          className="pointer-events-none absolute inset-6 rounded-full"
          style={{
            background:
              "conic-gradient(from 0deg, rgba(16,185,129,0.42) 0deg, rgba(16,185,129,0.0) 75deg, transparent 360deg)",
          }}
        />
      ) : null}

      {/* Center Core: Live Voice Waveform (Phases 0-2) -> SHA-256 VERIFIED Stamp (Phase 3) */}
      {!isCertified ? (
        <div
          className="relative z-10 flex h-24 items-center justify-center gap-1.5 px-6"
          aria-hidden="true"
        >
          {WAVE_BARS.map((amp, idx) => (
            <motion.span
              key={idx}
              animate={{
                height: [
                  `${Math.max(14, amp * 26)}px`,
                  `${Math.max(18, amp * 76)}px`,
                  `${Math.max(14, amp * 32)}px`,
                ],
              }}
              transition={{
                duration: 0.75 + (idx % 4) * 0.14,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className={`w-1.5 rounded-full ${
                isGpsLocked ? "bg-emerald-400" : "bg-zinc-200"
              }`}
            />
          ))}
        </div>
      ) : (
        <motion.div
          initial={{ scale: 1.45, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 360, damping: 22 }}
          className="relative z-10 flex flex-col items-center gap-2 rounded-2xl border-2 border-emerald-400 bg-[#09090B]/95 px-5 py-3.5 shadow-[0_0_40px_rgba(16,185,129,0.45)]"
        >
          <ShieldCheck className="h-7 w-7 text-emerald-400" aria-hidden="true" />
          <span className="font-mono text-xs font-semibold tracking-widest text-emerald-300 sm:text-sm">
            SHA-256 VERIFIED
          </span>
        </motion.div>
      )}

      {/* Minimal 4-Phase Visual Indicator Dots at Bottom of HUD */}
      <div
        className="absolute -bottom-3 flex items-center gap-2 rounded-full border border-white/15 bg-[#121216]/95 px-3 py-1"
        aria-hidden="true"
      >
        {[0, 1, 2, 3].map((step) => (
          <span
            key={step}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              step <= phase ? "w-4 bg-emerald-400" : "w-1.5 bg-white/20"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
