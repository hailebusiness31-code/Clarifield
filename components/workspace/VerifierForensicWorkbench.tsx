"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import dynamic from "next/dynamic";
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
} from "lucide-react";
import { useClarifield } from "@/lib/clarifield-context";
import { getRegionById } from "@/lib/clarifield-seed";
import type { EvidenceSample, VerifierRubric } from "@/lib/clarifield-types";
import {
  KineticActionButton,
  TextStateButton,
} from "@/components/ui/interactive-primitives";

const AudioWaveformSynthesizer = dynamic(
  () => import("@/components/workspace/AudioWaveformSynthesizer"),
  {
    ssr: false,
    loading: () => (
      <div className="h-20 animate-pulse rounded-xl bg-slate-200/70" />
    ),
  }
);

const RUBRIC_CRITERIA: ReadonlyArray<{
  key: keyof Pick<
    VerifierRubric,
    | "protocolAdherence"
    | "dialectAuthenticity"
    | "spatialVisualProof"
    | "fpicCompliance"
    | "internalPlausibility"
  >;
  label: string;
  hint: string;
}> = [
  {
    key: "protocolAdherence",
    label: "Protocol Adherence",
    hint: "All required questions, quotas & strata complete",
  },
  {
    key: "dialectAuthenticity",
    label: "Dialect Authenticity",
    hint: "Audio matches transcript & native speech nuance",
  },
  {
    key: "spatialVisualProof",
    label: "Spatial & Visual Proof",
    hint: "Outdoor photo matches GPS geofence & EXIF hash",
  },
  {
    key: "fpicCompliance",
    label: "FPIC Ethics Compliance",
    hint: "Informed respondent consent captured clearly",
  },
  {
    key: "internalPlausibility",
    label: "Internal Plausibility",
    hint: "Numeric bounds & honeypot benchmark consistent",
  },
];

