"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Bot,
  CheckCircle2,
  Clock,
  Download,
  FileKey2,
  LogOut,
  MapPin,
  Plus,
  RotateCcw,
  Search,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  Wallet,
} from "lucide-react";
import {
  FIELD_REGIONS,
  ROLE_DESCRIPTORS,
  ROLE_LIST,
  getRegionById,
} from "@/lib/clarifield-seed";
import type {
  ClarifieldRole,
  FpicMethod,
  RegionId,
  RiskLevel,
  UseCaseCategory,
} from "@/lib/clarifield-types";
import { useClarifield } from "@/lib/clarifield-context";
import { useWorkspaceLenis } from "@/lib/use-workspace-lenis";
import { Badge } from "@/components/ui/badge";
import {
  CustomDropdown,
  KineticActionButton,
  NumberPopIn,
  TextStateButton,
  type DropdownOption,
} from "@/components/ui/interactive-primitives";

const WorkspaceAnalyticsChart = dynamic(
  () => import("@/components/workspace/WorkspaceAnalyticsChart"),
  {
    ssr: false,
    loading: () => (
      <div className="h-[250px] animate-pulse rounded-2xl bg-[#F3EDE1]" />
    ),
  }
);

interface WorkspaceRolePreviewProps {
  activeRole: ClarifieldRole;
}

