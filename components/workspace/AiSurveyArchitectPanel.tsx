"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Camera,
  CheckCircle2,
  Loader2,
  MapPin,
  Mic,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { FIELD_REGIONS, getRegionById } from "@/lib/clarifield-seed";
import type {
  RegionId,
  SurveyBlueprint,
} from "@/lib/clarifield-types";
import { KineticActionButton, SNAPPY_EASE } from "@/components/ui/interactive-primitives";

const QUICK_PROMPTS = [
  "Nam Trà My landslide road cuts, cinnamon drying loss & elder interviews",
  "Mekong Delta mangrove salinity readings with tidal check",
  "Kalenjin spoken crop-disease Q&A dataset for AI research",
] as const;

export function AiSurveyArchitectPanel({
  onApproveBlueprint,
}: {
  onApproveBlueprint: (blueprint: SurveyBlueprint) => void;
}) {
  const [prompt, setPrompt] = useState("");
  const [regionId, setRegionId] = useState<RegionId>("nam-tra-my-vietnam");
  const [budgetUsd, setBudgetUsd] = useState(5500);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [blueprint, setBlueprint] = useState<SurveyBlueprint | null>(null);

  const generate = async (customPrompt?: string) => {
    const activePrompt = (customPrompt ?? prompt).trim();
    if (activePrompt.length < 4) {
      setError("Enter a short research goal first (e.g. landslide & cinnamon survey).");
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
          targetBudgetUsd: Number(budgetUsd) || 5500,
        }),
      });
      if (!res.ok) throw new Error("Unable to generate blueprint");
      const data = (await res.json()) as SurveyBlueprint;
      setBlueprint(data);
    } catch {
      setError("Could not generate survey plan right now. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const selectedRegion = getRegionById(blueprint?.regionId ?? regionId);

  return (
    <div className="space-y-5 rounded-3xl border border-[#0C261C]/14 bg-[#FAF6EE] p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0D7A5F]">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            <span>AI Survey Architect</span>
          </div>
          <p className="mt-1 text-xs text-[#0C261C]/72">
            Describe your research objective—AI generates modular questions,
            required proof, honeypot controls, and an escrow estimate.
          </p>
        </div>
        {blueprint ? (
          <span className="rounded-full bg-[#0C261C] px-3 py-1 font-mono text-[10px] font-bold text-[#D4F257]">
            {blueprint.engine === "live-gemini" ? "GEMINI 2.5 LIVE" : "SMART ARCHITECT"}
          </span>
        ) : null}
      </div>

      {/* Quick prompt pills */}
      <div className="flex flex-wrap gap-2">
        {QUICK_PROMPTS.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => {
              setPrompt(q);
              void generate(q);
            }}
            className="min-h-[34px] rounded-full border border-[#0C261C]/14 bg-white px-3 text-left text-[11px] font-medium text-[#0C261C]/85 transition-colors hover:border-[#0D7A5F] hover:text-[#0C261C] cursor-pointer"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Input controls */}
      <div className="grid gap-3 lg:grid-cols-12">
        <label className="block space-y-1 lg:col-span-6">
          <span className="text-xs font-semibold text-[#0C261C]/75">
            Research goal
          </span>
          <input
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="e.g. Track rural clinic medicine stockouts in highland communes..."
            className="h-11 w-full rounded-xl border border-[#0C261C]/18 bg-white px-3.5 text-sm outline-none focus:border-[#0D7A5F]"
          />
        </label>

        <label className="block space-y-1 lg:col-span-3">
          <span className="text-xs font-semibold text-[#0C261C]/75">
            Target corridor
          </span>
          <select
            value={regionId}
            onChange={(e) => setRegionId(e.target.value as RegionId)}
            className="h-11 w-full rounded-xl border border-[#0C261C]/18 bg-white px-3 text-sm outline-none"
          >
            {FIELD_REGIONS.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name} ({r.localCurrency})
              </option>
            ))}
          </select>
        </label>

        <label className="block space-y-1 lg:col-span-3">
          <span className="text-xs font-semibold text-[#0C261C]/75">
            Target budget (USD)
          </span>
          <input
            type="number"
            min={500}
            max={250000}
            step={500}
            value={budgetUsd}
            onChange={(e) => setBudgetUsd(Number(e.target.value))}
            className="h-11 w-full rounded-xl border border-[#0C261C]/18 bg-white px-3 font-mono text-sm outline-none"
          />
        </label>
      </div>

      {error ? (
        <p className="text-xs font-semibold text-rose-700">{error}</p>
      ) : null}

      <div className="flex flex-wrap items-center gap-3">
        <KineticActionButton
          disabled={loading}
          onClick={() => void generate()}
          icon={
            loading ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Sparkles className="h-4 w-4" aria-hidden="true" />
            )
          }
          className="min-h-[44px] bg-[#0C261C] px-5 text-xs text-[#D4F257]"
        >
          {loading
            ? "Drafting Survey & Escrow..."
            : "Generate Survey & Escrow Plan"}
        </KineticActionButton>
      </div>

      {/* Generated Blueprint Preview */}
      {blueprint ? (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: SNAPPY_EASE }}
          className="space-y-4 rounded-2xl border border-[#0C261C]/14 bg-white p-5"
        >
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <span className="text-xs font-semibold text-[#0D7A5F]">
                {blueprint.category} · {blueprint.requiredDialect}
              </span>
              <h3 className="font-display mt-1 text-xl font-extrabold text-[#0C261C]">
                {blueprint.title}
              </h3>
              <p className="mt-1 max-w-2xl text-xs text-slate-600">
                {blueprint.summary}
              </p>
            </div>
            <div className="text-right font-mono">
              <div className="text-2xl font-extrabold text-[#0C261C]">
                ${blueprint.totalEscrowUsd.toLocaleString("en-US")}
              </div>
              <div className="text-[11px] font-semibold text-emerald-700">
                {blueprint.targetSamples} samples · ~
                {blueprint.estimatedSavingVsAgencyPercent}% saved vs travel team
              </div>
            </div>
          </div>

          {/* Modular Questions List */}
          <ol className="space-y-2.5">
            {blueprint.questions.map((q, idx) => (
              <li
                key={q.id}
                className={`flex flex-col justify-between gap-2 rounded-xl border p-3.5 sm:flex-row sm:items-center ${
                  q.isHoneypotControl
                    ? "border-amber-200 bg-amber-50/60"
                    : "border-slate-200/80 bg-[#FAF9F6]"
                }`}
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
                    <span className="font-mono text-slate-500">Q{idx + 1}</span>
                    <span className="text-[#0C261C]">{q.inputType}</span>
                    {q.isHoneypotControl ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-200/80 px-2 py-0.5 text-[10px] font-bold text-amber-950">
                        <ShieldAlert className="h-3 w-3" aria-hidden="true" />
                        Honeypot Control
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-1 text-sm font-medium text-[#0C261C]">
                    {q.prompt}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1.5 text-[10px] font-semibold text-slate-700">
                  {q.evidenceRequired.includes("audio") ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 border border-slate-200">
                      <Mic className="h-3 w-3 text-emerald-700" aria-hidden="true" />
                      Audio
                    </span>
                  ) : null}
                  {q.evidenceRequired.includes("photo") ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 border border-slate-200">
                      <Camera className="h-3 w-3 text-emerald-700" aria-hidden="true" />
                      Photo
                    </span>
                  ) : null}
                  {q.evidenceRequired.includes("gps") ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 border border-slate-200">
                      <MapPin className="h-3 w-3 text-emerald-700" aria-hidden="true" />
                      GPS
                    </span>
                  ) : null}
                </div>
              </li>
            ))}
          </ol>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4">
            <div className="font-mono text-xs text-slate-600">
              Scout: ${blueprint.unitPayoutUsd} (
              {(blueprint.unitPayoutUsd * selectedRegion.fxPerUsd).toLocaleString(
                "en-US",
                { maximumFractionDigits: 0 }
              )}{" "}
              {selectedRegion.localCurrency}) · Validator: $
              {blueprint.verifierStipendUsd} · Fee: 3.5%
            </div>

            <KineticActionButton
              onClick={() => {
                onApproveBlueprint(blueprint);
                setBlueprint(null);
                setPrompt("");
              }}
              icon={<CheckCircle2 className="h-4 w-4" aria-hidden="true" />}
              className="min-h-[44px] bg-emerald-600 px-6 text-xs text-white hover:bg-emerald-700"
            >
              Fund Escrow &amp; Publish Campaign
            </KineticActionButton>
          </div>
        </motion.div>
      ) : null}
    </div>
  );
}