export function VerifierForensicWorkbench() {
  const {
    samples,
    projects,
    escrow,
    certifyPacket,
    requestRecollection,
    quarantinePacket,
    openAgentDrawer,
    copyWithToast,
    showToast,
  } = useClarifield();

  const [filter, setFilter] = useState<"PENDING" | "HIGH" | "ALL">("ALL");
  const [sortMode, setSortMode] = useState<"risk" | "newest">("risk");
  const [selectedId, setSelectedId] = useState<string | null>(
    samples[0]?.id ?? null
  );

  // 5-Point Methodological Rubric state per active review
  const [scores, setScores] = useState<
    Record<
      | "protocolAdherence"
      | "dialectAuthenticity"
      | "spatialVisualProof"
      | "fpicCompliance"
      | "internalPlausibility",
      number
    >
  >({
    protocolAdherence: 5,
    dialectAuthenticity: 5,
    spatialVisualProof: 5,
    fpicCompliance: 5,
    internalPlausibility: 5,
  });
  const [reviewerNotes, setReviewerNotes] = useState("");

  const queue = useMemo(() => {
    const base =
      filter === "PENDING"
        ? samples.filter((s) => s.stage === "VERIFIER_REVIEW")
        : filter === "HIGH"
          ? samples.filter((s) => s.riskTriage.riskLevel === "High")
          : samples;
    return [...base].sort((a, b) =>
      sortMode === "risk"
        ? b.riskTriage.riskScore - a.riskTriage.riskScore
        : b.submittedAt.localeCompare(a.submittedAt)
    );
  }, [filter, samples, sortMode]);

  const activeSample: EvidenceSample | null = useMemo(() => {
    if (selectedId) {
      const match = queue.find((s) => s.id === selectedId);
      if (match) return match;
    }
    return queue[0] ?? null;
  }, [queue, selectedId]);

  const activeProject = activeSample
    ? projects.find((p) => p.id === activeSample.projectId) ?? null
    : null;
  const activeRegion = activeSample
    ? getRegionById(activeSample.regionId)
    : null;
  const activeTx = activeSample
    ? escrow.find(
        (tx) =>
          tx.id === activeSample.escrowTransactionId ||
          tx.sampleId === activeSample.id
      ) ?? null
    : null;

  const rubricPercent = useMemo(() => {
    const sum =
      scores.protocolAdherence +
      scores.dialectAuthenticity +
      scores.spatialVisualProof +
      scores.fpicCompliance +
      scores.internalPlausibility;
    return Math.round((sum / 25) * 100);
  }, [scores]);

  const buildRubric = (): VerifierRubric => ({
    ...scores,
    totalPercent: rubricPercent,
    reviewerNotes: reviewerNotes.trim(),
    reviewedAt: new Date().toISOString(),
  });

  const handleRecollect = () => {
    if (!activeSample) return;
    if (reviewerNotes.trim().length < 5) {
      showToast({
        title: "Add a specific remediation note",
        description:
          "Tell the Scout exactly which photo, audio, or GPS detail needs re-capture.",
        tone: "amber",
      });
      return;
    }
    requestRecollection(activeSample.id, reviewerNotes, buildRubric());
    setReviewerNotes("");
  };

  return (
    <div className="min-h-screen bg-[#EDF2F6] text-[#0C1720]">
      {/* Cool Mineral Audit Header Bar */}
      <section className="bg-[#0C1720] text-[#EAF2F7]">
        <div className="mx-auto flex max-w-[1400px] flex-col justify-between gap-5 px-5 py-7 sm:px-8 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#6EE7EE]">
              Independent Blind Peer-Review Workbench
            </p>
            <h1 className="font-display mt-1.5 text-2xl font-extrabold tracking-tight sm:text-4xl">
              Forensic Audit &amp; Rubric Console
            </h1>
          </div>
          <dl className="flex flex-wrap gap-8 font-mono text-xs">
            <div>
              <dt className="text-[#EAF2F7]/55">AWAITING REVIEW</dt>
              <dd className="mt-0.5 text-xl font-bold text-[#D4F257]">
                {samples.filter((s) => s.stage === "VERIFIER_REVIEW").length}
              </dd>
            </div>
            <div>
              <dt className="text-[#EAF2F7]/55">CERTIFIED</dt>
              <dd className="mt-0.5 text-xl font-bold text-emerald-400">
                {samples.filter((s) => s.stage === "CERTIFIED").length}
              </dd>
            </div>
            <div>
              <dt className="text-[#EAF2F7]/55">HELD / FLAGGED</dt>
              <dd className="mt-0.5 text-xl font-bold text-rose-400">
                {samples.filter((s) => s.stage === "QUARANTINED").length}
              </dd>
            </div>
          </dl>
        </div>
      </section>

      <div className="mx-auto max-w-[1400px] px-5 py-6 sm:px-8">
        {samples.length === 0 ? (
          <div className="space-y-4 border-y border-[#0C1720]/15 py-16 text-center">
            <ShieldCheck
              className="mx-auto h-8 w-8 text-[#0E7490]"
              aria-hidden="true"
            />
            <h2 className="font-display text-2xl font-extrabold">
              Verification queue is clear
            </h2>
            <p className="mx-auto max-w-md text-sm text-[#0C1720]/70">
              Publish a LIVE study in Organization Studio and submit a real
              field packet from Field Scout—it will land here for blind 5-point
              rubric review.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Link
                href="/workspace/organization"
                className="inline-flex min-h-[44px] items-center rounded-full bg-[#0C1720] px-5 text-xs font-bold text-[#6EE7EE]"
              >
                Go to Organization Studio
              </Link>
              <Link
                href="/workspace/collector"
                className="inline-flex min-h-[44px] items-center rounded-full border border-[#0C1720]/25 bg-white px-5 text-xs font-bold text-[#0C1720]"
              >
                Go to Field Scout Terminal
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-12">
            {/* LEFT PANE: Triage Queue */}
            <aside className="space-y-4 lg:col-span-4 lg:border-r lg:border-[#0C1720]/14 lg:pr-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex gap-1.5">
                  {(["ALL", "PENDING", "HIGH"] as const).map((tier) => (
                    <button
                      key={tier}
                      type="button"
                      onClick={() => setFilter(tier)}
                      className={`min-h-[34px] rounded-full px-3 font-mono text-[10px] font-bold transition-colors cursor-pointer ${
                        filter === tier
                          ? "bg-[#0C1720] text-[#6EE7EE]"
                          : "border border-[#0C1720]/18 bg-white text-[#0C1720]/75"
                      }`}
                    >
                      {tier}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setSortMode((m) => (m === "risk" ? "newest" : "risk"))
                  }
                  className="font-mono text-[10px] font-semibold text-[#0E7490] underline underline-offset-2 cursor-pointer"
                >
                  Sort: {sortMode === "risk" ? "Highest Risk" : "Newest"}
                </button>
              </div>

              <div className="divide-y divide-[#0C1720]/12 border-y border-[#0C1720]/14">
                {queue.map((item) => {
                  const selected = activeSample?.id === item.id;
                  const reg = getRegionById(item.regionId);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setSelectedId(item.id);
                        setReviewerNotes(item.riskTriage.remediationNote ?? "");
                      }}
                      className={`w-full space-y-1 py-4 px-3 text-left transition-colors cursor-pointer ${
                        selected
                          ? "bg-white border-l-4 border-l-[#0E7490]"
                          : "hover:bg-white/60"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-extrabold">
                          {item.id}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${
                            item.riskTriage.riskLevel === "High"
                              ? "bg-rose-100 text-rose-800"
                              : item.riskTriage.riskLevel === "Medium"
                                ? "bg-amber-100 text-amber-900"
                                : "bg-emerald-100 text-emerald-900"
                          }`}
                        >
                          {item.riskTriage.riskScore}/100
                        </span>
                      </div>
                      <p className="truncate text-xs font-semibold text-[#0C1720]/80">
                        {reg.name} · {item.stage}
                      </p>
                      <p className="truncate font-mono text-[10px] text-[#0C1720]/55">
                        {item.gps.geofenceStatus} (±{item.gps.accuracyMeters}m) ·
                        HP: {item.riskTriage.honeypot.status}
                      </p>
                    </button>
                  );
                })}
              </div>
            </aside>

            {/* RIGHT PANE: Split-Pane Forensic Detail & 5-Criteria Rubric */}
            <section className="space-y-8 lg:col-span-8">
              {activeSample && activeRegion ? (
                <>
                  {/* Packet Top Strip */}
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#0C1720]/15 pb-5">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
                        <span className="font-extrabold text-[#0E7490]">
                          {activeSample.id}
                        </span>
                        <span className="text-[#0C1720]/45">·</span>
                        <span>{activeProject?.code ?? "STUDY"}</span>
                        <span className="rounded-full bg-[#0C1720] px-2.5 py-0.5 text-[10px] font-bold text-[#6EE7EE]">
                          {activeSample.stage}
                        </span>
                      </div>
                      <h2 className="font-display text-2xl font-extrabold">
                        {activeRegion.name} · {activeSample.audio.language}
                      </h2>
                      <p className="text-xs text-[#0C1720]/70">
                        {activeSample.riskTriage.aiPreAuditSummary}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        openAgentDrawer({
                          role: "verifier",
                          packetId: activeSample.id,
                          prompt: `Run full forensic audit (SHA-256, risk & escrow) on ${activeSample.id}`,
                        })
                      }
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#0C1720] px-4 text-xs font-bold text-[#6EE7EE] cursor-pointer"
                    >
                      <Bot className="h-3.5 w-3.5" aria-hidden="true" />
                      AI Co-Auditor
                    </button>
                  </div>

                  {/* Layer 1: Variable Answers & Honeypot Table */}
                  <div className="space-y-2">
                    <h3 className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#0C1720]/60">
                      Layer 1 · Questionnaire Variables &amp; Honeypot Control
                    </h3>
                    <div className="divide-y divide-[#0C1720]/10 border-y border-[#0C1720]/14 bg-white px-4">
                      {activeSample.answers.map((ans) => (
                        <div
                          key={`${ans.questionCode}-${ans.varName ?? ""}`}
                          className="grid gap-1 py-3.5 text-xs sm:grid-cols-12 sm:items-baseline sm:gap-4"
                        >
                          <div className="font-mono font-bold text-[#0E7490] sm:col-span-3">
                            {ans.varName ?? ans.questionCode}
                            {ans.isHoneypotControl ? (
                              <span className="ml-1.5 rounded bg-amber-100 px-1.5 py-0.5 text-[9px] text-amber-900">
                                HP
                              </span>
                            ) : null}
                          </div>
                          <div className="text-[#0C1720]/70 sm:col-span-5">
                            {ans.prompt}
                          </div>
                          <div className="font-semibold text-[#0C1720] sm:col-span-4 sm:text-right">
                            {ans.response}
                            {ans.outOfBoundsWarning ? (
                              <span className="ml-1.5 font-mono text-[10px] text-rose-700">
                                (OUT OF BOUNDS)
                              </span>
                            ) : null}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Layer 2: Multi-Sensor Proof */}
                  <div className="grid gap-6 md:grid-cols-2">
                    <div className="space-y-3">
                      <h3 className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#0C1720]/60">
                        Layer 2A · Voice Recording &amp; Transcript
                      </h3>
                      {activeSample.audio.audioDataUrl ? (
                        <audio
                          controls
                          src={activeSample.audio.audioDataUrl}
                          className="w-full"
                        />
                      ) : null}
                      <AudioWaveformSynthesizer audio={activeSample.audio} />
                    </div>

                    <div className="space-y-3">
                      <h3 className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#0C1720]/60">
                        Layer 2B · Photo Proof &amp; GNSS Offset
                      </h3>
                      {activeSample.photo.dataUrl ? (
                        <div className="overflow-hidden rounded-xl border border-[#0C1720]/15 bg-white">
                          <Image
                            src={activeSample.photo.dataUrl}
                            alt={activeSample.photo.subjectLabel}
                            width={520}
                            height={320}
                            unoptimized
                            className="h-44 w-full object-cover"
                          />
                        </div>
                      ) : (
                        <div className="flex h-28 items-center justify-center rounded-xl border border-dashed border-[#0C1720]/25 bg-white px-4 text-center text-xs text-[#0C1720]/60">
                          {activeSample.photo.subjectLabel} (No raw image bytes
                          attached)
                        </div>
                      )}
                      <div className="space-y-1 font-mono text-[11px] text-[#0C1720]/75">
                        <div className="flex items-center gap-1.5">
                          <MapPin
                            className="h-3.5 w-3.5 text-[#0E7490]"
                            aria-hidden="true"
                          />
                          {activeSample.gps.lat.toFixed(4)}°,{" "}
                          {activeSample.gps.lng.toFixed(4)}° ·{" "}
                          <strong>{activeSample.gps.geofenceStatus}</strong> (
                          {activeSample.gps.distanceFromCenterMeters ?? 0}m from
                          center)
                        </div>
                        <div className="flex items-center justify-between gap-2 pt-1">
                          <span className="inline-flex items-center gap-1 truncate">
                            <FileKey2 className="h-3.5 w-3.5" aria-hidden="true" />
                            {activeSample.sha256Hash.slice(0, 20)}…
                          </span>
                          <TextStateButton
                            idleLabel="Copy SHA-256"
                            activeLabel="Copied"
                            idleIcon={
                              <Copy className="h-3 w-3" aria-hidden="true" />
                            }
                            onAction={() =>
                              copyWithToast(
                                activeSample.sha256Hash,
                                `${activeSample.id} SHA-256`
                              )
                            }
                            className="min-h-[28px] border border-[#0C1720]/18 bg-white px-2.5 py-0.5 text-[10px]"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Layer 3: 5-Criteria Methodological Rubric & Authoritative Sign-Off */}
                  <div className="space-y-5 border-t-2 border-[#0C1720] pt-6">
                    <div className="flex flex-wrap items-baseline justify-between gap-3">
                      <div>
                        <h3 className="font-display text-xl font-extrabold">
                          5-Criteria Methodological Quality Rubric
                        </h3>
                        <p className="text-xs text-[#0C1720]/65">
                          Score is saved directly into the exported researcher
                          CSV (`rubric_quality_pct`).
                        </p>
                      </div>
                      <div className="font-display text-3xl font-extrabold text-[#0E7490]">
                        {rubricPercent}%
                      </div>
                    </div>

                    <div className="divide-y divide-[#0C1720]/10 border-y border-[#0C1720]/14">
                      {RUBRIC_CRITERIA.map((crit) => (
                        <div
                          key={crit.key}
                          className="flex flex-wrap items-center justify-between gap-3 py-3"
                        >
                          <div>
                            <div className="text-xs font-bold text-[#0C1720]">
                              {crit.label}
                            </div>
                            <div className="text-[11px] text-[#0C1720]/60">
                              {crit.hint}
                            </div>
                          </div>
                          <div className="flex gap-1.5">
                            {[1, 2, 3, 4, 5].map((n) => {
                              const active = scores[crit.key] === n;
                              return (
                                <button
                                  key={n}
                                  type="button"
                                  onClick={() =>
                                    setScores((prev) => ({
                                      ...prev,
                                      [crit.key]: n,
                                    }))
                                  }
                                  className={`h-8 w-8 rounded-lg font-mono text-xs font-bold transition-colors cursor-pointer ${
                                    active
                                      ? "bg-[#0C1720] text-[#D4F257]"
                                      : "border border-[#0C1720]/18 bg-white text-[#0C1720]/70"
                                  }`}
                                >
                                  {n}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>

                    <label className="block space-y-1.5">
                      <span className="font-mono text-[10px] font-bold uppercase text-[#0C1720]/65">
                        Forensic Notes / Re-collection Instructions
                      </span>
                      <textarea
                        rows={2}
                        value={reviewerNotes}
                        onChange={(e) => setReviewerNotes(e.target.value)}
                        placeholder="Required when requesting re-collection (e.g. 'Photo blurry; please retake refractometer scale in daylight')."
                        className="w-full rounded-xl border border-[#0C1720]/20 bg-white p-3 text-sm outline-none focus:border-[#0E7490]"
                      />
                    </label>

                    {activeTx ? (
                      <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                        <span className="inline-flex items-center gap-1.5 font-mono font-semibold text-[#0C1720]">
                          <Wallet
                            className="h-3.5 w-3.5 text-[#0D7A5F]"
                            aria-hidden="true"
                          />
                          Stake:{" "}
                          {activeTx.netCollectorPayoutLocal.toLocaleString(
                            "en-US"
                          )}{" "}
                          {activeTx.localCurrency} (${activeTx.netCollectorPayoutUsd}{" "}
                          USD) · Status: {activeTx.status}
                        </span>
                      </div>
                    ) : null}

                    <div className="flex flex-wrap items-center gap-3">
                      {activeSample.stage !== "CERTIFIED" ? (
                        <KineticActionButton
                          onClick={() =>
                            certifyPacket(activeSample.id, buildRubric())
                          }
                          activeLabel="Settled!"
                          icon={
                            <CheckCircle2
                              className="h-4 w-4"
                              aria-hidden="true"
                            />
                          }
                          className="min-h-[46px] bg-[#0D7A5F] px-6 text-xs font-bold text-white hover:bg-[#0A634D]"
                        >
                          Approve &amp; Release{" "}
                          {activeTx?.localCurrency ?? "Local"} Escrow
                        </KineticActionButton>
                      ) : (
                        <span className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-emerald-100 px-5 text-xs font-bold text-emerald-950">
                          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                          Certified &amp; Escrow Released
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={handleRecollect}
                        className="inline-flex min-h-[46px] items-center gap-1.5 rounded-full border border-amber-500/50 bg-amber-50 px-5 text-xs font-bold text-amber-950 hover:bg-amber-100 cursor-pointer"
                      >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        Request Re-collection
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          quarantinePacket(
                            activeSample.id,
                            reviewerNotes,
                            buildRubric()
                          )
                        }
                        className="inline-flex min-h-[46px] items-center gap-1.5 rounded-full border border-rose-300 bg-rose-50 px-5 text-xs font-bold text-rose-800 hover:bg-rose-100 cursor-pointer"
                      >
                        <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                        Reject &amp; Freeze Escrow
                      </button>
                    </div>
                  </div>
                </>
              ) : null}
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
