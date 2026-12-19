"use client";

import { motion } from "framer-motion";
import {
  AlertTriangle,
  CheckCircle2,
  FileKey2,
  MapPin,
  Radar,
  ShieldAlert,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import type {
  CalculateEscrowPayoutResult,
  RunRiskAuditResult,
  VerifyEvidenceChainResult,
} from "@/lib/agent-tools";
import { useClarifield } from "@/lib/clarifield-context";
import { KineticActionButton, SNAPPY_EASE } from "@/components/ui/interactive-primitives";

export function EvidenceChainToolCard({
  data,
}: {
  data: VerifyEvidenceChainResult;
}) {
  const verdictStyle =
    data.overallVerdict === "VERIFIED_CHAIN"
      ? "border-emerald-300 bg-emerald-50 text-emerald-900"
      : data.overallVerdict === "BORDERLINE_REVIEW"
        ? "border-amber-300 bg-amber-50 text-amber-900"
        : "border-rose-300 bg-rose-50 text-rose-900";

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.25, ease: SNAPPY_EASE }}
      className="rounded-2xl border border-[#0C261C]/12 bg-white p-4 text-[#0C261C] shadow-xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold text-slate-900">
          <FileKey2 className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
          EVIDENCE CHAIN · {data.packetId}
        </span>
        <span
          className={`rounded-full border px-2 py-0.5 font-mono text-[10px] font-bold ${verdictStyle}`}
        >
          {data.overallVerdict}
        </span>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 text-[11px]">
        <div className="rounded-xl bg-[#FAF9F6] p-2.5">
          <div className="inline-flex items-center gap-1 font-mono text-[9px] uppercase text-slate-500">
            <MapPin className="h-3 w-3 text-emerald-600" aria-hidden="true" />
            GPS Lock
          </div>
          <div className="mt-0.5 font-mono font-bold tabular-nums text-slate-900">
            {data.gps.geofenceStatus} (±{data.gps.accuracyMeters}m)
          </div>
          <div className="font-mono text-[9px] text-slate-500">
            {data.gps.lat.toFixed(3)}°, {data.gps.lng.toFixed(3)}°
          </div>
        </div>

        <div className="rounded-xl bg-[#FAF9F6] p-2.5">
          <div className="font-mono text-[9px] uppercase text-slate-500">
            FPIC Consent
          </div>
          <div className="mt-0.5 font-bold text-slate-900">
            {data.fpic.consented ? data.fpic.method : "MISSING"}
          </div>
          <div className="font-mono text-[9px] text-slate-500">
            {data.fpic.witnessToken} · {data.fpic.revocableWindowDays}d
          </div>
        </div>
      </div>

      <div className="mt-2.5 flex items-center justify-between gap-2 rounded-xl bg-[#0C261C] px-3 py-2 font-mono text-[10px] text-[#FAF7F0]">
        <span className="truncate">SHA-256: {data.sha256Hash.slice(0, 22)}...</span>
        <span className="inline-flex shrink-0 items-center gap-1 text-[#D4F257]">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          INTACT
        </span>
      </div>

      <div className="mt-2 flex items-center justify-between font-mono text-[10px] text-slate-600">
        <span>
          Audio: {data.audio.language} ({data.audio.semanticMatchPercent}% match)
        </span>
        <span>Photo: {data.photo.illuminanceLux.toLocaleString("en-US")} lux</span>
      </div>
    </motion.div>
  );
}

