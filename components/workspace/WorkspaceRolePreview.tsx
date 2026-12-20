"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Award,
  Bot,
  CheckCircle2,
  Clock,
  Database,
  Download,
  FileArchive,
  FileSpreadsheet,
  LogOut,
  MapPin,
  Plus,
  RotateCcw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Wallet,
  WifiOff,
} from "lucide-react";
import {
  FIELD_REGIONS,
  ROLE_DESCRIPTORS,
  ROLE_LIST,
  getRegionById,
} from "@/lib/clarifield-seed";
import type {
  ClarifieldRole,
  RegionId,
  RiskLevel,
  SurveyBlueprint,
  UseCaseCategory,
} from "@/lib/clarifield-types";
import { useClarifield } from "@/lib/clarifield-context";
import {
  downloadEvidenceBundleZip,
  downloadSamplesCsv,
} from "@/lib/clarifield-export";
import { useWorkspaceLenis } from "@/lib/use-workspace-lenis";
import { ClarifieldLogo } from "@/components/brand/ClarifieldLogo";
import { Badge } from "@/components/ui/badge";
import { AiSurveyArchitectPanel } from "@/components/workspace/AiSurveyArchitectPanel";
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

const GeoHeatmapPanel = dynamic(
  () => import("@/components/workspace/GeoHeatmapPanel"),
  {
    ssr: false,
    loading: () => (
      <div className="h-[360px] animate-pulse rounded-3xl bg-[#E7F2EC]" />
    ),
  }
);