export function WorkspaceRolePreview({
  activeRole,
}: WorkspaceRolePreviewProps) {
  useWorkspaceLenis(true);

  const {
    projects,
    samples,
    escrow,
    currentUser,
    openAuthModal,
    signOut,
    openAgentDrawer,
    setSearchOpen,
    setExpandedSampleId,
    createCampaign,
    submitFieldPacket,
    certifyPacket,
    quarantinePacket,
    resetDemoData,
    showToast,
  } = useClarifield();

  const descriptor = ROLE_DESCRIPTORS[activeRole];

  // Organization Campaign Builder state
  const [showBuilder, setShowBuilder] = useState(false);
  const [campTitle, setCampTitle] = useState("");
  const [campRegion, setCampRegion] = useState<RegionId>("mekong-vietnam");
  const [campCategory, setCampCategory] =
    useState<UseCaseCategory>("Climate/ESG MRV");
  const [campTargets, setCampTargets] = useState(250);
  const [campUnitUsd, setCampUnitUsd] = useState(22);

  // Collector Field Sealer state
  const [selectedProjectId, setSelectedProjectId] = useState<string>(
    projects[0]?.id ?? "proj-cusco-agro-01"
  );
  const [answerText, setAnswerText] = useState(
    "14.9 ppt high-tide salinity; mangrove saplings 92% intact"
  );
  const [dialectTerm, setDialectTerm] = useState("Nuoc man dau mua kho");
  const [audioTranscript, setAudioTranscript] = useState(
    "Do man tai cong Rach Go la muoi bon phay chin phan ngan, rung mam non on dinh."
  );
  const [photoLabel, setPhotoLabel] = useState(
    "Refractometer Scale + Plot Quadrat Marker"
  );
  const [fpicMethod, setFpicMethod] = useState<FpicMethod>("VOICE_SIGNATURE");
  const [simulateSpoof, setSimulateSpoof] = useState(false);
  const [sealingPacket, setSealingPacket] = useState(false);

  // Verifier Triage Filter & Sort state
  const [riskFilter, setRiskFilter] = useState<"ALL" | RiskLevel>("ALL");
  const [sortMode, setSortMode] = useState<"risk-desc" | "newest">("risk-desc");

  const totals = useMemo(() => {
    const budget = projects.reduce((sum, p) => sum + p.escrowBudgetUsd, 0);
    const released = projects.reduce((sum, p) => sum + p.escrowReleasedUsd, 0);
    const verified = samples.filter((s) => s.stage === "CERTIFIED").length;
    const pending = samples.filter((s) => s.stage === "VERIFIER_REVIEW").length;
    const flagged = samples.filter((s) => s.stage === "QUARANTINED").length;
    return { budget, released, verified, pending, flagged };
  }, [projects, samples]);

  const filteredSamples = useMemo(() => {
    const base =
      riskFilter === "ALL"
        ? samples
        : samples.filter((s) => s.riskTriage.riskLevel === riskFilter);
    return [...base].sort((a, b) => {
      if (sortMode === "risk-desc") {
        return b.riskTriage.riskScore - a.riskTriage.riskScore;
      }
      return b.submittedAt.localeCompare(a.submittedAt);
    });
  }, [riskFilter, samples, sortMode]);

  const sortOptions: DropdownOption[] = [
    {
      id: "risk-desc",
      label: "Sort: Highest Risk First",
      meta: "Surface spoof & honeypot traps",
      onSelect: () => setSortMode("risk-desc"),
    },
    {
      id: "newest",
      label: "Sort: Newest Packets",
      meta: "Most recently sealed SHA-256",
      onSelect: () => setSortMode("newest"),
    },
  ];

  const handleCreateCampaign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!campTitle.trim()) return;
    createCampaign({
      title: campTitle,
      regionId: campRegion,
      category: campCategory,
      targetSamples: Number(campTargets) || 200,
      unitPayoutUsd: Number(campUnitUsd) || 20,
      minAudioSeconds: 25,
      gpsGeofenceRadiusMeters: 45,
      fpicMethod: "VOICE_SIGNATURE",
      honeypotRatePercent: 10,
      summary: `Cryptographically sealed ${campCategory} field protocol locked in ${getRegionById(campRegion).localCurrency} escrow.`,
    });
    setCampTitle("");
    setShowBuilder(false);
  };

  const handleSealEvidence = async () => {
    setSealingPacket(true);
    const created = await submitFieldPacket({
      projectId: selectedProjectId,
      questionPrompt: "Field measurement & local ecological verification",
      answerText,
      dialectTerm,
      audioTranscript,
      englishGloss:
        "Live spoken observation captured inside parcel with verified respondent consent.",
      audioDurationSeconds: 32,
      photoLabel,
      fpicMethod,
      simulateSpoof,
    });
    setSealingPacket(false);
    setExpandedSampleId(created.id);
  };

  const handleExportDataset = () => {
    const certified = samples.filter((s) => s.stage === "CERTIFIED");
    const blob = new Blob([JSON.stringify(certified, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "clarifield-certified-evidence.json";
    a.click();
    URL.revokeObjectURL(url);
    showToast({
      title: `Exported ${certified.length} certified packets`,
      description: "SHA-256 JSON ledger downloaded.",
      tone: "citron",
    });
  };

  return (
    <div className="paper-grain min-h-screen bg-[#FAF9F6] text-[#0C261C]">
      {/* Sticky Workspace Header */}
      <header className="sticky top-0 z-40 border-b border-[#0C261C]/12 bg-[#FAF9F6]/94 pt-[env(safe-area-inset-top)] backdrop-blur-md">
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-8">
          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#0C261C]/15 bg-white px-3.5 text-xs font-semibold text-[#0C261C] hover:border-[#0C261C]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Story</span>
            </Link>

            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0C261C] text-[#D4F257]">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              </div>
              <span className="font-display text-sm font-extrabold tracking-tight sm:text-base">
                Clarifield
              </span>
            </div>
          </div>

          {/* Role Switcher with shared layoutId pill */}
          <nav
            aria-label="Workspace Role Switcher"
            className="flex items-center rounded-full border border-[#0C261C]/12 bg-[#F3EDE1] p-1"
          >
            {ROLE_LIST.map((item) => {
              const isCurrent = item.role === activeRole;
              return (
                <Link
                  key={item.role}
                  href={item.href}
                  aria-current={isCurrent ? "page" : undefined}
                  className={`relative rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                    isCurrent
                      ? "text-[#D4F257]"
                      : "text-[#0C261C]/70 hover:text-[#0C261C]"
                  }`}
                >
                  {isCurrent ? (
                    <motion.span
                      layoutId="workspace-role-active-pill"
                      transition={{
                        type: "spring",
                        stiffness: 380,
                        damping: 32,
                      }}
                      className="absolute inset-0 rounded-full bg-[#0C261C] shadow-xs"
                    />
                  ) : null}
                  <span className="relative z-10">{item.shortTitle}</span>
                </Link>
              );
            })}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search workspace"
              className="hidden min-h-[40px] items-center gap-1.5 rounded-full bg-[#0C261C]/7 px-3 text-xs font-semibold hover:bg-[#0C261C]/12 md:inline-flex cursor-pointer"
            >
              <Search className="h-3.5 w-3.5" aria-hidden="true" />
              <kbd className="font-mono text-[10px]">⌘K</kbd>
            </button>

            <button
              type="button"
              onClick={() =>
                openAgentDrawer({
                  role: activeRole,
                  packetId: samples[0]?.id ?? "EVD-PE-8841",
                })
              }
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#D4F257] px-3.5 text-xs font-extrabold text-[#0C261C] shadow-[2px_3px_0px_#0C261C] transition-transform hover:-translate-y-0.5 cursor-pointer"
            >
              <Bot className="h-3.5 w-3.5" aria-hidden="true" />
              <span>AI Co-Auditor</span>
            </button>

            {currentUser ? (
              <div className="inline-flex items-center gap-1.5 rounded-full border border-[#0C261C]/15 bg-white pl-1.5 pr-2 py-1">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0C261C] font-mono text-[10px] font-bold text-[#D4F257]">
                  {currentUser.avatarInitials}
                </span>
                <span className="hidden max-w-[90px] truncate text-xs font-bold lg:inline">
                  {currentUser.name.split(" ")[0]}
                </span>
                <button
                  type="button"
                  aria-label="Sign out"
                  onClick={signOut}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 hover:text-rose-600 cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => openAuthModal(activeRole)}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#0C261C]/20 bg-white px-3.5 text-xs font-bold text-[#0C261C] hover:border-[#0C261C] cursor-pointer"
              >
                <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Sign In</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1320px] space-y-8 px-4 py-8 sm:px-8 sm:py-10">
        {/* Role Header */}
        <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <Badge variant="emerald" className="font-mono text-[10px]">
              {descriptor.badgeLabel}
            </Badge>
            <h1 className="font-display mt-2.5 text-3xl font-extrabold tracking-tight sm:text-4xl">
              {descriptor.title}{" "}
              <span className="font-editorial font-normal italic text-emerald-800">
                Workspace
              </span>
            </h1>
            <p className="mt-1 text-sm text-slate-600">{descriptor.tagline}</p>
          </div>
          <button
            type="button"
            onClick={resetDemoData}
            className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-full border border-[#0C261C]/15 bg-white px-4 text-xs font-semibold text-slate-700 hover:border-[#0C261C] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset Seed Data</span>
          </button>
        </section>

        {/* 4 Visually Distinct KPI Cards (Inspired by Le Duc Hai Academics Cards) */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex flex-col justify-between rounded-3xl bg-[#0C261C] p-6 text-[#FAF7F0] shadow-md">
            <span className="w-fit rounded-full bg-[#D4F257] px-3 py-0.5 font-mono text-[10px] font-bold text-[#0C261C]">
              ESCROW VAULT
            </span>
            <div className="mt-4 text-4xl font-extrabold text-[#D4F257]">
              <NumberPopIn value={totals.budget} prefix="$" />
            </div>
            <p className="mt-2 font-mono text-[11px] text-[#FAF7F0]/75">
              ${totals.released.toLocaleString("en-US")} released to field
            </p>
          </div>

          <div className="flex flex-col justify-between rounded-3xl border-2 border-emerald-600 bg-white p-6 shadow-xs">
            <span className="w-fit rounded-full bg-emerald-600 px-3 py-0.5 font-mono text-[10px] font-bold text-white">
              CERTIFIED PACKETS
            </span>
            <div className="mt-4 text-4xl font-extrabold text-[#0C261C]">
              <NumberPopIn value={totals.verified} />
            </div>
            <p className="mt-2 text-xs font-semibold text-emerald-800">
              SHA-256 &amp; FPIC verified
            </p>
          </div>

          <div className="flex flex-col justify-between rounded-3xl border border-[#0C261C]/20 bg-[#D4F257] p-6 text-[#0C261C] shadow-xs">
            <span className="w-fit rounded-full bg-[#0C261C] px-3 py-0.5 font-mono text-[10px] font-bold text-[#D4F257]">
              ACTIVE QUEUE
            </span>
            <div className="mt-4 text-4xl font-extrabold">
              <NumberPopIn value={totals.pending} />
            </div>
            <p className="mt-2 text-xs font-bold text-[#0C261C]/80">
              Awaiting verifier co-sign
            </p>
          </div>

          <div className="flex flex-col justify-between rounded-3xl border-2 border-rose-300 bg-[#FFF8F0] p-6 text-[#23150E] shadow-xs">
            <span className="w-fit rounded-full bg-rose-600 px-3 py-0.5 font-mono text-[10px] font-bold text-white">
              QUARANTINED
            </span>
            <div className="mt-4 text-4xl font-extrabold">
              <NumberPopIn value={totals.flagged} />
            </div>
            <p className="mt-2 text-xs font-bold text-rose-700">
              Auto-frozen by honeypot/velocity
            </p>
          </div>
        </section>

        {/* ============================================================
            ROLE 1: ORGANIZATION — Campaign Builder, Analytics & Dataset Export
            ============================================================ */}
        {activeRole === "organization" ? (
          <div className="space-y-8">
            <section className="rounded-3xl border border-[#0C261C]/12 bg-white p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl font-extrabold">
                    Corridor Throughput &amp; Risk Distribution
                  </h2>
                  <p className="text-xs text-slate-500">
                    Live sample status across all global field protocols
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <TextStateButton
                    idleLabel="Export Certified JSON"
                    activeLabel="Downloaded!"
                    idleIcon={<Download className="h-3.5 w-3.5" aria-hidden="true" />}
                    onAction={handleExportDataset}
                    className="border border-[#0C261C]/15 bg-[#FAF7F0] text-[#0C261C]"
                  />
                  <KineticActionButton
                    onClick={() => setShowBuilder((v) => !v)}
                    icon={<Plus className="h-4 w-4" aria-hidden="true" />}
                    className="min-h-[44px] bg-[#0C261C] px-5 text-xs text-[#D4F257]"
                  >
                    {showBuilder ? "Close Builder" : "Launch Campaign"}
                  </KineticActionButton>
                </div>
              </div>

              {showBuilder ? (
                <form
                  onSubmit={handleCreateCampaign}
                  className="mt-5 grid gap-3 rounded-2xl border border-[#0C261C]/15 bg-[#F3EDE1] p-5 sm:grid-cols-2 lg:grid-cols-4"
                >
                  <label className="block space-y-1 sm:col-span-2">
                    <span className="font-mono text-[10px] font-bold uppercase text-[#0C261C]/70">
                      Campaign Title
                    </span>
                    <input
                      required
                      value={campTitle}
                      onChange={(e) => setCampTitle(e.target.value)}
                      placeholder="e.g. Coastal Mangrove Carbon Audit 2026"
                      className="h-11 w-full rounded-xl border border-[#0C261C]/18 bg-white px-3 text-sm outline-none focus:border-emerald-600"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="font-mono text-[10px] font-bold uppercase text-[#0C261C]/70">
                      Corridor
                    </span>
                    <select
                      value={campRegion}
                      onChange={(e) =>
                        setCampRegion(e.target.value as RegionId)
                      }
                      className="h-11 w-full rounded-xl border border-[#0C261C]/18 bg-white px-3 text-sm"
                    >
                      {FIELD_REGIONS.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.name} ({r.localCurrency})
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="block space-y-1">
                    <span className="font-mono text-[10px] font-bold uppercase text-[#0C261C]/70">
                      Domain
                    </span>
                    <select
                      value={campCategory}
                      onChange={(e) =>
                        setCampCategory(e.target.value as UseCaseCategory)
                      }
                      className="h-11 w-full rounded-xl border border-[#0C261C]/18 bg-white px-3 text-sm"
                    >
                      <option value="Climate/ESG MRV">Climate/ESG MRV</option>
                      <option value="Academic/NGO M&E">Academic/NGO M&E</option>
                      <option value="Low-Resource AI Datasets">
                        Low-Resource AI Datasets
                      </option>
                      <option value="Emerging-Market Intelligence">
                        Emerging-Market Intelligence
                      </option>
                    </select>
                  </label>
                  <label className="block space-y-1">
                    <span className="font-mono text-[10px] font-bold uppercase text-[#0C261C]/70">
                      Target Samples
                    </span>
                    <input
                      type="number"
                      min={10}
                      max={5000}
                      value={campTargets}
                      onChange={(e) => setCampTargets(Number(e.target.value))}
                      className="h-11 w-full rounded-xl border border-[#0C261C]/18 bg-white px-3 font-mono text-sm"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="font-mono text-[10px] font-bold uppercase text-[#0C261C]/70">
                      Unit Payout (USD)
                    </span>
                    <input
                      type="number"
                      min={5}
                      max={200}
                      value={campUnitUsd}
                      onChange={(e) => setCampUnitUsd(Number(e.target.value))}
                      className="h-11 w-full rounded-xl border border-[#0C261C]/18 bg-white px-3 font-mono text-sm"
                    />
                  </label>
                  <div className="flex items-end sm:col-span-2">
                    <button
                      type="submit"
                      className="h-11 w-full rounded-full bg-emerald-600 text-xs font-extrabold text-white hover:bg-emerald-700 cursor-pointer"
                    >
                      Lock Escrow Vault &amp; Publish Protocol
                    </button>
                  </div>
                </form>
              ) : null}

              <div className="mt-6">
                <WorkspaceAnalyticsChart projects={projects} />
              </div>
            </section>

            {/* Campaigns Grid */}
            <section className="grid gap-4 md:grid-cols-2">
              {projects.map((project) => {
                const region = getRegionById(project.regionId);
                const progress = Math.min(
                  100,
                  Math.round(
                    (project.verifiedSamples / Math.max(project.targetSamples, 1)) *
                      100
                  )
                );
                return (
                  <article
                    key={project.id}
                    className="flex flex-col justify-between rounded-3xl border border-[#0C261C]/12 bg-white p-6 transition-all hover:-translate-y-0.5 hover:border-[#0C261C]"
                  >
                    <div>
                      <div className="flex items-center justify-between font-mono text-xs">
                        <span className="font-bold text-emerald-700">
                          {project.code}
                        </span>
                        <span className="text-slate-500">
                          {region.name}, {region.country}
                        </span>
                      </div>
                      <h3 className="font-display mt-2 text-lg font-extrabold">
                        {project.title}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                        {project.summary}
                      </p>
                    </div>
                    <div className="mt-4 space-y-2 border-t border-slate-100 pt-3">
                      <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-emerald-500"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                      <div className="flex items-center justify-between font-mono text-xs tabular-nums">
                        <span>
                          {project.verifiedSamples}/{project.targetSamples} Verified ({progress}%)
                        </span>
                        <span className="font-bold text-[#0C261C]">
                          ${project.escrowBudgetUsd.toLocaleString("en-US")}
                        </span>
                      </div>
                    </div>
                  </article>
                );
              })}
            </section>
          </div>
        ) : null}

        {/* ============================================================
            ROLE 2: FIELD COLLECTOR — 6-Artifact SHA-256 Capture Studio
            ============================================================ */}
        {activeRole === "collector" ? (
          <div className="grid gap-6 lg:grid-cols-12">
            <section className="rounded-3xl border-2 border-[#0C261C]/15 bg-[#0D241B] p-6 text-[#FAF7F0] shadow-xl lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/12 pb-4">
                <div>
                  <span className="font-mono text-[10px] font-bold uppercase text-[#D4F257]">
                    Live Field Capture Studio
                  </span>
                  <h2 className="font-display mt-1 text-2xl font-extrabold">
                    Seal a 6-Part Evidence Packet
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setSimulateSpoof((s) => !s)}
                  className={`min-h-[38px] rounded-full px-3.5 font-mono text-[10px] font-bold transition-colors cursor-pointer ${
                    simulateSpoof
                      ? "bg-rose-500 text-white"
                      : "border border-white/20 bg-white/10 text-[#FAF7F0]"
                  }`}
                >
                  {simulateSpoof
                    ? "SPOOF TEST: ON"
                    : "Simulate Spoof (Test QA)"}
                </button>
              </div>

              <div className="mt-5 space-y-4">
                <label className="block space-y-1">
                  <span className="font-mono text-[10px] uppercase text-[#D4F257]">
                    Assigned Campaign Protocol
                  </span>
                  <select
                    value={selectedProjectId}
                    onChange={(e) => setSelectedProjectId(e.target.value)}
                    className="h-11 w-full rounded-xl border border-white/15 bg-[#143326] px-3 text-sm text-white outline-none"
                  >
                    {projects.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.code} — {p.title.slice(0, 52)} ({p.unitPayoutLocal.toLocaleString("en-US")} {p.localCurrency})
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block space-y-1">
                  <span className="font-mono text-[10px] uppercase text-white/75">
                    1 · Structured Field Answer
                  </span>
                  <input
                    value={answerText}
                    onChange={(e) => setAnswerText(e.target.value)}
                    className="h-11 w-full rounded-xl border border-white/15 bg-[#143326] px-3 text-sm text-white outline-none"
                  />
                </label>

                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="block space-y-1">
                    <span className="font-mono text-[10px] uppercase text-white/75">
                      2 · Native Dialect Term
                    </span>
                    <input
                      value={dialectTerm}
                      onChange={(e) => setDialectTerm(e.target.value)}
                      className="h-11 w-full rounded-xl border border-white/15 bg-[#143326] px-3 text-sm text-white outline-none"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="font-mono text-[10px] uppercase text-white/75">
                      5 · FPIC Consent Method
                    </span>
                    <select
                      value={fpicMethod}
                      onChange={(e) =>
                        setFpicMethod(e.target.value as FpicMethod)
                      }
                      className="h-11 w-full rounded-xl border border-white/15 bg-[#143326] px-3 text-sm text-white outline-none"
                    >
                      <option value="VOICE_SIGNATURE">VOICE_SIGNATURE</option>
                      <option value="DIGITAL_MARK">DIGITAL_MARK</option>
                    </select>
                  </label>
                </div>

                <label className="block space-y-1">
                  <span className="font-mono text-[10px] uppercase text-white/75">
                    2b · Spoken Audio Transcript
                  </span>
                  <textarea
                    rows={2}
                    value={audioTranscript}
                    onChange={(e) => setAudioTranscript(e.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-[#143326] p-3 text-sm text-white outline-none"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="font-mono text-[10px] uppercase text-white/75">
                    3 · EXIF Photo Subject Tag
                  </span>
                  <input
                    value={photoLabel}
                    onChange={(e) => setPhotoLabel(e.target.value)}
                    className="h-11 w-full rounded-xl border border-white/15 bg-[#143326] px-3 text-sm text-white outline-none"
                  />
                </label>

                <KineticActionButton
                  disabled={sealingPacket}
                  onClick={() => void handleSealEvidence()}
                  activeLabel="Sealed & Dispatched!"
                  icon={<FileKey2 className="h-4 w-4" aria-hidden="true" />}
                  className={`w-full ${
                    simulateSpoof
                      ? "bg-rose-500 text-white"
                      : "bg-[#D4F257] text-[#0C261C]"
                  }`}
                >
                  {sealingPacket
                    ? "Computing SHA-256 Digest..."
                    : simulateSpoof
                      ? "Submit Spoof Packet (Watch Auto-Quarantine)"
                      : "Seal SHA-256 Packet & Queue Escrow"}
                </KineticActionButton>
              </div>
            </section>

            {/* Local-Currency Payout Wallet */}
            <section className="space-y-4 lg:col-span-5">
              <h2 className="font-display text-xl font-extrabold">
                Multi-Currency Payout Ledger
              </h2>
              <div className="space-y-2.5">
                {escrow.slice(0, 6).map((tx) => {
                  const region = getRegionById(tx.regionId);
                  return (
                    <button
                      key={tx.id}
                      type="button"
                      onClick={() => setExpandedSampleId(tx.sampleId)}
                      className="flex w-full items-center justify-between gap-3 rounded-2xl border border-[#0C261C]/12 bg-white p-4 text-left transition-all hover:border-[#0C261C] cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 font-mono text-xs font-bold">
                          <span>{tx.sampleId}</span>
                          <span className="text-[10px] text-slate-500">
                            {region.name}
                          </span>
                        </div>
                        <div className="mt-1 inline-flex items-center gap-1 font-mono text-xs font-extrabold text-emerald-700">
                          <Wallet className="h-3.5 w-3.5" aria-hidden="true" />
                          {tx.netCollectorPayoutLocal.toLocaleString("en-US")}{" "}
                          {tx.localCurrency}
                        </div>
                      </div>
                      <Badge
                        variant={
                          tx.status === "RELEASED"
                            ? "emerald"
                            : tx.status === "HELD_RISK_REVIEW"
                              ? "rose"
                              : "amber"
                        }
                        className="font-mono text-[10px]"
                      >
                        {tx.status}
                      </Badge>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>
        ) : null}

        {/* ============================================================
            ROLE 3: DATA VERIFIER — Risk-Adaptive Forensic Triage Queue
            ============================================================ */}
        {activeRole === "verifier" ? (
          <section className="space-y-5">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div className="flex flex-wrap gap-2">
                {(["ALL", "Low", "Medium", "High"] as const).map((tier) => {
                  const active = riskFilter === tier;
                  return (
                    <button
                      key={tier}
                      type="button"
                      onClick={() => setRiskFilter(tier)}
                      className={`min-h-[42px] rounded-full px-4 text-xs font-bold transition-all cursor-pointer ${
                        active
                          ? "bg-[#0C261C] text-[#D4F257]"
                          : "border border-[#0C261C]/15 bg-white text-[#0C261C] hover:border-[#0C261C]"
                      }`}
                    >
                      {tier === "ALL" ? `All (${samples.length})` : `${tier} Risk`}
                    </button>
                  );
                })}
              </div>

              <CustomDropdown
                triggerLabel={
                  sortMode === "risk-desc"
                    ? "Sort: Highest Risk First"
                    : "Sort: Newest Packets"
                }
                options={sortOptions}
                selectedId={sortMode}
                triggerClassName="border border-[#0C261C]/18 bg-white text-[#0C261C]"
              />
            </div>

            <div className="space-y-3">
              {filteredSamples.map((sample) => {
                const region = getRegionById(sample.regionId);
                const riskVariant =
                  sample.riskTriage.riskLevel === "Low"
                    ? "emerald"
                    : sample.riskTriage.riskLevel === "Medium"
                      ? "amber"
                      : "rose";

                return (
                  <motion.article
                    key={sample.id}
                    layoutId={`packet-card-${sample.id}`}
                    className="flex flex-col justify-between gap-4 rounded-3xl border border-[#0C261C]/12 bg-white p-5 transition-colors hover:border-[#0C261C]/40 lg:flex-row lg:items-center"
                  >
                    <button
                      type="button"
                      onClick={() => setExpandedSampleId(sample.id)}
                      className="flex-1 space-y-1.5 text-left cursor-pointer"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-extrabold text-[#0C261C]">
                          {sample.id}
                        </span>
                        <Badge variant={riskVariant} className="font-mono text-[10px]">
                          {sample.riskTriage.riskLevel === "High" ? (
                            <ShieldAlert className="h-3 w-3" aria-hidden="true" />
                          ) : sample.riskTriage.riskLevel === "Medium" ? (
                            <Clock className="h-3 w-3" aria-hidden="true" />
                          ) : (
                            <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                          )}
                          {sample.riskTriage.riskLevel} ({sample.riskTriage.riskScore}/100)
                        </Badge>
                        <span className="inline-flex items-center gap-1 font-mono text-[11px] text-slate-500">
                          <MapPin className="h-3 w-3 text-emerald-600" aria-hidden="true" />
                          {region.name}, {region.country} · {sample.audio.language}
                        </span>
                      </div>
                      <p className="text-xs leading-relaxed text-slate-600 sm:text-sm">
                        {sample.riskTriage.aiPreAuditSummary}
                      </p>
                      <div className="font-mono text-[10px] text-slate-500">
                        SHA-256: {sample.sha256Hash.slice(0, 16)}... · Stage:{" "}
                        <strong className="text-[#0C261C]">{sample.stage}</strong>
                      </div>
                    </button>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          openAgentDrawer({
                            role: "verifier",
                            packetId: sample.id,
                            prompt: `Run full SHA-256 verification, anti-collusion risk audit, and escrow payout calculation for ${sample.id}`,
                          })
                        }
                        className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-[#0C261C]/15 bg-[#F3EDE1] px-3.5 text-xs font-bold text-[#0C261C] hover:border-[#0C261C] cursor-pointer"
                      >
                        <Bot className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                        <span>AI Audit</span>
                      </button>

                      {sample.stage !== "CERTIFIED" ? (
                        <KineticActionButton
                          onClick={() => certifyPacket(sample.id)}
                          activeLabel="Settled!"
                          icon={<CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />}
                          className="min-h-[42px] bg-emerald-600 px-4 py-2 text-xs text-white hover:bg-emerald-700"
                        >
                          Certify &amp; Pay
                        </KineticActionButton>
                      ) : (
                        <span className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-[#D4F257] px-4 text-xs font-extrabold text-[#0C261C]">
                          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                          Settled
                        </span>
                      )}

                      {sample.stage !== "QUARANTINED" ? (
                        <button
                          type="button"
                          onClick={() => quarantinePacket(sample.id)}
                          className="min-h-[42px] rounded-full border border-rose-200 bg-rose-50 px-3.5 text-xs font-bold text-rose-700 hover:bg-rose-100 cursor-pointer"
                        >
                          Hold
                        </button>
                      ) : null}
                    </div>
                  </motion.article>
                );
              })}
            </div>
          </section>
        ) : null}
      </main>
    </div>
  );
}
