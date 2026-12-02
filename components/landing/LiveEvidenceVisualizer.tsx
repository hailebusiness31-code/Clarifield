"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  CheckCircle2,
  Clock,
  MapPin,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import {
  FIELD_REGIONS,
  SEED_ESCROW_TRANSACTIONS,
  SEED_EVIDENCE_SAMPLES,
} from "@/lib/clarifield-seed";

const DEMO_SAMPLE_IDS = [
  "EVD-PE-8841",
  "EVD-VN-7729",
  "EVD-KE-6405",
] as const;

export function LiveEvidenceVisualizer() {
  const [selectedId, setSelectedId] = useState<string>(DEMO_SAMPLE_IDS[0]);
  const [status, setStatus] = useState<"pending" | "certified">("pending");
  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(true);

  const sample = useMemo(
    () =>
      SEED_EVIDENCE_SAMPLES.find((item) => item.id === selectedId) ??
      SEED_EVIDENCE_SAMPLES[0],
    [selectedId]
  );

  const region = useMemo(
    () =>
      FIELD_REGIONS.find((item) => item.id === sample.regionId) ??
      FIELD_REGIONS[0],
    [sample]
  );

  const escrow = useMemo(
    () =>
      SEED_ESCROW_TRANSACTIONS.find(
        (tx) => tx.id === sample.escrowTransactionId
      ) ?? SEED_ESCROW_TRANSACTIONS[0],
    [sample]
  );

  const isCertified = status === "certified";

  return (
    <div className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_12px_40px_-18px_rgba(15,23,42,0.12)] sm:p-6">
      {/* Top Corridor Switcher + Status Pill */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-1.5">
          {DEMO_SAMPLE_IDS.map((id) => {
            const item = SEED_EVIDENCE_SAMPLES.find((s) => s.id === id);
            const reg = FIELD_REGIONS.find((r) => r.id === item?.regionId);
            const active = id === selectedId;
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setSelectedId(id);
                  setStatus("pending");
                }}
                className={`rounded-lg px-2.5 py-1 font-mono text-[11px] font-medium transition-colors cursor-pointer ${
                  active
                    ? "bg-slate-900 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200/70 hover:text-slate-900"
                }`}
              >
                {reg?.countryCode} · {reg?.name.split(" ")[0]}
              </button>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          {isCertified ? (
            <motion.span
              key="pill-certified"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 font-mono text-[11px] font-semibold text-emerald-800"
            >
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
              CERTIFIED
            </motion.span>
          ) : (
            <motion.span
              key="pill-pending"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 font-mono text-[11px] font-semibold text-amber-800"
            >
              <Clock className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
              PENDING AUDIT
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      {/* Visual Split: Live Acoustic Waveform + Mini Vector Parcel Map */}
      <div className="mt-4 grid gap-3 sm:grid-cols-12">
        {/* Live Voice Waveform Panel */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-[#FAF9F6] p-3.5 sm:col-span-7">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] font-medium text-slate-700">
              {sample.audio.language.toUpperCase()} · {sample.audio.durationSeconds}s
            </span>
            <button
              type="button"
              onClick={() => setIsPlayingAudio((p) => !p)}
              aria-label={isPlayingAudio ? "Pause waveform" : "Play waveform"}
              className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-700 transition-colors hover:border-emerald-500/50 hover:text-emerald-700 cursor-pointer"
            >
              {isPlayingAudio ? (
                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>
          </div>

          <div
            className="my-3 flex h-14 items-center gap-1"
            aria-hidden="true"
          >
            {sample.audio.waveformPeaks.map((peak, i) => (
              <motion.span
                key={`${sample.id}-wave-${i}`}
                animate={
                  isPlayingAudio
                    ? {
                        height: [
                          `${Math.max(18, peak * 42)}%`,
                          `${Math.max(26, peak * 100)}%`,
                          `${Math.max(18, peak * 50)}%`,
                        ],
                      }
                    : { height: `${Math.max(20, peak * 70)}%` }
                }
                transition={{
                  duration: 0.8 + (i % 4) * 0.15,
                  repeat: isPlayingAudio ? Infinity : 0,
                  ease: "easeInOut",
                }}
                className={`flex-1 rounded-full transition-colors duration-300 ${
                  isCertified ? "bg-emerald-500" : "bg-slate-700"
                }`}
              />
            ))}
          </div>

          <div className="truncate font-mono text-[11px] text-slate-500">
            FPIC: {sample.fpicConsent.method} · {(sample.audio.semanticMatchScore * 100).toFixed(0)}% Match
          </div>
        </div>

        {/* Mini Spatial Geofence Map */}
        <div className="relative flex flex-col justify-between overflow-hidden rounded-xl border border-slate-200/80 bg-slate-900 p-3.5 text-zinc-100 sm:col-span-5">
          <svg
            viewBox="0 0 180 110"
            className="pointer-events-none absolute inset-0 h-full w-full opacity-45"
            aria-hidden="true"
          >
            <path
              d="M0 28 H180 M0 56 H180 M0 84 H180 M36 0 V110 M72 0 V110 M108 0 V110 M144 0 V110"
              stroke="rgba(148,163,184,0.22)"
              strokeWidth="0.75"
            />
            <polygon
              points="46,24 136,20 148,78 58,88"
              fill="rgba(16,185,129,0.14)"
              stroke="#10B981"
              strokeWidth="1.2"
              strokeDasharray="3 2"
            />
          </svg>

          <div className="relative z-10 flex items-center justify-between font-mono text-[10px] text-emerald-300">
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3 w-3" aria-hidden="true" />
              GNSS LOCK
            </span>
            <span>±{sample.gps.accuracyMeters}m</span>
          </div>

          <div className="relative z-10 my-3 flex items-center justify-center">
            <span className="relative flex h-4 w-4 items-center justify-center">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-65" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
            </span>
          </div>

          <div className="relative z-10 font-mono text-[10px] tabular-nums text-zinc-300">
            {sample.gps.lat.toFixed(4)}°, {sample.gps.lng.toFixed(4)}°
          </div>
        </div>
      </div>

      {/* Bottom Cryptographic Hash + Interactive Pending -> Certified Trigger */}
      <div className="mt-4 flex flex-col gap-3 rounded-xl border border-slate-200/80 bg-[#FAF9F6] p-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 space-y-0.5">
          <div className="flex items-center gap-1.5 font-mono text-[10px] text-slate-500">
            <ShieldCheck
              className={`h-3.5 w-3.5 ${
                isCertified ? "text-emerald-600" : "text-slate-400"
              }`}
              aria-hidden="true"
            />
            <span>SHA-256: {sample.sha256Hash.slice(0, 16)}...</span>
          </div>
          <div className="flex items-center gap-1.5 font-mono text-xs font-semibold tabular-nums text-slate-900">
            <Wallet className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
            <span>
              {isCertified ? "Escrow Released:" : "Escrow Locked:"}{" "}
              {escrow.netCollectorPayoutLocal.toLocaleString("en-US")}{" "}
              {region.localCurrency}
            </span>
          </div>
        </div>

        {!isCertified ? (
          <button
            type="button"
            onClick={() => setStatus("certified")}
            className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition-all hover:bg-emerald-700 active:scale-[0.98] cursor-pointer"
          >
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Certify Sample</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setStatus("pending")}
            className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset State</span>
          </button>
        )}
      </div>
    </div>
  );
}
