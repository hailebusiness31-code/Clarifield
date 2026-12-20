"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Camera,
  CheckCircle2,
  Loader2,
  MapPin,
  Mic,
  PenLine,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import {
  GLOBAL_FRONTIER_CORRIDORS,
  SEA_CORRIDORS,
  getRegionById,
} from "@/lib/clarifield-seed";
import type { RegionId, SurveyBlueprint } from "@/lib/clarifield-types";
import {
  KineticActionButton,
  SNAPPY_EASE,
} from "@/components/ui/interactive-primitives";

const QUICK_PROMPTS = [
  "Indonesia peatland dipwell water-table depth, fire risk & Dayak steward testimony",
  "Mindanao smallholder cacao canopy shade, PHP farmgate price & EUDR baseline",
  "Mekong Delta sluice-gate salinity readings & rice-shrimp switching intent",
  "Kenya Rift Valley maize disease Q&A voice dataset in Kalenjin & Swahili",
] as const;

export function AiSurveyArchitectPanel({
  onApproveBlueprint,
  onLoadIntoDesigner,
}: {
  onApproveBlueprint: (blueprint: SurveyBlueprint) => void;
  onLoadIntoDesigner: (blueprint: SurveyBlueprint) => void;
}) {
  const [prompt, setPrompt] = useState("");
  const [regionId, setRegionId] = useState<RegionId>("kalimantan-indonesia");
  const [budgetUsd, setBudgetUsd] = useState(2400);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [blueprint, setBlueprint] = useState<SurveyBlueprint | null>(null);

  const generate = async (customPrompt?: string) => {
    const activePrompt = (customPrompt ?? prompt).trim();
    if (activePrompt.length < 4) {
      setError("Describe your research objective (at least 4 characters).");
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/survey-architect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: activePrompt,
          preferredRegionId: regionId,
          targetBudgetUsd: Number(budgetUsd) || 2400,
        }),
      });
      if (!res.ok) throw new Error("Unable to generate blueprint");
      const data = (await res.json()) as SurveyBlueprint;
      setBlueprint(data);
    } catch {
      setError("Could not generate survey blueprint right now. Please retry.");
    } finally {
      setLoading(false);
    }
  };

  const selectedRegion = getRegionById(blueprint?.regionId ?? regionId);

  return (
    <div className="space-y-6 border-b border-[#0C261C]/12 pb-8">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0D7A5F]">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            <span>AI Research Instrument Architect</span>
          </div>
          <p className="mt-1 max-w-2xl text-sm text-[#0C261C]/72">
            State your hypothesis or field goal. Clarifield drafts sampling
            strata, IRB/FPIC consent scripts, Stata/R variable names, numeric
            bounds, honeypot controls, and escrow economics.
          </p>
        </div>
        {blueprint ? (
          <span className="font-mono text-[11px] font-semibold text-[#0D7A5F]">
            {blueprint.engine === "live-gemini"
              ? "GEMINI 2.5 LIVE"
              : "METHODOLOGY ENGINE"}
          </span>
        ) : null}
      </div>

      {/* Quick research brief chips */}
      <div className="flex flex-wrap gap-2">
        {QUICK_PROMPTS.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => {
              setPrompt(q);
              void generate(q);
            }}
            className="min-h-[34px] rounded-full border border-[#0C261C]/15 px-3.5 text-left text-xs font-medium text-[#0C261C]/80 transition-colors hover:border-[#0D7A5F] hover:text-[#0C261C] cursor-pointer"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Open input grid */}
      <div className="grid gap-4 md:grid-cols-12">
        <label className="block space-y-1.5 md:col-span-6">
          <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0C261C]/65">
            Research Objective / Field Brief
          </span>
          <input
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="e.g. Measure landslide road cuts, cinnamon loss, and household income shock in Trà Dơn..."
            className="h-12 w-full rounded-xl border border-[#0C261C]/20 bg-white px-4 text-sm outline-none focus:border-[#0D7A5F]"
          />
        </label>

        <label className="block space-y-1.5 md:col-span-3">
          <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0C261C]/65">
            Target Corridor
          </span>
          <select
            value={regionId}
            onChange={(e) => setRegionId(e.target.value as RegionId)}
            className="h-12 w-full rounded-xl border border-[#0C261C]/20 bg-white px-3 text-sm outline-none focus:border-[#0D7A5F]"
          >
            <optgroup label="Southeast Asia Flagship Corridors">
              {SEA_CORRIDORS.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}, {r.country} ({r.localCurrency})
                </option>
              ))}
            </optgroup>
            <optgroup label="Global Frontier Corridors">
              {GLOBAL_FRONTIER_CORRIDORS.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}, {r.country} ({r.localCurrency})
                </option>
              ))}
            </optgroup>
          </select>
        </label>

        <label className="block space-y-1.5 md:col-span-3">
          <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0C261C]/65">
            Escrow Budget (USD)
          </span>
          <input
            type="number"
            min={300}
            max={500000}
            step={100}
            value={budgetUsd}
            onChange={(e) => setBudgetUsd(Number(e.target.value))}
            className="h-12 w-full rounded-xl border border-[#0C261C]/20 bg-white px-4 font-mono text-sm outline-none focus:border-[#0D7A5F]"
          />
        </label>
      </div>

      {error ? <p className="text-xs font-semibold text-rose-700">{error}</p> : null}

      <button
        type="button"
        disabled={loading}
        onClick={() => void generate()}
        className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#0C261C] px-6 text-xs font-bold text-[#D4F257] transition-transform hover:-translate-y-0.5 disabled:opacity-60 cursor-pointer"
      >
        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          <Sparkles className="h-4 w-4" aria-hidden="true" />
        )}
        <span>
          {loading
            ? "Architecting sampling & questionnaire…"
            : "Draft Full Protocol with AI"}
        </span>
      </button>

      {/* Drafted Blueprint (Open Editorial Ledger) */}
      {blueprint ? (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: SNAPPY_EASE }}
          className="space-y-6 border-t border-[#0D7A5F]/25 pt-6"
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-2xl space-y-1">
              <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-[#0D7A5F]">
                <span>{blueprint.category}</span>
                <span>·</span>
                <span>{blueprint.samplingDesign.method}</span>
                <span>·</span>
                <span>{blueprint.samplingDesign.irbProtocolCode}</span>
              </div>
              <h3 className="font-display text-2xl font-extrabold text-[#0C261C]">
                {blueprint.title}
              </h3>
              <p className="text-sm text-[#0C261C]/75">{blueprint.summary}</p>
            </div>

            <div className="text-left sm:text-right">
              <div className="font-mono text-[10px] uppercase text-[#0C261C]/55">
                Estimated Escrow Lock
              </div>
              <div className="font-display text-3xl font-extrabold text-[#0C261C] tabular-nums">
                ${blueprint.totalEscrowUsd.toLocaleString("en-US")}
              </div>
              <div className="font-mono text-xs text-[#0D7A5F]">
                {blueprint.targetSamples} ×{" "}
                {Math.round(
                  blueprint.unitPayoutUsd * selectedRegion.fxPerUsd
                ).toLocaleString("en-US")}{" "}
                {selectedRegion.localCurrency} scout bounty
              </div>
            </div>
          </div>

          {/* Sampling summary strip */}
          <dl className="grid gap-4 border-y border-[#0C261C]/10 py-4 text-xs sm:grid-cols-3">
            <div>
              <dt className="font-mono text-[10px] uppercase text-[#0C261C]/55">
                Quota Strata
              </dt>
              <dd className="mt-1 leading-relaxed text-[#0C261C]/85">
                {blueprint.samplingDesign.strataQuotas}
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] uppercase text-[#0C261C]/55">
                Inclusion Rule
              </dt>
              <dd className="mt-1 leading-relaxed text-[#0C261C]/85">
                {blueprint.samplingDesign.inclusionCriteria}
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] uppercase text-[#0C261C]/55">
                Dialect &amp; Geofence
              </dt>
              <dd className="mt-1 leading-relaxed text-[#0C261C]/85">
                {blueprint.requiredDialect} · ±
                {blueprint.gpsGeofenceRadiusMeters}m · {blueprint.minAudioSeconds}s
                audio
              </dd>
            </div>
          </dl>

          {/* Drafted Variable Questions (Open hairline rows) */}
          <div className="divide-y divide-[#0C261C]/10">
            {blueprint.questions.map((q) => (
              <div
                key={q.id}
                className="flex flex-wrap items-start justify-between gap-3 py-3"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                    <span className="font-bold text-[#0D7A5F]">
                      {q.varName}
                    </span>
                    <span className="text-[#0C261C]/50">{q.inputType}</span>
                    {q.inputType === "NUMERIC" && q.unit ? (
                      <span className="text-[#0C261C]/65">
                        [{q.minVal ?? 0}–{q.maxVal ?? "∞"} {q.unit}]
                      </span>
                    ) : null}
                    {q.isHoneypotControl ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900">
                        <ShieldAlert className="h-3 w-3" aria-hidden="true" />
                        Honeypot Control
                      </span>
                    ) : null}
                  </div>
                  <p className="text-sm font-medium text-[#0C261C]">
                    {q.prompt}
                  </p>
                  {q.options && q.options.length > 0 ? (
                    <p className="text-xs text-[#0C261C]/60">
                      Options: {q.options.join(" · ")}
                    </p>
                  ) : null}
                </div>

                <div className="flex shrink-0 items-center gap-2 font-mono text-[10px] text-[#0C261C]/65">
                  {q.evidenceRequired.includes("audio") ? (
                    <span className="inline-flex items-center gap-1">
                      <Mic className="h-3 w-3 text-[#0D7A5F]" aria-hidden="true" />
                      audio
                    </span>
                  ) : null}
                  {q.evidenceRequired.includes("photo") ? (
                    <span className="inline-flex items-center gap-1">
                      <Camera className="h-3 w-3 text-[#0D7A5F]" aria-hidden="true" />
                      photo
                    </span>
                  ) : null}
                  {q.evidenceRequired.includes("gps") ? (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3 w-3 text-[#0D7A5F]" aria-hidden="true" />
                      gps
                    </span>
                  ) : null}
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onLoadIntoDesigner(blueprint)}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-full border border-[#0C261C]/25 bg-white px-5 text-xs font-bold text-[#0C261C] hover:border-[#0C261C] cursor-pointer"
            >
              <PenLine className="h-4 w-4" aria-hidden="true" />
              <span>Edit in Full Protocol Designer</span>
            </button>

            <KineticActionButton
              onClick={() => onApproveBlueprint(blueprint)}
              icon={<CheckCircle2 className="h-4 w-4" aria-hidden="true" />}
              activeLabel="Published Live!"
              className="min-h-[46px] bg-[#0D7A5F] px-6 text-xs font-bold text-white hover:bg-[#0A634D]"
            >
              Fund Escrow &amp; Publish Live
            </KineticActionButton>
          </div>
        </motion.div>
      ) : null}
    </div>
  );
}
