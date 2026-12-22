"use client";

import React, { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import {
  Camera,
  CheckCircle2,
  Download,
  FileArchive,
  FileSpreadsheet,
  FileText,
  MapPin,
  Mic,
  Pause,
  Play,
  Plus,
  Radio,
  ShieldAlert,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  GLOBAL_FRONTIER_CORRIDORS,
  RESEARCH_BLUEPRINT_TEMPLATES,
  SEA_CORRIDORS,
  getRegionById,
} from "@/lib/clarifield-seed";
import type {
  FpicMethod,
  ModularSurveyQuestion,
  QuestionInputType,
  RegionId,
  SamplingMethod,
  SurveyBlueprint,
  UseCaseCategory,
} from "@/lib/clarifield-types";
import { useClarifield } from "@/lib/clarifield-context";
import {
  downloadCodebookMarkdown,
  downloadEvidenceBundleZip,
  downloadSamplesCsv,
} from "@/lib/clarifield-export";
import { AiSurveyArchitectPanel } from "@/components/workspace/AiSurveyArchitectPanel";
import {
  NumberPopIn,
  TextStateButton,
} from "@/components/ui/interactive-primitives";

const GeoHeatmapPanel = dynamic(
  () => import("@/components/workspace/GeoHeatmapPanel"),
  {
    ssr: false,
    loading: () => (
      <div className="h-[340px] animate-pulse rounded-3xl bg-[#E7F2EC]" />
    ),
  }
);

const WorkspaceAnalyticsChart = dynamic(
  () => import("@/components/workspace/WorkspaceAnalyticsChart"),
  {
    ssr: false,
    loading: () => (
      <div className="h-[240px] animate-pulse rounded-2xl bg-[#EFECE3]" />
    ),
  }
);

type OrgTab = "studio" | "studies" | "dataset";

function slugifyVar(text: string, fallbackIdx: number): string {
  const cleaned = text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 28);
  return cleaned || `q_${fallbackIdx}`;
}

function makeBlankQuestion(index: number): ModularSurveyQuestion {
  return {
    id: `Q${index}`,
    varName: `item_${index}`,
    prompt: "",
    inputType: "SINGLE_CHOICE",
    required: true,
    evidenceRequired: ["gps"],
    options: ["Option A", "Option B"],
  };
}