const CollectorHardwareStudio = dynamic(
  () => import("@/components/workspace/CollectorHardwareStudio"),
  {
    ssr: false,
    loading: () => (
      <div className="h-[520px] animate-pulse rounded-3xl bg-[#0D241B]/12" />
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
    supabaseStatus,
    offlineQueue,
    isOfflineMode,
    trustScore,
    examCompleted,
    openAuthModal,
    signOut,
    openAgentDrawer,
    setSearchOpen,
    setExpandedSampleId,
    createCampaign,
    certifyPacket,
    quarantinePacket,
    resetDemoData,
    showToast,
  } = useClarifield();

  const descriptor = ROLE_DESCRIPTORS[activeRole];

  // Organization Campaign Builder state
  const [showBuilder, setShowBuilder] = useState(false);
  const [builderMode, setBuilderMode] = useState<"ai" | "manual">("ai");
  const [campTitle, setCampTitle] = useState("");
  const [campRegion, setCampRegion] = useState<RegionId>("nam-tra-my-vietnam");
  const [campCategory, setCampCategory] =
    useState<UseCaseCategory>("Climate/ESG MRV");
  const [campTargets, setCampTargets] = useState(250);
  const [campUnitUsd, setCampUnitUsd] = useState(22);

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

  const handleApproveBlueprint = (blueprint: SurveyBlueprint) => {
    createCampaign({
      title: blueprint.title,
      regionId: blueprint.regionId,
      category: blueprint.category,
      targetSamples: blueprint.targetSamples,
      unitPayoutUsd: blueprint.unitPayoutUsd,
      minAudioSeconds: blueprint.minAudioSeconds,
      gpsGeofenceRadiusMeters: blueprint.gpsGeofenceRadiusMeters,
      fpicMethod: "VOICE_SIGNATURE",
      honeypotRatePercent: blueprint.honeypotRatePercent,
      summary: blueprint.summary,
      requiredDialect: blueprint.requiredDialect,
      modularQuestions: blueprint.questions,
    });
    setShowBuilder(false);
  };

  const handleExportCsv = () => {
    downloadSamplesCsv(samples, projects, escrow);
    showToast({
      title: `Exported CSV (${samples.length} rows)`,
      description: "UTF-8 BOM dataset ready for Excel, Stata, or R.",
      tone: "emerald",
    });
  };

  const handleExportZipBundle = () => {
    downloadEvidenceBundleZip(samples, projects, escrow);
    showToast({
      title: "Evidence Pack (.ZIP) ready",
      description: "Bundled dataset.csv, SHA-256 manifest, summary, and JSON packets.",
      tone: "emerald",
    });
  };

  const handleExportJson = () => {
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

  const dbLabel =
    supabaseStatus === "synced"
      ? "Supabase Live"
      : supabaseStatus === "connecting"
        ? "Syncing…"
        : "Local Vault";

  const dbDotClass =
    supabaseStatus === "synced"
      ? "bg-emerald-500"
      : supabaseStatus === "connecting"
        ? "bg-amber-400 animate-pulse"
        : "bg-slate-400";

  return (
    <div className="paper-grain min-h-screen bg-[#FAF9F6] text-[#0C261C]">
      {/* Sticky Workspace Header */}
      <header className="sticky top-0 z-40 border-b border-[#0C261C]/10 bg-[#FAF9F6]/94 pt-[env(safe-area-inset-top)] backdrop-blur-md">
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-8">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#0C261C]/14 bg-white px-3 text-xs font-semibold text-[#0C261C] transition-colors hover:border-[#0C261C]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Story</span>
            </Link>

            <Link href="/" aria-label="Clarifield Home">
              <ClarifieldLogo variant="dark" size="md" />
            </Link>

            <span
              className="hidden items-center gap-1.5 rounded-full border border-[#0C261C]/12 bg-white px-2.5 py-1 font-mono text-[10px] font-semibold text-[#0C261C]/75 lg:inline-flex"
              title="Database persistence mode"
            >
              <span className={`h-1.5 w-1.5 rounded-full ${dbDotClass}`} />
              <Database className="h-3 w-3 opacity-70" aria-hidden="true" />
              {dbLabel}
            </span>
          </div>

          {/* Role Switcher with shared layoutId pill */}
          <nav
            aria-label="Workspace Role Switcher"
            className="flex items-center rounded-full border border-[#0C261C]/12 bg-[#EFECE3] p-1"
          >
            {ROLE_LIST.map((item) => {
              const isCurrent = item.role === activeRole;
              return (
                <Link
                  key={item.role}
                  href={item.href}
                  aria-current={isCurrent ? "page" : undefined}
                  className={`relative rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    isCurrent
                      ? "text-[#FAF9F6]"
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
              className="hidden min-h-[38px] items-center gap-1.5 rounded-full bg-[#0C261C]/6 px-3 text-xs font-semibold transition-colors hover:bg-[#0C261C]/12 md:inline-flex cursor-pointer"
            >
              <Search className="h-3.5 w-3.5" aria-hidden="true" />
              <kbd className="font-mono text-[10px]">⌘K</kbd>
            </button>

            <button
              type="button"
              onClick={() =>
                openAgentDrawer({
                  role: activeRole,
                  packetId: samples[0]?.id ?? "EVD-VN-9104",
                })
              }
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[#0D7A5F] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#0A634D] cursor-pointer"
            >
              <Bot className="h-3.5 w-3.5" aria-hidden="true" />
              <span>AI Audit</span>
            </button>

            {currentUser ? (
              <div className="inline-flex items-center gap-1.5 rounded-full border border-[#0C261C]/14 bg-white py-1 pl-1.5 pr-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0C261C] font-mono text-[10px] font-bold text-[#E6F7EE]">
                  {currentUser.avatarInitials}
                </span>
                <span className="hidden max-w-[90px] truncate text-xs font-semibold lg:inline">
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
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#0C261C]/18 bg-white px-3.5 text-xs font-semibold text-[#0C261C] hover:border-[#0C261C] cursor-pointer"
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
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#0D7A5F]">
                {descriptor.badgeLabel}
              </span>
              {activeRole === "collector" ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#E7F2EC] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#0C261C]">
                  <Award className="h-3 w-3 text-[#0D7A5F]" aria-hidden="true" />
                  Trust Score {trustScore}/100
                  {examCompleted ? " · Certified" : ""}
                </span>
              ) : null}
              {(isOfflineMode || offlineQueue.length > 0) && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-amber-900">
                  <WifiOff className="h-3 w-3" aria-hidden="true" />
                  {isOfflineMode ? "Offline mode" : "Pending sync"} ·{" "}
                  {offlineQueue.length} queued
                </span>
              )}
            </div>
            <h1 className="font-display mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
              {descriptor.title}{" "}
              <span className="font-editorial font-normal italic text-[#0D7A5F]">
                Workspace
              </span>
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-slate-600">
              {descriptor.tagline}
            </p>
          </div>
          <button
            type="button"
            onClick={resetDemoData}
            className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-full border border-[#0C261C]/14 bg-white px-4 text-xs font-semibold text-slate-700 hover:border-[#0C261C] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset Seed Data</span>
          </button>
        </section>

        {/* Open Horizontal Metrics Ledger (cleaner & less boxy) */}
        <section className="grid grid-cols-2 gap-6 border-y border-[#0C261C]/10 py-6 lg:grid-cols-4">
          <div>
            <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              Escrow Vault
            </div>
            <div className="font-display mt-1.5 text-3xl font-extrabold tracking-tight text-[#0C261C] sm:text-4xl">
              <NumberPopIn value={totals.budget} prefix="$" />
            </div>
            <p className="mt-1 font-mono text-[11px] text-[#0D7A5F]">
              ${totals.released.toLocaleString("en-US")} released to field
            </p>
          </div>

          <div>
            <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              Certified Packets
            </div>
            <div className="font-display mt-1.5 text-3xl font-extrabold tracking-tight text-[#0D7A5F] sm:text-4xl">
              <NumberPopIn value={totals.verified} />
            </div>
            <p className="mt-1 text-xs text-slate-600">
              SHA-256 &amp; FPIC verified
            </p>
          </div>

          <div>
            <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              Verifier Queue
            </div>
            <div className="font-display mt-1.5 text-3xl font-extrabold tracking-tight text-amber-700 sm:text-4xl">
              <NumberPopIn value={totals.pending} />
            </div>
            <p className="mt-1 text-xs text-slate-600">
              Awaiting specialist co-sign
            </p>
          </div>

          <div>
            <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              Quarantined
            </div>
            <div className="font-display mt-1.5 text-3xl font-extrabold tracking-tight text-rose-700 sm:text-4xl">
              <NumberPopIn value={totals.flagged} />
            </div>
            <p className="mt-1 text-xs text-slate-600">
              Flagged by honeypot / velocity
            </p>
          </div>
        </section>

        {/* ============================================================
            ROLE 1: ORGANIZATION — Geo-Heatmap, AI Survey Architect, Exports
            ============================================================ */}
        {activeRole === "organization" ? (
          <div className="space-y-8">
            {/* Action Toolbar & Launch Campaign Builder */}
            <section className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl font-extrabold">
                    Field Operations &amp; Evidence Exports
                  </h2>
                  <p className="text-xs text-slate-500">
                    Launch AI-architected surveys, monitor live coordinates, and
                    download audit-ready bundles.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <TextStateButton
                    idleLabel="Export CSV"
                    activeLabel="CSV Ready!"
                    idleIcon={
                      <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />
                    }
                    onAction={handleExportCsv}
                    className="border border-[#0C261C]/15 bg-white text-[#0C261C]"
                  />
                  <TextStateButton
                    idleLabel="Evidence Pack (.ZIP)"
                    activeLabel="ZIP Ready!"
                    idleIcon={
                      <FileArchive className="h-3.5 w-3.5" aria-hidden="true" />
                    }
                    onAction={handleExportZipBundle}
                    className="border border-[#0D7A5F]/30 bg-[#E7F2EC] text-[#0C261C]"
                  />
                  <TextStateButton
                    idleLabel="Export JSON"
                    activeLabel="JSON Ready!"
                    idleIcon={
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    }
                    onAction={handleExportJson}
                    className="border border-[#0C261C]/15 bg-[#FAF6EE] text-[#0C261C]"
                  />
                  <KineticActionButton
                    onClick={() => setShowBuilder((v) => !v)}
                    icon={<Plus className="h-4 w-4" aria-hidden="true" />}
                    className="min-h-[42px] bg-[#0C261C] px-5 text-xs text-white"
                  >
                    {showBuilder ? "Close Builder" : "+ Launch Campaign"}
                  </KineticActionButton>
                </div>
              </div>

              {showBuilder ? (
                <div className="space-y-4">
                  {/* Builder mode switcher: AI Survey Architect vs Manual Form */}
                  <div className="inline-flex rounded-full border border-[#0C261C]/12 bg-[#EFECE3] p-1">
                    <button
                      type="button"
                      onClick={() => setBuilderMode("ai")}
                      className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-full px-4 text-xs font-semibold transition-colors cursor-pointer ${
                        builderMode === "ai"
                          ? "bg-[#0C261C] text-white"
                          : "text-[#0C261C]/75 hover:text-[#0C261C]"
                      }`}
                    >
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      AI Survey Architect
                    </button>
                    <button
                      type="button"
                      onClick={() => setBuilderMode("manual")}
                      className={`min-h-[34px] rounded-full px-4 text-xs font-semibold transition-colors cursor-pointer ${
                        builderMode === "manual"
                          ? "bg-[#0C261C] text-white"
                          : "text-[#0C261C]/75 hover:text-[#0C261C]"
                      }`}
                    >
                      Manual Protocol
                    </button>
                  </div>

                  {builderMode === "ai" ? (
                    <AiSurveyArchitectPanel
                      onApproveBlueprint={handleApproveBlueprint}
                    />
                  ) : (
                    <form
                      onSubmit={handleCreateCampaign}
                      className="grid gap-3 rounded-3xl border border-[#0C261C]/14 bg-[#FAF6EE] p-5 sm:grid-cols-2 lg:grid-cols-4"
                    >
                      <label className="block space-y-1 sm:col-span-2">
                        <span className="font-mono text-[10px] font-bold uppercase text-[#0C261C]/70">
                          Campaign Title
                        </span>
                        <input
                          required
                          value={campTitle}
                          onChange={(e) => setCampTitle(e.target.value)}
                          placeholder="e.g. Trà Dơn Landslide & Cinnamon Audit 2026"
                          className="h-11 w-full rounded-xl border border-[#0C261C]/18 bg-white px-3 text-sm outline-none focus:border-[#0D7A5F]"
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
                          <option value="Climate/ESG MRV">
                            Climate/ESG MRV
                          </option>
                          <option value="Academic/NGO M&E">
                            Academic/NGO M&amp;E
                          </option>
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
                          onChange={(e) =>
                            setCampTargets(Number(e.target.value))
                          }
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
                          onChange={(e) =>
                            setCampUnitUsd(Number(e.target.value))
                          }
                          className="h-11 w-full rounded-xl border border-[#0C261C]/18 bg-white px-3 font-mono text-sm"
                        />
                      </label>
                      <div className="flex items-end sm:col-span-2">
                        <button
                          type="submit"
                          className="h-11 w-full rounded-full bg-[#0D7A5F] text-xs font-bold text-white hover:bg-[#0A634D] cursor-pointer"
                        >
                          Lock Escrow Vault &amp; Publish Protocol
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              ) : null}
            </section>

            {/* Geographic Map / Heatmap */}
            <GeoHeatmapPanel samples={samples} />

            {/* Analytics Chart */}
            <section className="rounded-3xl border border-[#0C261C]/10 bg-white p-6">
              <div className="mb-4">
                <h2 className="font-display text-xl font-extrabold">
                  Corridor Throughput &amp; Risk Distribution
                </h2>
                <p className="text-xs text-slate-500">
                  Live sample verification status across all active field
                  protocols
                </p>
              </div>
              <WorkspaceAnalyticsChart projects={projects} />
            </section>

            {/* Active Campaigns List */}
            <section className="space-y-4">
              <h2 className="font-display text-xl font-extrabold">
                Active Field Protocols ({projects.length})
              </h2>
              <div className="grid gap-4 md:grid-cols-2">
                {projects.map((project) => {
                  const region = getRegionById(project.regionId);
                  const progress = Math.min(
                    100,
                    Math.round(
                      (project.verifiedSamples /
                        Math.max(project.targetSamples, 1)) *
                        100
                    )
                  );
                  return (
                    <article
                      key={project.id}
                      className="flex flex-col justify-between rounded-3xl border border-[#0C261C]/10 bg-white p-6 transition-all hover:-translate-y-0.5 hover:border-[#0C261C]/35"
                    >
                      <div>
                        <div className="flex items-center justify-between font-mono text-xs">
                          <span className="font-bold text-[#0D7A5F]">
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
                            className="h-full rounded-full bg-[#0D7A5F]"
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                        <div className="flex items-center justify-between font-mono text-xs tabular-nums">
                          <span>
                            {project.verifiedSamples}/{project.targetSamples}{" "}
                            Verified ({progress}%)
                          </span>
                          <span className="font-bold text-[#0C261C]">
                            ${project.escrowBudgetUsd.toLocaleString("en-US")}
                          </span>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          </div>
        ) : null}

        {/* ============================================================
            ROLE 2: FIELD COLLECTOR — Real Mic, GPS, Exam & Offline Queue
            ============================================================ */}
        {activeRole === "collector" ? (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <CollectorHardwareStudio />
            </div>

            {/* Local-Currency Payout Wallet */}
            <section className="space-y-4 lg:col-span-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-extrabold">
                  Payout Ledger
                </h2>
                <span className="font-mono text-[11px] text-slate-500">
                  {escrow.length} records
                </span>
              </div>
              <div className="space-y-2.5">
                {escrow.slice(0, 7).map((tx) => {
                  const region = getRegionById(tx.regionId);
                  return (
                    <button
                      key={tx.id}
                      type="button"
                      onClick={() => setExpandedSampleId(tx.sampleId)}
                      className="flex w-full items-center justify-between gap-3 rounded-2xl border border-[#0C261C]/10 bg-white p-4 text-left transition-all hover:border-[#0C261C]/40 cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 font-mono text-xs font-bold">
                          <span>{tx.sampleId}</span>
                          <span className="truncate text-[10px] text-slate-500">
                            {region.name}
                          </span>
                        </div>
                        <div className="mt-1 inline-flex items-center gap-1 font-mono text-xs font-extrabold text-[#0D7A5F]">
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
                        className="shrink-0 font-mono text-[10px]"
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
                      className={`min-h-[40px] rounded-full px-4 text-xs font-semibold transition-all cursor-pointer ${
                        active
                          ? "bg-[#0C261C] text-white"
                          : "border border-[#0C261C]/14 bg-white text-[#0C261C] hover:border-[#0C261C]"
                      }`}
                    >
                      {tier === "ALL"
                        ? `All (${samples.length})`
                        : `${tier} Risk`}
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
                triggerClassName="border border-[#0C261C]/16 bg-white text-[#0C261C]"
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
                    className="flex flex-col justify-between gap-4 rounded-3xl border border-[#0C261C]/10 bg-white p-5 transition-colors hover:border-[#0C261C]/35 lg:flex-row lg:items-center"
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
                        <Badge
                          variant={riskVariant}
                          className="font-mono text-[10px]"
                        >
                          {sample.riskTriage.riskLevel === "High" ? (
                            <ShieldAlert
                              className="h-3 w-3"
                              aria-hidden="true"
                            />
                          ) : sample.riskTriage.riskLevel === "Medium" ? (
                            <Clock className="h-3 w-3" aria-hidden="true" />
                          ) : (
                            <CheckCircle2
                              className="h-3 w-3"
                              aria-hidden="true"
                            />
                          )}
                          {sample.riskTriage.riskLevel} (
                          {sample.riskTriage.riskScore}/100)
                        </Badge>
                        <span className="inline-flex items-center gap-1 font-mono text-[11px] text-slate-500">
                          <MapPin
                            className="h-3 w-3 text-[#0D7A5F]"
                            aria-hidden="true"
                          />
                          {region.name}, {region.country} ·{" "}
                          {sample.audio.language}
                        </span>
                      </div>
                      <p className="text-xs leading-relaxed text-slate-600 sm:text-sm">
                        {sample.riskTriage.aiPreAuditSummary}
                      </p>
                      <div className="font-mono text-[10px] text-slate-500">
                        SHA-256: {sample.sha256Hash.slice(0, 16)}... · Stage:{" "}
                        <strong className="text-[#0C261C]">
                          {sample.stage}
                        </strong>
                      </div>
                    </button>

                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          openAgentDrawer({
                            role: "verifier",
                            packetId: sample.id,
                            prompt: `Run full SHA-256 verification, anti-collusion risk audit, and escrow payout calculation for ${sample.id}`,
                          })
                        }
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#0C261C]/14 bg-[#FAF6EE] px-3.5 text-xs font-semibold text-[#0C261C] hover:border-[#0C261C] cursor-pointer"
                      >
                        <Bot
                          className="h-3.5 w-3.5 text-[#0D7A5F]"
                          aria-hidden="true"
                        />
                        <span>AI Audit</span>
                      </button>

                      {sample.stage !== "CERTIFIED" ? (
                        <KineticActionButton
                          onClick={() => certifyPacket(sample.id)}
                          activeLabel="Settled!"
                          icon={
                            <CheckCircle2
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                          }
                          className="min-h-[40px] bg-[#0D7A5F] px-4 py-2 text-xs text-white hover:bg-[#0A634D]"
                        >
                          Certify &amp; Pay
                        </KineticActionButton>
                      ) : (
                        <span className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#E7F2EC] px-4 text-xs font-bold text-[#0C261C]">
                          <ShieldCheck
                            className="h-3.5 w-3.5 text-[#0D7A5F]"
                            aria-hidden="true"
                          />
                          Settled
                        </span>
                      )}

                      {sample.stage !== "QUARANTINED" ? (
                        <button
                          type="button"
                          onClick={() => quarantinePacket(sample.id)}
                          className="min-h-[40px] rounded-full border border-rose-200 bg-rose-50 px-3.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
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
