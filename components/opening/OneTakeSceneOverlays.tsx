"use client";

import { motion } from "framer-motion";
import { AlertTriangle, CheckCircle2, MapPin, Mic, Radio, ShieldCheck } from "lucide-react";

interface OneTakeSceneOverlaysProps {
  /** Current timeline time in seconds (0..18) */
  t: number;
  hasSfVideo: boolean;
  hasMekongVideo: boolean;
}

const ACOUSTIC_PEAKS = [
  0.34, 0.68, 0.92, 0.56, 0.84, 0.98, 0.61, 0.78, 0.45, 0.88, 0.72, 0.95, 0.52,
  0.76, 0.41, 0.64,
];

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(e0: number, e1: number, x: number): number {
  const u = clamp01((x - e0) / (e1 - e0));
  return u * u * (3 - 2 * u);
}

export function OneTakeSceneOverlays({
  t,
  hasSfVideo,
  hasMekongVideo,
}: OneTakeSceneOverlaysProps) {
  // Radial motion-blur speed vignette during orbital dives (2.5-3.8s and 9.4-10.7s)
  const sfDiveBlur =
    smoothstep(2.6, 3.25, t) * (1 - smoothstep(3.4, 3.9, t));
  const mekongDiveBlur =
    smoothstep(9.5, 10.15, t) * (1 - smoothstep(10.35, 10.85, t));
  const radialBlurOpacity = Math.max(sfDiveBlur, mekongDiveBlur);

  // Beat 2: SF Researcher (3.35s -> 5.55s)
  const sfOp =
    smoothstep(3.35, 3.85, t) * (1 - smoothstep(5.25, 5.65, t));
  const sfZoomIn = smoothstep(5.15, 5.65, t); // push straight into laptop screen

  // Beat 3: Laptop Cutaway Clarifield Match (5.45s -> 8.65s)
  const laptopOp =
    smoothstep(5.4, 5.85, t) * (1 - smoothstep(8.25, 8.65, t));
  const strikeP = smoothstep(5.85, 6.35, t);
  const matchReveal = smoothstep(6.35, 6.95, t);
  const lockPulse = smoothstep(7.15, 7.65, t);

  // Beat 4: Mekong Field Collector (10.35s -> 13.15s)
  const mekongOp =
    smoothstep(10.3, 10.75, t) * (1 - smoothstep(12.75, 13.15, t));

  // Beat 6: Whiteout Bloom (#FAF9F6) (16.85s -> 18.0s)
  const whiteoutOp = smoothstep(16.85, 17.85, t);

  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden">
      {/* Radial Motion-Blur Speed Rings During Exponential Dives */}
      {radialBlurOpacity > 0.01 ? (
        <div
          className="absolute inset-0"
          style={{
            opacity: radialBlurOpacity * 0.85,
            background:
              "repeating-conic-gradient(from 0deg at 50% 50%, rgba(16,185,129,0.0) 0deg, rgba(16,185,129,0.14) 2deg, rgba(14,165,233,0.0) 5deg, rgba(255,255,255,0.08) 7deg, rgba(0,0,0,0) 11deg)",
            maskImage:
              "radial-gradient(circle at 50% 50%, transparent 18%, black 72%)",
            WebkitMaskImage:
              "radial-gradient(circle at 50% 50%, transparent 18%, black 72%)",
          }}
        />
      ) : null}

      {/* ============================================================
          BEAT 2 (3.35s - 5.55s): SAN FRANCISCO RESEARCHER SCENE
          ============================================================ */}
      {sfOp > 0.01 ? (
        <div
          className="absolute inset-0 flex items-center justify-center bg-[#09090B]/88 px-4"
          style={{
            opacity: sfOp,
            transform: `scale(${1 + sfZoomIn * 0.42})`,
          }}
        >
          {hasSfVideo ? (
            <div className="relative h-full w-full overflow-hidden">
              <video
                src="/videos/sf-researcher.mp4"
                autoPlay
                muted
                loop
                playsInline
                preload="auto"
                className="h-full w-full object-cover opacity-80"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#09090B] via-[#09090B]/35 to-[#09090B]/80" />
            </div>
          ) : (
            /* Commercial Motion Graphics Night Researcher Studio Scene */
            <div className="relative flex w-full max-w-3xl flex-col items-center justify-center">
              <div className="relative w-full overflow-hidden rounded-2xl border border-white/12 bg-[#0D1119]/95 p-5 shadow-[0_24px_80px_rgba(0,0,0,0.75)] sm:p-7">
                {/* Top Telemetry Strip */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                  <span className="inline-flex items-center gap-2 font-mono text-[11px] text-sky-300">
                    <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                    SAN FRANCISCO · 37.77°N, 122.41°W
                  </span>
                  <span className="font-mono text-[11px] text-zinc-400">
                    TARGET DISTANCE: 12,480 KM
                  </span>
                </div>

                {/* Illustrated Researcher Desk + 12,000km Mekong Gap Vector */}
                <div className="relative mt-4 flex items-center justify-center rounded-xl border border-white/10 bg-[#070A10] p-4 sm:p-6">
                  <svg
                    viewBox="0 0 640 260"
                    className="h-44 w-full sm:h-56"
                    aria-hidden="true"
                  >
                    <defs>
                      <linearGradient id="pacificGap" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#38BDF8" />
                        <stop offset="50%" stopColor="#F59E0B" />
                        <stop offset="100%" stopColor="#EF4444" />
                      </linearGradient>
                    </defs>
                    {/* Subtle Grid */}
                    <path
                      d="M0 65 H640 M0 130 H640 M0 195 H640 M128 0 V260 M256 0 V260 M384 0 V260 M512 0 V260"
                      stroke="rgba(148,163,184,0.08)"
                      strokeWidth="1"
                    />
                    {/* Left: Researcher Laptop Silhouette */}
                    <rect
                      x="54"
                      y="84"
                      width="138"
                      height="92"
                      rx="10"
                      fill="#0F172A"
                      stroke="#38BDF8"
                      strokeWidth="2"
                    />
                    <rect x="66" y="96" width="114" height="62" rx="4" fill="#09111E" />
                    <path
                      d="M36 182 L210 182 L196 196 L50 196 Z"
                      fill="#1E293B"
                      stroke="rgba(148,163,184,0.35)"
                      strokeWidth="1.5"
                    />
                    <circle cx="123" cy="126" r="14" fill="rgba(56,189,248,0.18)" />
                    <circle cx="123" cy="126" r="5" fill="#38BDF8" />

                    {/* Broken / Unreachable 12,000km Pacific Vector */}
                    <path
                      d="M 198 124 Q 355 24 510 132"
                      fill="none"
                      stroke="url(#pacificGap)"
                      strokeWidth="3"
                      strokeDasharray="8 7"
                    />
                    <rect
                      x="294"
                      y="52"
                      width="124"
                      height="26"
                      rx="6"
                      fill="#09090B"
                      stroke="rgba(245,158,11,0.55)"
                    />
                    <text
                      x="356"
                      y="69"
                      textAnchor="middle"
                      fill="#FBBF24"
                      fontFamily="monospace"
                      fontSize="11"
                      fontWeight="700"
                    >
                      12,000 KM GAP
                    </text>

                    {/* Right: Remote Mekong Target Map Silhouette */}
                    <circle
                      cx="528"
                      cy="134"
                      r="46"
                      fill="rgba(239,68,68,0.08)"
                      stroke="rgba(239,68,68,0.45)"
                      strokeWidth="1.5"
                      strokeDasharray="4 4"
                    />
                    <path
                      d="M502 118 Q528 134 518 164 M538 112 Q532 138 552 158"
                      fill="none"
                      stroke="#10B981"
                      strokeWidth="2.5"
                      strokeOpacity="0.65"
                    />
                    <circle cx="528" cy="134" r="6" fill="#EF4444" />
                    <text
                      x="528"
                      y="202"
                      textAnchor="middle"
                      fill="#94A3B8"
                      fontFamily="monospace"
                      fontSize="11"
                    >
                      MEKONG DELTA
                    </text>
                  </svg>
                </div>

                {/* Alert Pill */}
                <div className="mt-4 flex items-center justify-center gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3.5 py-2 font-mono text-[11px] font-semibold tracking-wide text-amber-300 sm:text-xs">
                  <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
                  <span className="truncate">
                    MISSING NICHE PRIMARY DATA • TRANSLATOR &amp; FIELD ACCESS REQUIRED
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : null}

      {/* ============================================================
          BEAT 3 (5.45s - 8.65s): LAPTOP SCREEN CUTAWAY (CLARIFIELD MATCH)
          ============================================================ */}
      {laptopOp > 0.01 ? (
        <div
          className="absolute inset-0 flex items-center justify-center bg-[#09090B]/92 px-4"
          style={{
            opacity: laptopOp,
            transform: `scale(${0.92 + smoothstep(5.45, 6.0, t) * 0.08})`,
          }}
        >
          <div className="w-full max-w-3xl overflow-hidden rounded-2xl border border-emerald-500/35 bg-[#0D131D] p-6 shadow-[0_0_90px_rgba(16,185,129,0.22)] sm:p-10">
            {/* Laptop Window Chrome */}
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                <span className="font-mono text-xs font-semibold tracking-wider text-emerald-300">
                  CLARIFIELD MATCH ENGINE
                </span>
              </div>
              <span className="rounded-full border border-emerald-400/35 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[10px] text-emerald-300">
                INSTANT CORRIDOR ROUTING
              </span>
            </div>

            {/* Kinetic Typography Core */}
            <div className="my-8 space-y-5 text-center sm:my-10">
              <div className="relative inline-block">
                <span
                  className="text-xl font-medium tracking-tight transition-colors sm:text-3xl"
                  style={{
                    color: strikeP > 0.5 ? "rgba(161,161,170,0.45)" : "#F4F4F5",
                  }}
                >
                  No primary data
                </span>
                <span
                  className="absolute left-0 top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-rose-500"
                  style={{ width: `${strikeP * 100}%` }}
                />
              </div>

              <h2
                className="mx-auto max-w-2xl text-2xl font-semibold leading-[1.18] tracking-[-0.025em] text-white sm:text-4xl"
                style={{
                  opacity: matchReveal,
                  transform: `translateY(${(1 - matchReveal) * 18}px)`,
                }}
              >
                No problem.{" "}
                <span className="text-emerald-400">
                  We match you with the best local data collector.
                </span>
              </h2>
            </div>

            {/* Match Lock Strip */}
            <div
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/8 px-4 py-3 font-mono text-xs"
              style={{
                opacity: lockPulse,
                transform: `scale(${0.96 + lockPulse * 0.04})`,
              }}
            >
              <span className="text-sky-300">SF · 37.77°N</span>
              <span className="text-emerald-400">━━━━━━━━▶</span>
              <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-300">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                VN-304 · MEKONG DELTA LOCKED
              </span>
            </div>
          </div>
        </div>
      ) : null}

      {/* ============================================================
          BEAT 4 (10.35s - 13.15s): MEKONG FIELD COLLECTOR SCENE
          ============================================================ */}
      {mekongOp > 0.01 ? (
        <div
          className="absolute inset-0 flex items-center justify-center bg-[#09090B]/88 px-4"
          style={{ opacity: mekongOp }}
        >
          {hasMekongVideo ? (
            <div className="relative h-full w-full overflow-hidden">
              <video
                src="/videos/mekong-collector.mp4"
                autoPlay
                muted
                loop
                playsInline
                preload="auto"
                className="h-full w-full object-cover opacity-85"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#09090B] via-[#09090B]/30 to-[#09090B]/75" />
            </div>
          ) : (
            /* Commercial Motion Graphics Mekong River & Field Collector Scene */
            <div className="relative w-full max-w-3xl overflow-hidden rounded-2xl border border-emerald-500/35 bg-[#081314]/95 p-5 shadow-[0_24px_80px_rgba(16,185,129,0.2)] sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-emerald-500/20 pb-3">
                <span className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold text-emerald-300">
                  <Radio className="h-3.5 w-3.5 animate-pulse text-emerald-400" aria-hidden="true" />
                  MEKONG DELTA · 10.04°N, 105.74°E
                </span>
                <span className="font-mono text-[11px] text-zinc-300">
                  FIELD COLLECTOR · VN-304
                </span>
              </div>

              {/* Stylized Mekong Delta Mountains, River & Field Collector Capture */}
              <div className="relative mt-4 overflow-hidden rounded-xl border border-emerald-500/20 bg-gradient-to-b from-[#07181B] to-[#050C0E] p-4 sm:p-6">
                <svg
                  viewBox="0 0 640 230"
                  className="h-40 w-full sm:h-48"
                  aria-hidden="true"
                >
                  {/* Layered Mekong Horizon Hills */}
                  <path
                    d="M0 145 Q110 85 220 130 T440 120 T640 135 L640 230 L0 230 Z"
                    fill="rgba(16,185,129,0.12)"
                  />
                  <path
                    d="M0 165 Q160 125 320 158 T640 150 L640 230 L0 230 Z"
                    fill="rgba(14,165,233,0.10)"
                  />
                  {/* Mekong River Winding Path */}
                  <path
                    d="M40 225 C170 185, 290 210, 420 175 C510 152, 580 168, 640 158"
                    fill="none"
                    stroke="#10B981"
                    strokeWidth="3"
                    strokeOpacity="0.7"
                  />
                  {/* Field Collector Handheld Terminal & Field Notebook */}
                  <rect
                    x="276"
                    y="58"
                    width="88"
                    height="136"
                    rx="14"
                    fill="#0B1418"
                    stroke="#10B981"
                    strokeWidth="2.5"
                  />
                  <circle cx="320" cy="96" r="14" fill="rgba(16,185,129,0.22)" />
                  <circle cx="320" cy="96" r="5.5" fill="#10B981" />
                  <rect x="294" y="128" width="52" height="8" rx="4" fill="rgba(255,255,255,0.28)" />
                  <rect x="294" y="144" width="38" height="8" rx="4" fill="rgba(16,185,129,0.55)" />
                </svg>

                {/* Live Native Dialect Audio Waveform Strip */}
                <div className="mt-3 flex items-center gap-3 rounded-lg border border-emerald-500/30 bg-[#09090B]/85 px-4 py-2.5">
                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400">
                    <Mic className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="flex h-8 flex-1 items-center gap-1" aria-hidden="true">
                    {ACOUSTIC_PEAKS.map((amp, i) => (
                      <motion.span
                        key={i}
                        animate={{
                          height: [
                            `${Math.max(22, amp * 42)}%`,
                            `${Math.max(30, amp * 100)}%`,
                            `${Math.max(22, amp * 48)}%`,
                          ],
                        }}
                        transition={{
                          duration: 0.7 + (i % 4) * 0.14,
                          repeat: Infinity,
                          ease: "easeInOut",
                        }}
                        className="flex-1 rounded-full bg-emerald-400"
                      />
                    ))}
                  </div>
                  <span className="hidden font-mono text-[11px] text-emerald-300 sm:inline">
                    48kHz · FPIC + SHA-256
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : null}

      {/* ============================================================
          BEAT 6 (16.85s - 18.0s): WHITEOUT BLOOM INTO CLEAN IVORY
          ============================================================ */}
      {whiteoutOp > 0.005 ? (
        <div
          className="absolute inset-0 bg-[#FAF9F6]"
          style={{ opacity: whiteoutOp }}
          aria-hidden="true"
        />
      ) : null}
    </div>
  );
}
