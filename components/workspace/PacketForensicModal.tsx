"use client";

import React, { useState } from "react";
import Image from "next/image";
import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bot,
  CheckCircle2,
  Copy,
  FileKey2,
  MapPin,
  RotateCcw,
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
    requestRecollection,
    quarantinePacket,
    openAgentDrawer,
    copyWithToast,
  } = useClarifield();

  const [recollectNote, setRecollectNote] = useState("");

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
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.25, ease: SNAPPY_EASE }}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-[#0C261C]/15 bg-[#FAF8F3] text-[#0C261C] shadow-2xl"
          >
            {/* Header */}
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#0C261C]/10 bg-[#0C1720] p-6 text-[#EAF2F7]">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold text-[#6EE7EE]">
                    {sample.id}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${
                      sample.stage === "CERTIFIED"
                        ? "bg-[#D4F257] text-[#0C261C]"
                        : sample.stage === "QUARANTINED"
                          ? "bg-rose-500 text-white"
                          : sample.stage === "RECOLLECTION_REQUESTED"
                            ? "bg-amber-400 text-[#0C261C]"
                            : "bg-sky-200 text-[#0C1720]"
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
                <p className="font-mono text-[11px] text-[#EAF2F7]/70">
                  Scout: {sample.collectorHandle}
                  {sample.riskTriage.respondentCode
                    ? ` · Respondent: ${sample.riskTriage.respondentCode}`
                    : ""}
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

            <div className="grid gap-6 p-6 lg:grid-cols-12">
              {/* Left 7 cols */}
              <div className="space-y-4 lg:col-span-7">
                {sample.riskTriage.remediationNote ? (
                  <div className="border-l-4 border-amber-500 bg-amber-50 p-3.5 text-xs text-amber-950">
                    <strong>Verifier Note:</strong>{" "}
                    {sample.riskTriage.remediationNote}
                  </div>
                ) : null}

                <div className="divide-y divide-[#0C261C]/10 border-y border-[#0C261C]/12 py-2">
                  {sample.answers.map((ans) => (
                    <div
                      key={`${ans.questionCode}-${ans.varName ?? ""}`}
                      className="py-3"
                    >
                      <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] font-bold text-[#0D7A5F]">
                        <span>{ans.varName ?? ans.questionCode}</span>
                        {ans.isHoneypotControl ? (
                          <span className="rounded bg-amber-100 px-1.5 py-0.5 text-amber-900">
                            HONEYPOT
                          </span>
                        ) : null}
                        {ans.outOfBoundsWarning ? (
                          <span className="rounded bg-rose-100 px-1.5 py-0.5 text-rose-800">
                            OUT OF BOUNDS
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-0.5 text-xs text-slate-600">
                        {ans.prompt}
                      </p>
                      <p className="mt-1 text-sm font-semibold text-slate-900">
                        {ans.response}
                      </p>
                    </div>
                  ))}
                </div>

                {sample.audio.audioDataUrl ? (
                  <audio
                    controls
                    src={sample.audio.audioDataUrl}
                    className="w-full"
                  />
                ) : null}
                <AudioWaveformSynthesizer audio={sample.audio} />

                {sample.photo.dataUrl ? (
                  <div className="overflow-hidden rounded-2xl border border-[#0C261C]/12 bg-white">
                    <Image
                      src={sample.photo.dataUrl}
                      alt={sample.photo.subjectLabel}
                      width={560}
                      height={340}
                      unoptimized
                      className="h-52 w-full object-cover"
                    />
                    <div className="flex items-center justify-between px-4 py-2 font-mono text-[10px] text-slate-600">
                      <span>{sample.photo.fileName ?? sample.photo.subjectLabel}</span>
                      {sample.photo.fileSha256 ? (
                        <span>SHA: {sample.photo.fileSha256.slice(0, 14)}…</span>
                      ) : null}
                    </div>
                  </div>
                ) : null}
              </div>

              {/* Right 5 cols */}
              <div className="space-y-4 lg:col-span-5">
                <div className="rounded-2xl bg-[#0C261C] p-4 text-[#FAF7F0]">
                  <div className="flex items-center justify-between font-mono text-[10px] text-[#D4F257]">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                      GNSS GEOFENCE
                    </span>
                    <span>{sample.gps.geofenceStatus}</span>
                  </div>
                  <div className="mt-2 font-mono text-sm font-bold tabular-nums">
                    {sample.gps.lat.toFixed(4)}°, {sample.gps.lng.toFixed(4)}°
                  </div>
                  <div className="mt-1 font-mono text-[11px] text-[#FAF7F0]/75">
                    ±{sample.gps.accuracyMeters}m · Offset{" "}
                    {sample.gps.distanceFromCenterMeters ?? 0}m ·{" "}
                    {sample.gps.source ?? "DEVICE_GPS"}
                  </div>
                </div>

                {sample.riskTriage.verifierRubric ? (
                  <div className="rounded-2xl border border-[#0E7490]/25 bg-white p-4 text-xs">
                    <div className="flex items-center justify-between font-mono text-[10px] font-bold uppercase text-[#0E7490]">
                      <span>Rubric Quality Score</span>
                      <span>{sample.riskTriage.verifierRubric.totalPercent}%</span>
                    </div>
                    <div className="mt-2 grid grid-cols-2 gap-1 font-mono text-[10px] text-slate-600">
                      <span>Protocol: {sample.riskTriage.verifierRubric.protocolAdherence}/5</span>
                      <span>Dialect: {sample.riskTriage.verifierRubric.dialectAuthenticity}/5</span>
                      <span>Spatial: {sample.riskTriage.verifierRubric.spatialVisualProof}/5</span>
                      <span>FPIC: {sample.riskTriage.verifierRubric.fpicCompliance}/5</span>
                    </div>
                  </div>
                ) : null}

                <div className="rounded-2xl border border-[#0C261C]/12 bg-[#EFECE3] p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase text-[#0C261C]">
                      <FileKey2 className="h-3.5 w-3.5" aria-hidden="true" />
                      SHA-256 Digest
                    </span>
                    <TextStateButton
                      idleLabel="Copy"
                      activeLabel="Copied"
                      idleIcon={<Copy className="h-3.5 w-3.5" aria-hidden="true" />}
                      onAction={() =>
                        copyWithToast(sample.sha256Hash, `${sample.id} SHA-256`)
                      }
                      className="min-h-[30px] border border-[#0C261C]/15 bg-white px-2.5 py-0.5 text-[10px]"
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
                        <Wallet className="h-3.5 w-3.5 text-[#0D7A5F]" aria-hidden="true" />
                        {tx.id}
                      </span>
                      <span className="font-mono text-[10px] uppercase text-[#0D7A5F]">
                        {tx.status}
                      </span>
                    </div>
                    <div className="mt-1.5 font-mono text-lg font-extrabold text-[#0C261C]">
                      {tx.netCollectorPayoutLocal.toLocaleString("en-US")}{" "}
                      {tx.localCurrency}
                    </div>
                  </div>
                ) : null}

                {/* Verifier Actions */}
                <div className="space-y-2 pt-1">
                  {sample.stage !== "CERTIFIED" ? (
                    <KineticActionButton
                      icon={<CheckCircle2 className="h-4 w-4" aria-hidden="true" />}
                      activeLabel="Released!"
                      onClick={() => certifyPacket(sample.id)}
                      className="w-full bg-[#0D7A5F] text-white hover:bg-[#0A634D]"
                    >
                      Approve &amp; Release Escrow
                    </KineticActionButton>
                  ) : (
                    <div className="flex items-center justify-center gap-2 rounded-full bg-[#D4F257] py-3 text-xs font-extrabold text-[#0C261C]">
                      <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                      <span>Certified &amp; Settled</span>
                    </div>
                  )}

                  {sample.stage !== "CERTIFIED" ? (
                    <div className="flex gap-2">
                      <input
                        value={recollectNote}
                        onChange={(e) => setRecollectNote(e.target.value)}
                        placeholder="Note if requesting re-collection..."
                        className="h-10 flex-1 rounded-xl border border-[#0C261C]/18 bg-white px-3 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          requestRecollection(sample.id, recollectNote);
                          setRecollectNote("");
                        }}
                        className="inline-flex h-10 items-center gap-1 rounded-xl border border-amber-400 bg-amber-50 px-3 text-xs font-bold text-amber-950 cursor-pointer"
                      >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        Ask to Retake
                      </button>
                    </div>
                  ) : null}

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setExpandedSampleId(null);
                        openAgentDrawer({
                          role: "verifier",
                          packetId: sample.id,
                          prompt: `Run full SHA-256 verification, anti-collusion risk audit, and escrow calculation for ${sample.id}`,
                        });
                      }}
                      className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full bg-[#0C1720] px-3 text-xs font-bold text-[#6EE7EE] cursor-pointer"
                    >
                      <Bot className="h-3.5 w-3.5" aria-hidden="true" />
                      AI Audit
                    </button>

                    <button
                      type="button"
                      onClick={() => quarantinePacket(sample.id)}
                      className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full border border-rose-300 bg-rose-50 px-3 text-xs font-bold text-rose-800 cursor-pointer"
                    >
                      <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                      Freeze Risk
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