export function OrganizationResearchStudio() {
  const {
    projects,
    samples,
    escrow,
    toggleProjectStatus,
    createCampaign,
    setExpandedSampleId,
    showToast,
  } = useClarifield();

  const [activeTab, setActiveTab] = useState<OrgTab>(
    projects.length === 0 ? "studio" : "studies"
  );
  const [selectedDatasetProjectId, setSelectedDatasetProjectId] =
    useState<string>("ALL");

  // Full Research Protocol & Questionnaire Designer state (starts clean & editable)
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [regionId, setRegionId] = useState<RegionId>("kalimantan-indonesia");
  const [category, setCategory] = useState<UseCaseCategory>("Academic/NGO M&E");
  const [samplingMethod, setSamplingMethod] =
    useState<SamplingMethod>("STRATIFIED_QUOTA");
  const [targetSamples, setTargetSamples] = useState(120);
  const [unitPayoutUsd, setUnitPayoutUsd] = useState(14);
  const [strataQuotas, setStrataQuotas] = useState("");
  const [inclusionCriteria, setInclusionCriteria] = useState("");
  const [exclusionCriteria, setExclusionCriteria] = useState("");
  const [irbProtocolCode, setIrbProtocolCode] = useState("");
  const [fpicConsentScript, setFpicConsentScript] = useState("");
  const [requiredDialect, setRequiredDialect] = useState("Quảng Nam Highland");
  const [minTrustScore, setMinTrustScore] = useState(70);
  const [gpsGeofenceRadiusMeters, setGpsGeofenceRadiusMeters] = useState(250);
  const [minAudioSeconds, setMinAudioSeconds] = useState(20);
  const [fpicMethod, setFpicMethod] = useState<FpicMethod>("VOICE_SIGNATURE");
  const [honeypotRatePercent, setHoneypotRatePercent] = useState(10);
  const [questions, setQuestions] = useState<ModularSurveyQuestion[]>([
    {
      id: "Q1",
      varName: "primary_observation",
      prompt: "",
      inputType: "SINGLE_CHOICE",
      required: true,
      evidenceRequired: ["photo", "gps"],
      options: ["Yes", "No", "Partially"],
    },
    {
      id: "Q2",
      varName: "respondent_voice_note",
      prompt: "",
      inputType: "OPEN_DIALECT",
      required: true,
      evidenceRequired: ["audio"],
    },
  ]);

  const region = getRegionById(regionId);

  // Live transparent escrow economics
  const economics = useMemo(() => {
    const n = Math.max(10, Number(targetSamples) || 0);
    const unit = Math.max(1, Number(unitPayoutUsd) || 0);
    const verifierStipend = Number(Math.max(2.5, unit * 0.2).toFixed(2));
    const subtotal = n * (unit + verifierStipend);
    const platformFee = Number((subtotal * 0.035).toFixed(2));
    const totalUsd = Number((subtotal + platformFee).toFixed(0));
    const unitLocal = Math.round(unit * region.fxPerUsd);
    return { verifierStipend, platformFee, totalUsd, unitLocal };
  }, [region.fxPerUsd, targetSamples, unitPayoutUsd]);

  const totals = useMemo(() => {
    const budget = projects.reduce((sum, p) => sum + p.escrowBudgetUsd, 0);
    const released = projects.reduce((sum, p) => sum + p.escrowReleasedUsd, 0);
    const certified = samples.filter((s) => s.stage === "CERTIFIED").length;
    const pending = samples.filter((s) => s.stage === "VERIFIER_REVIEW").length;
    const attention = samples.filter(
      (s) =>
        s.stage === "RECOLLECTION_REQUESTED" || s.stage === "QUARANTINED"
    ).length;
    const liveCount = projects.filter((p) => p.status === "ACTIVE").length;
    return { budget, released, certified, pending, attention, liveCount };
  }, [projects, samples]);

  const loadTemplate = (templateId: string) => {
    const tpl = RESEARCH_BLUEPRINT_TEMPLATES.find((t) => t.id === templateId);
    if (!tpl) return;
    setTitle(tpl.title);
    setSummary(tpl.summary);
    setRegionId(tpl.regionId);
    setCategory(tpl.category);
    setSamplingMethod(tpl.samplingDesign.method);
    setTargetSamples(tpl.targetSamples);
    setUnitPayoutUsd(tpl.unitPayoutUsd);
    setStrataQuotas(tpl.samplingDesign.strataQuotas);
    setInclusionCriteria(tpl.samplingDesign.inclusionCriteria);
    setExclusionCriteria(tpl.samplingDesign.exclusionCriteria);
    setIrbProtocolCode(tpl.samplingDesign.irbProtocolCode);
    setFpicConsentScript(tpl.samplingDesign.fpicConsentScript);
    setRequiredDialect(tpl.requiredDialect);
    setMinTrustScore(tpl.minTrustScore);
    setGpsGeofenceRadiusMeters(tpl.gpsGeofenceRadiusMeters);
    setMinAudioSeconds(tpl.minAudioSeconds);
    setHoneypotRatePercent(tpl.honeypotRatePercent);
    setQuestions(tpl.modularQuestions.map((q) => ({ ...q })));
    showToast({
      title: "Editable template loaded",
      description:
        "Review every field, edit variables, then fund escrow to publish LIVE.",
      tone: "cyan",
    });
  };

  const loadAiBlueprintIntoDesigner = (bp: SurveyBlueprint) => {
    setTitle(bp.title);
    setSummary(bp.summary);
    setRegionId(bp.regionId);
    setCategory(bp.category);
    setSamplingMethod(bp.samplingDesign.method);
    setTargetSamples(bp.targetSamples);
    setUnitPayoutUsd(bp.unitPayoutUsd);
    setStrataQuotas(bp.samplingDesign.strataQuotas);
    setInclusionCriteria(bp.samplingDesign.inclusionCriteria);
    setExclusionCriteria(bp.samplingDesign.exclusionCriteria);
    setIrbProtocolCode(bp.samplingDesign.irbProtocolCode);
    setFpicConsentScript(bp.samplingDesign.fpicConsentScript);
    setRequiredDialect(bp.requiredDialect);
    setGpsGeofenceRadiusMeters(bp.gpsGeofenceRadiusMeters);
    setMinAudioSeconds(bp.minAudioSeconds);
    setHoneypotRatePercent(bp.honeypotRatePercent);
    setQuestions(bp.questions.map((q) => ({ ...q })));
    showToast({
      title: "AI draft loaded into designer",
      description: "Customize strata, bounds, or questions before publishing.",
      tone: "emerald",
    });
  };

  const handlePublishAiDirectly = (bp: SurveyBlueprint) => {
    createCampaign({
      title: bp.title,
      regionId: bp.regionId,
      category: bp.category,
      status: "ACTIVE",
      targetSamples: bp.targetSamples,
      unitPayoutUsd: bp.unitPayoutUsd,
      minAudioSeconds: bp.minAudioSeconds,
      gpsGeofenceRadiusMeters: bp.gpsGeofenceRadiusMeters,
      fpicMethod: "VOICE_SIGNATURE",
      honeypotRatePercent: bp.honeypotRatePercent,
      summary: bp.summary,
      requiredDialect: bp.requiredDialect,
      modularQuestions: bp.questions,
      samplingDesign: bp.samplingDesign,
    });
    setActiveTab("studies");
  };

  const updateQuestion = (
    idx: number,
    patch: Partial<ModularSurveyQuestion>
  ) => {
    setQuestions((prev) =>
      prev.map((q, i) => (i === idx ? { ...q, ...patch } : q))
    );
  };

  const toggleEvidence = (idx: number, ev: "audio" | "photo" | "gps") => {
    setQuestions((prev) =>
      prev.map((q, i) => {
        if (i !== idx) return q;
        const exists = q.evidenceRequired.includes(ev);
        return {
          ...q,
          evidenceRequired: exists
            ? q.evidenceRequired.filter((item) => item !== ev)
            : [...q.evidenceRequired, ev],
        };
      })
    );
  };

  const handleSaveStudy = (status: "DRAFT" | "ACTIVE") => {
    if (title.trim().length < 5) {
      showToast({
        title: "Study title required",
        description: "Enter a descriptive study title before saving.",
        tone: "rose",
      });
      return;
    }
    const validQuestions = questions
      .filter((q) => q.prompt.trim().length > 0)
      .map((q, i) => ({
        ...q,
        id: q.id || `Q${i + 1}`,
        varName: q.varName.trim() || slugifyVar(q.prompt, i + 1),
      }));

    if (validQuestions.length === 0) {
      showToast({
        title: "Add at least one survey question",
        description: "Fill out the prompt for Q1 or load an editable template.",
        tone: "rose",
      });
      return;
    }

    createCampaign({
      title,
      regionId,
      category,
      status,
      targetSamples: Number(targetSamples) || 100,
      unitPayoutUsd: Number(unitPayoutUsd) || 12,
      minAudioSeconds: Number(minAudioSeconds) || 20,
      gpsGeofenceRadiusMeters: Number(gpsGeofenceRadiusMeters) || 200,
      fpicMethod,
      honeypotRatePercent: Number(honeypotRatePercent) || 10,
      minTrustScore: Number(minTrustScore) || 70,
      requiredDialect: requiredDialect.trim() || region.languages[0],
      summary:
        summary.trim() ||
        `${category} field study in ${region.name} requiring ${validQuestions.length} verified responses.`,
      modularQuestions: validQuestions,
      samplingDesign: {
        method: samplingMethod,
        strataQuotas:
          strataQuotas.trim() ||
          `Balanced household quotas inside ${region.name}.`,
        inclusionCriteria:
          inclusionCriteria.trim() ||
          `Adult respondent (≥18) residing inside ${region.name}.`,
        exclusionCriteria:
          exclusionCriteria.trim() ||
          "Refusal of FPIC consent or GPS outside target geofence.",
        irbProtocolCode: irbProtocolCode.trim() || "IRB-PENDING",
        fpicConsentScript:
          fpicConsentScript.trim() ||
          "I am collecting independent research evidence. Audio and GPS are anonymized for validation and revocable within 90 days.",
      },
    });
    setActiveTab("studies");
  };

  const filteredDatasetSamples = useMemo(() => {
    if (selectedDatasetProjectId === "ALL") return samples;
    return samples.filter((s) => s.projectId === selectedDatasetProjectId);
  }, [samples, selectedDatasetProjectId]);

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(filteredDatasetSamples, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "clarifield-field-evidence.json";
    a.click();
    URL.revokeObjectURL(url);
    showToast({
      title: `Exported JSON (${filteredDatasetSamples.length} packets)`,
      tone: "citron",
    });
  };

  return (
    <div className="min-h-screen bg-[#FAF8F3] text-[#0C261C]">
      <div className="mx-auto max-w-[1320px] space-y-10 px-5 py-8 sm:px-8 sm:py-10">
        {/* Editorial Studio Header */}
        <section className="flex flex-col justify-between gap-6 border-b border-[#0C261C]/14 pb-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-[#0D7A5F]">
              Organization Research Studio
            </p>
            <h1 className="font-display mt-2 text-3xl font-extrabold tracking-tight sm:text-5xl">
              Design studies.{" "}
              <span className="font-editorial font-normal italic text-[#0D7A5F]">
                Own the provenance.
              </span>
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#0C261C]/72 sm:text-[15px]">
              Author sampling quotas, Stata/R variable schemas, honeypot checks,
              and participant consent scripts. Fund your budget and publish
              live to local scouts.
            </p>
          </div>

          {/* Open typographic KPI ledger */}
          <dl className="grid grid-cols-2 gap-x-8 gap-y-4 sm:grid-cols-4">
            <div>
              <dt className="text-xs font-medium text-[#0C261C]/55">
                Live Studies
              </dt>
              <dd className="font-display text-2xl font-extrabold text-[#0C261C]">
                <NumberPopIn value={totals.liveCount} />
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-[#0C261C]/55">
                Escrow Vault
              </dt>
              <dd className="font-display text-2xl font-extrabold text-[#0D7A5F]">
                <NumberPopIn value={totals.budget} prefix="$" />
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-[#0C261C]/55">
                Certified
              </dt>
              <dd className="font-display text-2xl font-extrabold text-[#0C261C]">
                <NumberPopIn value={totals.certified} />
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-[#0C261C]/55">
                Pending Audit
              </dt>
              <dd className="font-display text-2xl font-extrabold text-amber-700">
                <NumberPopIn value={totals.pending} />
              </dd>
            </div>
          </dl>
        </section>

        {/* Underline Workspace Navigation Tabs */}
        <nav
          aria-label="Organization Studio Sections"
          className="flex flex-wrap gap-6 border-b border-[#0C261C]/12"
        >
          {(
            [
              {
                id: "studio",
                label: "Survey Builder",
              },
              {
                id: "studies",
                label: `Live Map & Studies (${projects.length})`,
              },
              {
                id: "dataset",
                label: `Data & Downloads (${samples.length})`,
              },
            ] as const
          ).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`relative pb-3.5 text-sm font-bold transition-colors cursor-pointer ${
                  active
                    ? "text-[#0C261C]"
                    : "text-[#0C261C]/55 hover:text-[#0C261C]"
                }`}
              >
                {tab.label}
                {active ? (
                  <motion.span
                    layoutId="org-studio-tab-line"
                    className="absolute right-0 bottom-0 left-0 h-[2.5px] bg-[#0D7A5F]"
                  />
                ) : null}
              </button>
            );
          })}
        </nav>

        {/* ============================================================
            TAB 1: PROTOCOL & QUESTIONNAIRE DESIGNER
            ============================================================ */}
        {activeTab === "studio" ? (
          <div className="space-y-12">
            {/* Option A: AI Instrument Architect */}
            <AiSurveyArchitectPanel
              onApproveBlueprint={handlePublishAiDirectly}
              onLoadIntoDesigner={loadAiBlueprintIntoDesigner}
            />

            {/* Option B: Optional Editable Template Loader */}
            <section className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold text-[#0C261C]/60">
                  Or start from an editable Southeast Asia &amp; Global research
                  template (loads into form below)
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {RESEARCH_BLUEPRINT_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => loadTemplate(tpl.id)}
                    className="min-h-[38px] rounded-full border border-[#0C261C]/18 bg-white px-4 text-xs font-semibold text-[#0C261C] transition-colors hover:border-[#0D7A5F] hover:bg-[#E7F2EC] cursor-pointer"
                  >
                    + Load: {tpl.label}
                  </button>
                ))}
              </div>
            </section>

            {/* Full Open Multi-Section Protocol Form */}
            <section className="space-y-10">
              {/* Section 1: Framing & Sampling */}
              <div className="grid gap-8 border-t border-[#0C261C]/14 pt-8 lg:grid-cols-12">
                <div className="lg:col-span-4">
                  <span className="font-mono text-xs font-bold text-[#0D7A5F]">
                    01 · FRAMING &amp; SAMPLING
                  </span>
                  <h2 className="font-display mt-1 text-2xl font-extrabold">
                    Study Objective &amp; Quotas
                  </h2>
                  <p className="mt-2 text-xs leading-relaxed text-[#0C261C]/68">
                    Define target population, sampling frame, inclusion/exclusion
                    rules, and target sample size N before funding escrow.
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:col-span-8">
                  <label className="block space-y-1 sm:col-span-2">
                    <span className="text-xs font-semibold text-[#0C261C]/65">
                      Study Title *
                    </span>
                    <input
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g. Trà Dơn & Trà Leng Landslide Access & Cinnamon Livelihood Study"
                      className="h-11 w-full rounded-xl border border-[#0C261C]/20 bg-white px-3.5 text-sm outline-none focus:border-[#0D7A5F]"
                    />
                  </label>

                  <label className="block space-y-1 sm:col-span-2">
                    <span className="text-xs font-semibold text-[#0C261C]/65">
                      Research Hypothesis / Brief Summary
                    </span>
                    <textarea
                      rows={2}
                      value={summary}
                      onChange={(e) => setSummary(e.target.value)}
                      placeholder="What decision, paper, or ESG verification question will this dataset answer?"
                      className="w-full rounded-xl border border-[#0C261C]/20 bg-white p-3.5 text-sm outline-none focus:border-[#0D7A5F]"
                    />
                  </label>

                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-[#0C261C]/65">
                      Target Corridor
                    </span>
                    <select
                      value={regionId}
                      onChange={(e) => {
                        const nextId = e.target.value as RegionId;
                        setRegionId(nextId);
                        setRequiredDialect(getRegionById(nextId).languages[0]);
                      }}
                      className="h-11 w-full rounded-xl border border-[#0C261C]/20 bg-white px-3 text-sm"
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

                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-[#0C261C]/65">
                      Research Domain
                    </span>
                    <select
                      value={category}
                      onChange={(e) =>
                        setCategory(e.target.value as UseCaseCategory)
                      }
                      className="h-11 w-full rounded-xl border border-[#0C261C]/20 bg-white px-3 text-sm"
                    >
                      <option value="Academic/NGO M&E">Academic/NGO M&amp;E</option>
                      <option value="Climate/ESG MRV">Climate/ESG MRV</option>
                      <option value="Low-Resource AI Datasets">
                        Low-Resource AI Datasets
                      </option>
                      <option value="Emerging-Market Intelligence">
                        Emerging-Market Intelligence
                      </option>
                    </select>
                  </label>

                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-[#0C261C]/65">
                      Sampling Method
                    </span>
                    <select
                      value={samplingMethod}
                      onChange={(e) =>
                        setSamplingMethod(e.target.value as SamplingMethod)
                      }
                      className="h-11 w-full rounded-xl border border-[#0C261C]/20 bg-white px-3 text-sm"
                    >
                      <option value="STRATIFIED_QUOTA">Stratified Quota</option>
                      <option value="CLUSTER_RANDOM">Cluster Random</option>
                      <option value="PURPOSIVE_KEY_INFORMANT">
                        Purposive Key-Informant
                      </option>
                      <option value="PANEL_LONGITUDINAL">
                        Longitudinal Panel
                      </option>
                    </select>
                  </label>

                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-[#0C261C]/65">
                      Target Sample Size (N)
                    </span>
                    <input
                      type="number"
                      min={10}
                      max={5000}
                      value={targetSamples}
                      onChange={(e) => setTargetSamples(Number(e.target.value))}
                      className="h-11 w-full rounded-xl border border-[#0C261C]/20 bg-white px-3 font-mono text-sm"
                    />
                  </label>

                  <label className="block space-y-1 sm:col-span-2">
                    <span className="text-xs font-semibold text-[#0C261C]/65">
                      Strata &amp; Quota Rules
                    </span>
                    <input
                      value={strataQuotas}
                      onChange={(e) => setStrataQuotas(e.target.value)}
                      placeholder="e.g. 50% near-road hamlets, 50% remote ridges; ≥40% female-headed households"
                      className="h-11 w-full rounded-xl border border-[#0C261C]/20 bg-white px-3.5 text-sm"
                    />
                  </label>

                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-[#0C261C]/65">
                      Inclusion Criteria
                    </span>
                    <input
                      value={inclusionCriteria}
                      onChange={(e) => setInclusionCriteria(e.target.value)}
                      placeholder="Who qualifies to be interviewed?"
                      className="h-11 w-full rounded-xl border border-[#0C261C]/20 bg-white px-3.5 text-sm"
                    />
                  </label>

                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-[#0C261C]/65">
                      Exclusion Criteria
                    </span>
                    <input
                      value={exclusionCriteria}
                      onChange={(e) => setExclusionCriteria(e.target.value)}
                      placeholder="Who must be excluded?"
                      className="h-11 w-full rounded-xl border border-[#0C261C]/20 bg-white px-3.5 text-sm"
                    />
                  </label>
                </div>
              </div>

              {/* Section 2: Multi-Type Questionnaire Builder */}
              <div className="grid gap-8 border-t border-[#0C261C]/14 pt-8 lg:grid-cols-12">
                <div className="lg:col-span-4">
                  <span className="font-mono text-xs font-bold text-[#0D7A5F]">
                    02 · QUESTIONNAIRE SCHEMA
                  </span>
                  <h2 className="font-display mt-1 text-2xl font-extrabold">
                    Variables, Proof &amp; Honeypots
                  </h2>
                  <p className="mt-2 text-xs leading-relaxed text-[#0C261C]/68">
                    Each question exports directly as a wide-format CSV column
                    (`var_*`). Attach required media proofs and mark at least one
                    honeypot control trap.
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      setQuestions((prev) => [
                        ...prev,
                        makeBlankQuestion(prev.length + 1),
                      ])
                    }
                    className="mt-4 inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#0C261C]/25 px-4 text-xs font-bold hover:border-[#0D7A5F] hover:bg-[#E7F2EC] cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    Add Question Variable
                  </button>
                </div>

                <div className="divide-y divide-[#0C261C]/12 border-y border-[#0C261C]/14 lg:col-span-8">
                  {questions.map((q, idx) => (
                    <div
                      key={`${q.id}-${idx}`}
                      className={`space-y-3 py-5 ${
                        q.isHoneypotControl ? "bg-amber-50/75 px-3" : ""
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-bold text-[#0D7A5F]">
                            Q{idx + 1}
                          </span>
                          <input
                            value={q.varName}
                            onChange={(e) =>
                              updateQuestion(idx, {
                                varName: e.target.value
                                  .toLowerCase()
                                  .replace(/[^a-z0-9_]/g, "_"),
                              })
                            }
                            placeholder="var_name"
                            aria-label={`Variable name for question ${idx + 1}`}
                            className="h-8 w-44 rounded-lg border border-[#0C261C]/20 bg-white px-2.5 font-mono text-xs"
                          />
                          <select
                            value={q.inputType}
                            onChange={(e) =>
                              updateQuestion(idx, {
                                inputType: e.target.value as QuestionInputType,
                              })
                            }
                            className="h-8 rounded-lg border border-[#0C261C]/20 bg-white px-2 text-xs font-medium"
                          >
                            <option value="SINGLE_CHOICE">Single Choice</option>
                            <option value="MULTI_CHOICE">Multi Choice</option>
                            <option value="LIKERT_5">Likert 1 to 5</option>
                            <option value="NUMERIC">Numeric (bounded)</option>
                            <option value="OPEN_DIALECT">
                              Open Dialect Audio
                            </option>
                            <option value="PHOTO_PROOF">Photo Proof</option>
                          </select>
                        </div>

                        <div className="flex items-center gap-2">
                          <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-900 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={Boolean(q.isHoneypotControl)}
                              onChange={(e) =>
                                updateQuestion(idx, {
                                  isHoneypotControl: e.target.checked,
                                })
                              }
                            />
                            <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                            Honeypot
                          </label>
                          {questions.length > 1 ? (
                            <button
                              type="button"
                              aria-label={`Remove question ${idx + 1}`}
                              onClick={() =>
                                setQuestions((prev) =>
                                  prev.filter((_, i) => i !== idx)
                                )
                              }
                              className="p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer"
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                            </button>
                          ) : null}
                        </div>
                      </div>

                      <input
                        value={q.prompt}
                        onChange={(e) =>
                          updateQuestion(idx, { prompt: e.target.value })
                        }
                        placeholder="Enter exact question read to respondent..."
                        className="h-10 w-full rounded-xl border border-[#0C261C]/18 bg-white px-3 text-sm outline-none focus:border-[#0D7A5F]"
                      />

                      {(q.inputType === "SINGLE_CHOICE" ||
                        q.inputType === "MULTI_CHOICE" ||
                        q.inputType === "LIKERT_5") && (
                        <input
                          value={(q.options ?? []).join(", ")}
                          onChange={(e) =>
                            updateQuestion(idx, {
                              options: e.target.value
                                .split(",")
                                .map((s) => s.trim())
                                .filter(Boolean),
                            })
                          }
                          placeholder="Comma-separated options, e.g. Motorbike passable, Foot trail only, Cut off"
                          className="h-9 w-full rounded-lg border border-[#0C261C]/15 bg-white px-3 text-xs"
                        />
                      )}

                      {q.inputType === "NUMERIC" ? (
                        <div className="grid grid-cols-3 gap-2">
                          <input
                            value={q.unit ?? ""}
                            onChange={(e) =>
                              updateQuestion(idx, { unit: e.target.value })
                            }
                            placeholder="Unit (%, ppt, m)"
                            className="h-9 rounded-lg border border-[#0C261C]/15 bg-white px-2.5 text-xs"
                          />
                          <input
                            type="number"
                            value={q.minVal ?? ""}
                            onChange={(e) =>
                              updateQuestion(idx, {
                                minVal:
                                  e.target.value === ""
                                    ? undefined
                                    : Number(e.target.value),
                              })
                            }
                            placeholder="Min valid"
                            className="h-9 rounded-lg border border-[#0C261C]/15 bg-white px-2.5 font-mono text-xs"
                          />
                          <input
                            type="number"
                            value={q.maxVal ?? ""}
                            onChange={(e) =>
                              updateQuestion(idx, {
                                maxVal:
                                  e.target.value === ""
                                    ? undefined
                                    : Number(e.target.value),
                              })
                            }
                            placeholder="Max valid"
                            className="h-9 rounded-lg border border-[#0C261C]/15 bg-white px-2.5 font-mono text-xs"
                          />
                        </div>
                      ) : null}

                      {q.isHoneypotControl ? (
                        <input
                          value={q.expectedHoneypotAnswer ?? ""}
                          onChange={(e) =>
                            updateQuestion(idx, {
                              expectedHoneypotAnswer: e.target.value,
                            })
                          }
                          placeholder="Expected true benchmark answer (hidden from scouts)"
                          className="h-9 w-full rounded-lg border border-amber-300 bg-white px-3 text-xs"
                        />
                      ) : null}

                      <div className="flex flex-wrap items-center gap-3 text-xs">
                        <span className="text-xs font-medium text-[#0C261C]/55">
                          Required proof:
                        </span>
                        {(["audio", "photo", "gps"] as const).map((ev) => {
                          const on = q.evidenceRequired.includes(ev);
                          return (
                            <button
                              key={ev}
                              type="button"
                              onClick={() => toggleEvidence(idx, ev)}
                              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-mono text-[10px] font-semibold transition-colors cursor-pointer ${
                                on
                                  ? "bg-[#0C261C] text-[#D4F257]"
                                  : "border border-[#0C261C]/18 text-[#0C261C]/60"
                              }`}
                            >
                              {ev === "audio" ? (
                                <Mic className="h-3 w-3" aria-hidden="true" />
                              ) : ev === "photo" ? (
                                <Camera className="h-3 w-3" aria-hidden="true" />
                              ) : (
                                <MapPin className="h-3 w-3" aria-hidden="true" />
                              )}
                              {ev}
                            </button>
                          );
                        })}
                        <input
                          value={q.skipCondition ?? ""}
                          onChange={(e) =>
                            updateQuestion(idx, {
                              skipCondition: e.target.value,
                            })
                          }
                          placeholder="Optional skip rule (e.g. If harvested)"
                          className="ml-auto h-7 w-48 rounded-lg border border-[#0C261C]/12 bg-white px-2 text-[11px]"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Section 3: Field Conditions, Ethics & Escrow Go-Live */}
              <div className="grid gap-8 border-t border-[#0C261C]/14 pt-8 lg:grid-cols-12">
                <div className="lg:col-span-4">
                  <span className="font-mono text-xs font-bold text-[#0D7A5F]">
                    03 · CONDITIONS, FPIC &amp; GO-LIVE
                  </span>
                  <h2 className="font-display mt-1 text-2xl font-extrabold">
                    Ethics &amp; Escrow Lock
                  </h2>
                  <p className="mt-2 text-xs leading-relaxed text-[#0C261C]/68">
                    Publishing LIVE locks your itemized escrow breakdown and
                    immediately dispatches this study to qualified Vietnam scouts.
                  </p>
                </div>

                <div className="space-y-6 lg:col-span-8">
                  <div className="grid gap-4 sm:grid-cols-3">
                    <label className="block space-y-1">
                      <span className="text-xs font-semibold text-[#0C261C]/65">
                        Required Dialect
                      </span>
                      <input
                        value={requiredDialect}
                        onChange={(e) => setRequiredDialect(e.target.value)}
                        className="h-11 w-full rounded-xl border border-[#0C261C]/20 bg-white px-3 text-sm"
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="text-xs font-semibold text-[#0C261C]/65">
                        Geofence Radius (m)
                      </span>
                      <input
                        type="number"
                        min={20}
                        max={2000}
                        value={gpsGeofenceRadiusMeters}
                        onChange={(e) =>
                          setGpsGeofenceRadiusMeters(Number(e.target.value))
                        }
                        className="h-11 w-full rounded-xl border border-[#0C261C]/20 bg-white px-3 font-mono text-sm"
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="text-xs font-semibold text-[#0C261C]/65">
                        Min Scout Trust Score
                      </span>
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={minTrustScore}
                        onChange={(e) =>
                          setMinTrustScore(Number(e.target.value))
                        }
                        className="h-11 w-full rounded-xl border border-[#0C261C]/20 bg-white px-3 font-mono text-sm"
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="text-xs font-semibold text-[#0C261C]/65">
                        Scout Bounty (USD/sample)
                      </span>
                      <input
                        type="number"
                        min={3}
                        max={200}
                        value={unitPayoutUsd}
                        onChange={(e) =>
                          setUnitPayoutUsd(Number(e.target.value))
                        }
                        className="h-11 w-full rounded-xl border border-[#0C261C]/20 bg-white px-3 font-mono text-sm"
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="text-xs font-semibold text-[#0C261C]/65">
                        Min Audio Proof (s)
                      </span>
                      <input
                        type="number"
                        min={5}
                        max={180}
                        value={minAudioSeconds}
                        onChange={(e) =>
                          setMinAudioSeconds(Number(e.target.value))
                        }
                        className="h-11 w-full rounded-xl border border-[#0C261C]/20 bg-white px-3 font-mono text-sm"
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="text-xs font-semibold text-[#0C261C]/65">
                        FPIC Consent Mode
                      </span>
                      <select
                        value={fpicMethod}
                        onChange={(e) =>
                          setFpicMethod(e.target.value as FpicMethod)
                        }
                        className="h-11 w-full rounded-xl border border-[#0C261C]/20 bg-white px-3 text-sm"
                      >
                        <option value="VOICE_SIGNATURE">Voice Signature</option>
                        <option value="DIGITAL_MARK">Digital Mark</option>
                      </select>
                    </label>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-3">
                    <label className="block space-y-1 sm:col-span-1">
                      <span className="text-xs font-semibold text-[#0C261C]/65">
                        IRB / Ethics Code
                      </span>
                      <input
                        value={irbProtocolCode}
                        onChange={(e) => setIrbProtocolCode(e.target.value)}
                        placeholder="IRB-VN-2026-041"
                        className="h-11 w-full rounded-xl border border-[#0C261C]/20 bg-white px-3 font-mono text-sm"
                      />
                    </label>
                    <label className="block space-y-1 sm:col-span-2">
                      <span className="text-xs font-semibold text-[#0C261C]/65">
                        Mandatory FPIC Consent Script (read before Q1)
                      </span>
                      <input
                        value={fpicConsentScript}
                        onChange={(e) => setFpicConsentScript(e.target.value)}
                        placeholder="Voluntary consent statement in local language..."
                        className="h-11 w-full rounded-xl border border-[#0C261C]/20 bg-white px-3.5 text-sm"
                      />
                    </label>
                  </div>

                  {/* Transparent Escrow Checkout Strip */}
                  <div className="flex flex-col justify-between gap-5 border-y-2 border-[#0C261C] py-5 sm:flex-row sm:items-center">
                    <div className="space-y-1">
                      <p className="text-xs font-semibold text-[#0D7A5F]">
                        Escrow Vault Summary ({targetSamples} samples ·{" "}
                        {region.localCurrency})
                      </p>
                      <p className="font-display text-3xl font-extrabold text-[#0C261C]">
                        ${economics.totalUsd.toLocaleString("en-US")} USD
                      </p>
                      <p className="font-mono text-xs text-[#0C261C]/68">
                        Scout gets{" "}
                        <strong>
                          {economics.unitLocal.toLocaleString("en-US")}{" "}
                          {region.localCurrency}
                        </strong>
                        /sample · Verifier ${economics.verifierStipend} · Fee $
                        {economics.platformFee}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => handleSaveStudy("DRAFT")}
                        className="min-h-[48px] rounded-full border border-[#0C261C]/25 bg-white px-5 text-xs font-bold text-[#0C261C] hover:border-[#0C261C] cursor-pointer"
                      >
                        Save as Draft
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSaveStudy("ACTIVE")}
                        className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#0C261C] px-6 text-xs font-extrabold text-[#D4F257] transition-transform hover:-translate-y-0.5 cursor-pointer"
                      >
                        <Radio className="h-4 w-4" aria-hidden="true" />
                        <span>Fund Escrow &amp; Publish LIVE</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </div>
        ) : null}

        {/* ============================================================
            TAB 2: ACTIVE STUDIES & GEO-HEATMAP
            ============================================================ */}
        {activeTab === "studies" ? (
          <div className="space-y-8">
            {/* Global & SEA Network Readiness Summary Strip */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-2xl bg-[#E5F1EA] p-4 text-[#0C261C]">
                <p className="text-xs font-semibold text-[#0D7A5F]">Active Corridors</p>
                <p className="font-display mt-1 text-3xl font-extrabold">
                  {SEA_CORRIDORS.length + GLOBAL_FRONTIER_CORRIDORS.length}
                </p>
                <p className="mt-0.5 text-xs text-[#0C261C]/70">
                  {SEA_CORRIDORS.length} Southeast Asia · {GLOBAL_FRONTIER_CORRIDORS.length} Global
                </p>
              </div>
              <div className="rounded-2xl bg-white p-4 text-[#0C261C] shadow-xs">
                <p className="text-xs font-semibold text-[#0C261C]/65">Ready Local Scouts</p>
                <p className="font-display mt-1 text-3xl font-extrabold text-[#0D7A5F]">
                  100+
                </p>
                <p className="mt-0.5 text-xs text-[#0C261C]/70">
                  Native dialect &amp; offline verified
                </p>
              </div>
              <div className="rounded-2xl bg-white p-4 text-[#0C261C] shadow-xs">
                <p className="text-xs font-semibold text-[#0C261C]/65">Median GPS Precision</p>
                <p className="font-display mt-1 text-3xl font-extrabold text-[#0C261C]">
                  ±3.1m
                </p>
                <p className="mt-0.5 text-xs text-[#0C261C]/70">
                  On device lock &amp; geofence check
                </p>
              </div>
              <div className="rounded-2xl bg-[#0C261C] p-4 text-[#FAF7F0]">
                <p className="text-xs font-semibold text-[#7CECC5]">Local Settlement</p>
                <p className="font-display mt-1 text-2xl font-extrabold text-[#D4F257]">
                  8 Currencies
                </p>
                <p className="mt-0.5 text-xs text-white/75">
                  VND · IDR · PHP · THB · KES · INR · PEN · MXN
                </p>
              </div>
            </div>

            <GeoHeatmapPanel samples={samples} projects={projects} />

            {projects.length === 0 ? (
              <div className="space-y-4 border-y border-[#0C261C]/14 py-14 text-center">
                <Sparkles
                  className="mx-auto h-7 w-7 text-[#0D7A5F]"
                  aria-hidden="true"
                />
                <h2 className="font-display text-2xl font-extrabold">
                  No studies published yet
                </h2>
                <p className="mx-auto max-w-md text-sm text-[#0C261C]/70">
                  Design your first sampling protocol &amp; questionnaire in the
                  Studio, lock escrow, and publish LIVE so Vietnam scouts can
                  discover and begin field capture.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab("studio")}
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#0C261C] px-6 text-xs font-bold text-[#D4F257] cursor-pointer"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Open Protocol &amp; Questionnaire Studio
                </button>
              </div>
            ) : (
              <>
                <div className="divide-y divide-[#0C261C]/14 border-y border-[#0C261C]/14">
                  {projects.map((project) => {
                    const reg = getRegionById(project.regionId);
                    const pct = Math.min(
                      100,
                      Math.round(
                        (project.verifiedSamples /
                          Math.max(project.targetSamples, 1)) *
                          100
                      )
                    );
                    const isLive = project.status === "ACTIVE";
                    return (
                      <article
                        key={project.id}
                        className="flex flex-col justify-between gap-5 py-6 lg:flex-row lg:items-center"
                      >
                        <div className="min-w-0 flex-1 space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2.5 font-mono text-xs">
                            <span className="font-bold text-[#0D7A5F]">
                              {project.code}
                            </span>
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                                isLive
                                  ? "bg-emerald-100 text-emerald-900"
                                  : project.status === "DRAFT"
                                    ? "bg-slate-200 text-slate-800"
                                    : "bg-amber-100 text-amber-900"
                              }`}
                            >
                              {isLive ? "● LIVE ON SCOUT BOARD" : project.status}
                            </span>
                            <span className="text-[#0C261C]/60">
                              {reg.name} ·{" "}
                              {project.protocol.samplingDesign?.method ??
                                "QUOTA"}{" "}
                              · {(project.protocol.modularQuestions ?? []).length}{" "}
                              vars
                            </span>
                          </div>
                          <h3 className="font-display text-xl font-extrabold">
                            {project.title}
                          </h3>
                          <p className="max-w-2xl text-xs leading-relaxed text-[#0C261C]/70">
                            {project.summary}
                          </p>
                          <div className="flex items-center gap-4 pt-1 font-mono text-xs text-[#0C261C]/75">
                            <span>
                              {project.verifiedSamples}/{project.targetSamples}{" "}
                              verified ({pct}%)
                            </span>
                            <span>
                              {project.unitPayoutLocal.toLocaleString("en-US")}{" "}
                              {project.localCurrency} / packet
                            </span>
                            <span>
                              Escrow $
                              {project.escrowBudgetUsd.toLocaleString("en-US")}
                            </span>
                          </div>
                        </div>

                        <div className="flex shrink-0 flex-wrap items-center gap-2.5">
                          <button
                            type="button"
                            onClick={() =>
                              toggleProjectStatus(
                                project.id,
                                isLive ? "PAUSED" : "ACTIVE"
                              )
                            }
                            className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-full px-4 text-xs font-bold cursor-pointer ${
                              isLive
                                ? "border border-[#0C261C]/20 bg-white text-[#0C261C]"
                                : "bg-[#0D7A5F] text-white"
                            }`}
                          >
                            {isLive ? (
                              <>
                                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                                Pause
                              </>
                            ) : (
                              <>
                                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                                Publish Live
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedDatasetProjectId(project.id);
                              setActiveTab("dataset");
                            }}
                            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-[#0C261C]/18 px-4 text-xs font-semibold hover:border-[#0C261C] cursor-pointer"
                          >
                            View Dataset
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>

                <div className="pt-2">
                  <h3 className="font-display mb-4 text-lg font-extrabold">
                    Throughput by Study
                  </h3>
                  <WorkspaceAnalyticsChart projects={projects} />
                </div>
              </>
            )}
          </div>
        ) : null}

        {/* ============================================================
            TAB 3: DATASET, CODEBOOK & RESEARCH EXPORTS
            ============================================================ */}
        {activeTab === "dataset" ? (
          <div className="space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#0C261C]/12 pb-5">
              <div className="flex flex-wrap items-center gap-3">
                <select
                  value={selectedDatasetProjectId}
                  onChange={(e) => setSelectedDatasetProjectId(e.target.value)}
                  className="h-10 rounded-full border border-[#0C261C]/20 bg-white px-4 text-xs font-semibold"
                >
                  <option value="ALL">All Studies ({samples.length} packets)</option>
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.code} · {p.title.slice(0, 36)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <TextStateButton
                  idleLabel="Excel & CSV"
                  activeLabel="CSV Ready"
                  idleIcon={
                    <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />
                  }
                  onAction={() => {
                    downloadSamplesCsv(filteredDatasetSamples, projects, escrow);
                    showToast({
                      title: `Downloaded wide CSV (${filteredDatasetSamples.length} rows)`,
                      tone: "emerald",
                    });
                  }}
                  className="border border-[#0C261C]/18 bg-white text-[#0C261C]"
                />
                <TextStateButton
                  idleLabel="Data Guide (.MD)"
                  activeLabel="Saved"
                  idleIcon={
                    <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                  }
                  onAction={() => {
                    const targetProjects =
                      selectedDatasetProjectId === "ALL"
                        ? projects
                        : projects.filter(
                            (p) => p.id === selectedDatasetProjectId
                          );
                    downloadCodebookMarkdown(targetProjects);
                    showToast({
                      title: "Methodology Codebook downloaded",
                      tone: "emerald",
                    });
                  }}
                  className="border border-[#0C261C]/18 bg-white text-[#0C261C]"
                />
                <TextStateButton
                  idleLabel="Photo & Audio ZIP"
                  activeLabel="ZIP Ready"
                  idleIcon={
                    <FileArchive className="h-3.5 w-3.5" aria-hidden="true" />
                  }
                  onAction={() => {
                    const targetProjects =
                      selectedDatasetProjectId === "ALL"
                        ? projects
                        : projects.filter(
                            (p) => p.id === selectedDatasetProjectId
                          );
                    downloadEvidenceBundleZip(
                      filteredDatasetSamples,
                      targetProjects,
                      escrow
                    );
                    showToast({
                      title: "Evidence Pack (.ZIP) ready",
                      tone: "emerald",
                    });
                  }}
                  className="bg-[#0C261C] text-[#D4F257]"
                />
                <TextStateButton
                  idleLabel="JSON"
                  activeLabel="Saved"
                  idleIcon={
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  }
                  onAction={handleExportJson}
                  className="border border-[#0C261C]/15 bg-[#EFECE3] text-[#0C261C]"
                />
              </div>
            </div>

            {filteredDatasetSamples.length === 0 ? (
              <div className="py-12 text-center">
                <CheckCircle2
                  className="mx-auto h-7 w-7 text-[#0C261C]/35"
                  aria-hidden="true"
                />
                <p className="font-display mt-3 text-xl font-bold">
                  No field observations submitted yet
                </p>
                <p className="mt-1 text-sm text-[#0C261C]/65">
                  Once a LIVE study receives submissions from the Field Scout
                  terminal, every variable row and rubric score appears here.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[780px] border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#0C261C]/20 text-xs font-medium text-[#0C261C]/60">
                      <th className="py-3 pr-4">Packet</th>
                      <th className="py-3 pr-4">Respondent / Stratum</th>
                      <th className="py-3 pr-4">Stage</th>
                      <th className="py-3 pr-4">Rubric</th>
                      <th className="py-3 pr-4">Geofence</th>
                      <th className="py-3 pr-4">Risk</th>
                      <th className="py-3">SHA-256</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#0C261C]/10">
                    {filteredDatasetSamples.map((s) => (
                      <tr
                        key={s.id}
                        onClick={() => setExpandedSampleId(s.id)}
                        className="cursor-pointer transition-colors hover:bg-[#E7F2EC]/60"
                      >
                        <td className="py-3.5 pr-4 font-mono font-bold text-[#0D7A5F]">
                          {s.id}
                        </td>
                        <td className="py-3.5 pr-4">
                          <div className="font-semibold">
                            {s.riskTriage.respondentCode ?? "N/A"}
                          </div>
                          <div className="text-[11px] text-[#0C261C]/60">
                            {s.riskTriage.respondentStratum ?? s.audio.language}
                          </div>
                        </td>
                        <td className="py-3.5 pr-4 font-mono font-semibold">
                          {s.stage}
                        </td>
                        <td className="py-3.5 pr-4 font-mono">
                          {s.riskTriage.verifierRubric
                            ? `${s.riskTriage.verifierRubric.totalPercent}%`
                            : "N/A"}
                        </td>
                        <td className="py-3.5 pr-4 font-mono">
                          {s.gps.geofenceStatus} (±{s.gps.accuracyMeters}m)
                        </td>
                        <td className="py-3.5 pr-4 font-mono">
                          {s.riskTriage.riskLevel} ({s.riskTriage.riskScore})
                        </td>
                        <td className="py-3.5 font-mono text-[11px] text-[#0C261C]/65">
                          {s.sha256Hash.slice(0, 14)}…
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Variable Codebook Preview */}
            {projects.length > 0 ? (
              <section className="space-y-4 border-t border-[#0C261C]/14 pt-8">
                <h2 className="font-display text-xl font-extrabold">
                  Variable Codebook Dictionary
                </h2>
                <div className="divide-y divide-[#0C261C]/10 border-y border-[#0C261C]/12">
                  {(selectedDatasetProjectId === "ALL"
                    ? projects
                    : projects.filter((p) => p.id === selectedDatasetProjectId)
                  ).flatMap((p) =>
                    (p.protocol.modularQuestions ?? []).map((q) => (
                      <div
                        key={`${p.id}-${q.id}`}
                        className="grid gap-2 py-3 text-xs sm:grid-cols-12 sm:items-baseline"
                      >
                        <span className="font-mono font-bold text-[#0D7A5F] sm:col-span-3">
                          {p.code} · {q.varName || q.id}
                        </span>
                        <span className="font-mono text-[#0C261C]/55 sm:col-span-2">
                          {q.inputType}
                        </span>
                        <span className="text-[#0C261C] sm:col-span-5">
                          {q.prompt}
                        </span>
                        <span className="font-mono text-[11px] text-[#0C261C]/65 sm:col-span-2 sm:text-right">
                          {q.isHoneypotControl
                            ? "HONEYPOT"
                            : q.evidenceRequired.join("+") || "text"}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </section>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}