export function RiskAuditToolCard({ data }: { data: RunRiskAuditResult }) {
  const { quarantinePacket } = useClarifield();
  const isHigh = data.riskLevel === "High";
  const isMed = data.riskLevel === "Medium";

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.25, ease: SNAPPY_EASE }}
      className={`rounded-2xl border p-4 shadow-xs ${
        isHigh
          ? "border-rose-300 bg-rose-50/75"
          : isMed
            ? "border-amber-300 bg-amber-50/75"
            : "border-emerald-200 bg-white"
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold text-slate-900">
          <Radar className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
          RISK AUDIT · {data.packetId}
        </span>
        <span
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold ${
            isHigh
              ? "bg-rose-600 text-white"
              : isMed
                ? "bg-amber-500 text-slate-950"
                : "bg-emerald-600 text-white"
          }`}
        >
          {isHigh ? (
            <ShieldAlert className="h-3 w-3" aria-hidden="true" />
          ) : isMed ? (
            <AlertTriangle className="h-3 w-3" aria-hidden="true" />
          ) : (
            <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
          )}
          {data.riskScore}/100 · {data.riskLevel.toUpperCase()}
        </span>
      </div>

      {/* Risk bar */}
      <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-200">
        <motion.div
          initial={{ width: "0%" }}
          animate={{ width: `${Math.min(100, Math.max(6, data.riskScore))}%` }}
          transition={{ duration: 0.55, ease: SNAPPY_EASE }}
          className={`h-full rounded-full ${
            isHigh
              ? "bg-rose-600"
              : isMed
                ? "bg-amber-500"
                : "bg-emerald-500"
          }`}
        />
      </div>

      <p className="mt-2.5 text-xs leading-relaxed text-slate-700">
        {data.aiPreAuditSummary}
      </p>

      <div className="mt-3 grid grid-cols-3 gap-1.5 font-mono text-[10px]">
        <div className="rounded-lg border border-slate-200/80 bg-white/90 p-2">
          <span className="text-slate-500">Velocity</span>
          <div className="font-bold text-slate-900">
            {data.antiCollusion.gpsVelocityKmh} km/h
          </div>
        </div>
        <div className="rounded-lg border border-slate-200/80 bg-white/90 p-2">
          <span className="text-slate-500">Collusion</span>
          <div
            className={`font-bold ${
              data.antiCollusion.status === "FLAGGED"
                ? "text-rose-600"
                : "text-emerald-700"
            }`}
          >
            {data.antiCollusion.status}
          </div>
        </div>
        <div className="rounded-lg border border-slate-200/80 bg-white/90 p-2">
          <span className="text-slate-500">Honeypot</span>
          <div
            className={`font-bold ${
              data.honeypot.status === "FLAGGED"
                ? "text-rose-600"
                : "text-emerald-700"
            }`}
          >
            {data.honeypot.status}
          </div>
        </div>
      </div>

      {isHigh ? (
        <button
          type="button"
          onClick={() => quarantinePacket(data.packetId)}
          className="mt-3 inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-full bg-rose-600 px-4 text-xs font-bold text-white hover:bg-rose-700 cursor-pointer"
        >
          <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Confirm Quarantine &amp; Freeze Escrow</span>
        </button>
      ) : null}
    </motion.div>
  );
}

export function EscrowPayoutToolCard({
  data,
}: {
  data: CalculateEscrowPayoutResult;
}) {
  const { samples, certifyPacket, quarantinePacket } = useClarifield();
  const liveSample = samples.find((s) => s.id === data.packetId);
  const isReleased =
    liveSample?.stage === "CERTIFIED" || data.status === "RELEASED";

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.25, ease: SNAPPY_EASE }}
      className="rounded-2xl border border-[#0C261C]/15 bg-[#FAF7F0] p-4 text-[#0C261C] shadow-xs"
    >
      <div className="flex items-center justify-between gap-2 border-b border-[#0C261C]/10 pb-2.5">
        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold">
          <Wallet className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
          {data.escrowId} · {data.targetCurrency}
        </span>
        <span
          className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold ${
            isReleased
              ? "bg-[#D4F257] text-[#0C261C]"
              : "bg-slate-900 text-white"
          }`}
        >
          {isReleased ? "RELEASED" : data.status}
        </span>
      </div>

      <div className="mt-3 space-y-1.5 font-mono text-[11px] tabular-nums">
        <div className="flex justify-between text-slate-600">
          <span>Gross Vault ({data.baseCurrency})</span>
          <span>${data.grossAmountUsd.toFixed(2)}</span>
        </div>
        <div className="flex justify-between text-slate-600">
          <span>Protocol Fee ({data.platformFeePercent}%)</span>
          <span>-${data.platformFeeUsd.toFixed(2)}</span>
        </div>
        <div className="flex justify-between text-slate-600">
          <span>Verifier Stipend</span>
          <span>-${data.verifierStipendUsd.toFixed(2)}</span>
        </div>
        <div className="flex justify-between border-t border-[#0C261C]/12 pt-2 text-xs font-extrabold text-[#0C261C]">
          <span>Net Collector Payout</span>
          <span className="text-emerald-800">
            {data.netCollectorPayoutLocal.toLocaleString("en-US")}{" "}
            {data.targetCurrency}
          </span>
        </div>
        <div className="text-right text-[10px] text-slate-500">
          ${data.netCollectorPayoutUsd.toFixed(2)} USD · FX 1 USD ={" "}
          {data.fxRatePerUsd} {data.targetCurrency}
        </div>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <KineticActionButton
          disabled={isReleased}
          activeLabel="Released!"
          icon={<CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />}
          onClick={() => certifyPacket(data.packetId)}
          className="min-h-[42px] bg-emerald-600 px-3 py-2 text-xs text-white hover:bg-emerald-700"
        >
          {isReleased ? "Settled" : "Release Now"}
        </KineticActionButton>
        <button
          type="button"
          onClick={() => quarantinePacket(data.packetId)}
          className="min-h-[42px] rounded-full border border-[#0C261C]/18 bg-white px-3 text-xs font-bold text-[#0C261C] hover:bg-rose-50 hover:border-rose-300 cursor-pointer"
        >
          Hold Review
        </button>
      </div>
    </motion.div>
  );
}
