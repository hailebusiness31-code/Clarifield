"use client";

import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bot,
  CheckCircle2,
  Copy,
  FileKey2,
  MapPin,
  ShieldAlert,
  ShieldCheck,
  Wallet,
  X,
} from "lucide-react";
import { useClarifield } from "@/lib/clarifield-context";
import { getRegionById } from "@/lib/clarifield-seed";
import {
  KineticActionButton,
  SNAPPY_EASE,
  TextStateButton,
} from "@/components/ui/interactive-primitives";

const AudioWaveformSynthesizer = dynamic(
  () => import("@/components/workspace/AudioWaveformSynthesizer"),
  {
    ssr: false,
    loading: () => (
      <div className="h-24 animate-pulse rounded-2xl bg-slate-100" />
    ),
  }
);

export function PacketForensicModal() {
  const {
    expandedSampleId,
    setExpandedSampleId,
    samples,
    escrow,
    certifyPacket,
    quarantinePacket,
    openAgentDrawer,
    copyWithToast,
  } = useClarifield();

  const sample = samples.find((s) => s.id === expandedSampleId) ?? null;
  const region = sample ? getRegionById(sample.regionId) : null;
  const tx = sample
    ? escrow.find(
        (item) =>
          item.id === sample.escrowTransactionId || item.sampleId === sample.id
      ) ?? null
    : null;

  return (
    <AnimatePresence>
      {sample && region ? (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={`Forensic inspection for ${sample.id}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setExpandedSampleId(null)}
          className="fixed inset-0 z-[86] flex items-center justify-center bg-[#070B0C]/72 p-4 backdrop-blur-sm sm:p-6"
        >
          <motion.div
            layoutId={`packet-card-${sample.id}`}
            transition={{ duration: 0.32, ease: SNAPPY_EASE }}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-[#0C261C]/15 bg-[#FAF9F6] text-[#0C261C] shadow-2xl"
          >
            {/* Top Bar */}
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#0C261C]/10 bg-[#0E1A2B] p-6 text-[#E8F1FA]">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold text-[#5CE1E6]">
                    {sample.id}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${
                      sample.stage === "CERTIFIED"
                        ? "bg-[#D4F257] text-[#0C261C]"
                        : sample.stage === "QUARANTINED"
                          ? "bg-rose-500 text-white"
                          : "bg-amber-400 text-[#0C261C]"
                    }`}
                  >
                    {sample.stage}
                  </span>
                  <span className="rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 font-mono text-[10px]">
                    {sample.riskTriage.riskLevel} Risk ({sample.riskTriage.riskScore}/100)
                  </span>
                </div>
                <h2 className="font-display text-xl font-extrabold tracking-tight sm:text-2xl">
                  6-Part Evidence Chain · {region.name}, {region.country}
                </h2>
                <p className="font-mono text-[11px] text-[#E8F1FA]/70">
                  Collector: {sample.collectorHandle}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close packet inspection"
                onClick={() => setExpandedSampleId(null)}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white hover:bg-white/20 cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="grid gap-5 p-6 lg:grid-cols-12">
              {/* Left 7 Cols: Answer + Audio + Photo + FPIC */}
              <div className="space-y-4 lg:col-span-7">
                <div className="rounded-2xl border border-[#0C261C]/12 bg-white p-4">
                  <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                    1 · Structured Field Answer
                  </div>
                  {sample.answers.map((ans) => (
                    <div
                      key={ans.questionCode}
                      className="mt-2 border-t border-slate-100 pt-2 first:border-t-0 first:pt-0"
                    >
                      <div className="text-xs font-semibold text-slate-500">
                        {ans.prompt}
                        {ans.isHoneypotControl ? (
                          <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 font-mono text-[9px] text-amber-800">
                            HONEYPOT CONTROL
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-1 text-sm font-semibold text-slate-900">
                        {ans.response}
                      </p>
                      {ans.dialectTerm ? (
                        <p className="mt-0.5 font-editorial text-sm italic text-[#0C261C]/75">
                          Dialect term: &ldquo;{ans.dialectTerm}&rdquo;
                        </p>
                      ) : null}
                    </div>
                  ))}
                </div>

                {/* 2 · Playable Audio & Native Transcript */}
                <AudioWaveformSynthesizer audio={sample.audio} />

                {/* 3 · EXIF Photo & 5 · FPIC Consent */}
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl border border-[#0C261C]/12 bg-white p-4">
                    <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      3 · EXIF Photo Stamp
                    </div>
                    <p className="mt-1.5 text-xs font-bold text-slate-900">
                      {sample.photo.subjectLabel}
                    </p>
                    <p className="mt-1 font-mono text-[10px] text-slate-500">
                      {sample.photo.visualVerificationTag}
                    </p>
                    <p className="mt-0.5 font-mono text-[10px] text-slate-500">
                      Lux: {sample.photo.illuminanceLux.toLocaleString("en-US")} ·{" "}
                      {sample.photo.deviceModelHash}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
                    <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                      5 · FPIC Consent Lock
                    </div>
                    <p className="mt-1.5 text-xs font-bold text-emerald-950">
                      {sample.fpicConsent.method} ({sample.fpicConsent.language})
                    </p>
                    <p className="mt-1 font-mono text-[10px] text-emerald-800">
                      Witness: {sample.fpicConsent.witnessToken}
                    </p>
                    <p className="mt-0.5 font-mono text-[10px] text-emerald-800">
                      Revocable: {sample.fpicConsent.revocableWindowDays} days
                    </p>
                  </div>
                </div>
              </div>

              {/* Right 5 Cols: GPS + Risk/Anti-Collusion + SHA-256 + Escrow */}
              <div className="space-y-4 lg:col-span-5">
                <div className="rounded-2xl bg-[#0C261C] p-4 text-[#FAF7F0]">
                  <div className="flex items-center justify-between font-mono text-[10px] text-[#D4F257]">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" aria-hidden="true" />4 · GNSS
                      GEOFENCE
                    </span>
                    <span>{sample.gps.geofenceStatus}</span>
                  </div>
                  <div className="mt-2 font-mono text-sm font-bold tabular-nums">
                    {sample.gps.lat.toFixed(4)}°, {sample.gps.lng.toFixed(4)}°
                  </div>
                  <div className="mt-1 font-mono text-[11px] text-[#FAF7F0]/75">
                    Accuracy ±{sample.gps.accuracyMeters}m · Alt{" "}
                    {sample.gps.altitudeMeters}m · {sample.gps.zoneCode}
                  </div>
                </div>

                <div className="rounded-2xl border border-[#0C261C]/12 bg-white p-4 space-y-2.5">
                  <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Anti-Collusion &amp; Honeypot
                  </div>
                  <p className="text-xs leading-relaxed text-slate-700">
                    {sample.riskTriage.aiPreAuditSummary}
                  </p>
                  <div className="grid grid-cols-2 gap-2 font-mono text-[10px]">
                    <div className="rounded-xl bg-[#FAF9F6] p-2">
                      <span className="text-slate-500">Velocity</span>
                      <div className="font-bold text-slate-900">
                        {sample.riskTriage.antiCollusion.gpsVelocityKmh} km/h
                      </div>
                    </div>
                    <div className="rounded-xl bg-[#FAF9F6] p-2">
                      <span className="text-slate-500">Honeypot</span>
                      <div
                        className={`font-bold ${
                          sample.riskTriage.honeypot.status === "FLAGGED"
                            ? "text-rose-600"
                            : "text-emerald-700"
                        }`}
                      >
                        {sample.riskTriage.honeypot.status}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-[#0C261C]/12 bg-[#F3EDE1] p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase text-[#0C261C]">
                      <FileKey2 className="h-3.5 w-3.5" aria-hidden="true" />6 ·
                      SHA-256 Digest
                    </span>
                    <TextStateButton
                      idleLabel="Copy Hash"
                      activeLabel="Copied"
                      idleIcon={<Copy className="h-3.5 w-3.5" aria-hidden="true" />}
                      onAction={() =>
                        copyWithToast(sample.sha256Hash, `${sample.id} SHA-256`)
                      }
                      className="min-h-[34px] bg-white px-3 py-1 text-[11px] border border-[#0C261C]/15"
                    />
                  </div>
                  <p className="mt-2 break-all font-mono text-[10px] leading-relaxed text-[#0C261C]/80">
                    {sample.sha256Hash}
                  </p>
                </div>

                {tx ? (
                  <div className="rounded-2xl border border-[#0C261C]/12 bg-white p-4">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="inline-flex items-center gap-1.5">
                        <Wallet
                          className="h-3.5 w-3.5 text-emerald-700"
                          aria-hidden="true"
                        />
                        {tx.id}
                      </span>
                      <span className="font-mono text-[10px] uppercase text-emerald-800">
                        {tx.status}
                      </span>
                    </div>
                    <div className="mt-2 font-mono text-lg font-extrabold tabular-nums text-[#0C261C]">
                      {tx.netCollectorPayoutLocal.toLocaleString("en-US")}{" "}
                      {tx.localCurrency}
                    </div>
                    <div className="font-mono text-[10px] text-slate-500">
                      ${tx.netCollectorPayoutUsd.toFixed(2)} USD net collector ·
                      FX {tx.fxRatePerUsd}
                    </div>
                  </div>
                ) : null}

                {/* Primary Actions */}
                <div className="flex flex-col gap-2 pt-1">
                  {sample.stage !== "CERTIFIED" ? (
                    <KineticActionButton
                      icon={
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      }
                      activeLabel="Escrow Released!"
                      onClick={() => certifyPacket(sample.id)}
                      className="w-full bg-emerald-600 text-white hover:bg-emerald-700"
                    >
                      Certify &amp; Release Escrow
                    </KineticActionButton>
                  ) : (
                    <div className="flex items-center justify-center gap-2 rounded-full bg-[#D4F257] py-3 text-xs font-extrabold text-[#0C261C]">
                      <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                      <span>Certified &amp; Settled</span>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setExpandedSampleId(null);
                        openAgentDrawer({
                          role: "verifier",
                          packetId: sample.id,
                          prompt: `Run full SHA-256 verification, anti-collusion risk audit, and escrow payout calculation for ${sample.id}`,
                        });
                      }}
                      className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full bg-[#0C261C] px-3 text-xs font-bold text-[#D4F257] hover:bg-[#173A2B] cursor-pointer"
                    >
                      <Bot className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>AI Audit</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => quarantinePacket(sample.id)}
                      className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-rose-300 bg-rose-50 px-3 text-xs font-bold text-rose-800 hover:bg-rose-100 cursor-pointer"
                    >
                      <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Hold Risk</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
