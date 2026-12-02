"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  MapPin,
  ShieldAlert,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import {
  FIELD_REGIONS,
  ROLE_DESCRIPTORS,
  ROLE_LIST,
  SEED_ESCROW_TRANSACTIONS,
  SEED_EVIDENCE_SAMPLES,
  SEED_PROJECTS,
} from "@/lib/clarifield-seed";
import type { ClarifieldRole } from "@/lib/clarifield-types";
import { useWorkspaceLenis } from "@/lib/use-workspace-lenis";
import { Badge } from "@/components/ui/badge";

interface WorkspaceRolePreviewProps {
  activeRole: ClarifieldRole;
}

export function WorkspaceRolePreview({
  activeRole,
}: WorkspaceRolePreviewProps) {
  useWorkspaceLenis(true);

  const descriptor = ROLE_DESCRIPTORS[activeRole];

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-slate-900">
      {/* Top Workspace Header + Instant Role Switcher */}
      <header className="sticky top-0 z-40 border-b border-slate-200/90 bg-[#FAF9F6]/95 pt-[env(safe-area-inset-top)] backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-8">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:text-slate-900"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Overview</span>
            </Link>

            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-emerald-400">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              </div>
              <span className="text-sm font-semibold tracking-tight text-slate-900 sm:text-base">
                Clarifield Workspace
              </span>
            </div>
          </div>

          {/* Tactile Role Switcher */}
          <nav
            aria-label="Workspace Role Switcher"
            className="flex items-center rounded-xl border border-slate-200 bg-slate-100/90 p-1"
          >
            {ROLE_LIST.map((item) => {
              const isCurrent = item.role === activeRole;
              return (
                <Link
                  key={item.role}
                  href={item.href}
                  aria-current={isCurrent ? "page" : undefined}
                  className={`relative rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    isCurrent
                      ? "text-slate-900"
                      : "text-slate-600 hover:text-slate-900"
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
                      className="absolute inset-0 rounded-lg border border-slate-200/80 bg-white shadow-2xs"
                    />
                  ) : null}
                  <span className="relative z-10">{item.shortTitle}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-8 sm:py-12">
        {/* Role Banner Card */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Badge variant="emerald" className="font-mono text-[11px]">
              {descriptor.badgeLabel}
            </Badge>
            <span className="font-mono text-xs text-slate-500">
              SEED TELEMETRY CONNECTED · 5 GLOBAL CORRIDORS
            </span>
          </div>

          <h1 className="mt-4 text-2xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
            {descriptor.title} Workspace
          </h1>
          <p className="mt-2 max-w-2xl text-base text-slate-600">
            {descriptor.tagline}
          </p>

          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            {descriptor.responsibilities.map((task, idx) => (
              <div
                key={task}
                className="rounded-xl border border-slate-200/80 bg-[#FAF9F6] p-4"
              >
                <div className="font-mono text-[11px] font-semibold text-emerald-700">
                  CAPABILITY 0{idx + 1}
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-700 sm:text-sm">
                  {task}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Role-Contextual Live Seed Preview */}
        {activeRole === "organization" && (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900">
                Active Global Field Campaigns & Escrow Vaults
              </h2>
              <span className="font-mono text-xs text-slate-500">
                {SEED_PROJECTS.length} ACTIVE PROTOCOLS
              </span>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {SEED_PROJECTS.map((project) => {
                const region = FIELD_REGIONS.find(
                  (r) => r.id === project.regionId
                );
                const progress = Math.round(
                  (project.verifiedSamples / project.targetSamples) * 100
                );
                return (
                  <div
                    key={project.id}
                    className="rounded-xl border border-slate-200 bg-white p-5"
                  >
                    <div className="flex items-center justify-between gap-2 font-mono text-xs">
                      <span className="font-semibold text-emerald-700">
                        {project.code}
                      </span>
                      <span className="text-slate-500">
                        {region?.name}, {region?.country}
                      </span>
                    </div>
                    <h3 className="mt-2 text-base font-semibold text-slate-900">
                      {project.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      {project.summary}
                    </p>
                    <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 font-mono text-xs tabular-nums">
                      <span className="text-slate-700">
                        {project.verifiedSamples}/{project.targetSamples} Verified ({progress}%)
                      </span>
                      <span className="font-semibold text-slate-900">
                        ${project.escrowBudgetUsd.toLocaleString("en-US")} Escrow
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {activeRole === "collector" && (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900">
                Regional Field Corridors & Local Payout Rates
              </h2>
              <span className="font-mono text-xs text-slate-500">
                MULTI-CURRENCY ESCROW READY
              </span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {SEED_PROJECTS.map((project) => {
                const region = FIELD_REGIONS.find(
                  (r) => r.id === project.regionId
                );
                return (
                  <div
                    key={project.id}
                    className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1 font-mono text-xs text-slate-600">
                          <MapPin
                            className="h-3.5 w-3.5 text-emerald-600"
                            aria-hidden="true"
                          />
                          {region?.name} ({region?.countryCode})
                        </span>
                        <Badge variant="mono">
                          ±{project.protocol.gpsGeofenceRadiusMeters}m Geofence
                        </Badge>
                      </div>
                      <h3 className="mt-3 text-sm font-semibold text-slate-900">
                        {project.title}
                      </h3>
                      <p className="mt-1.5 text-xs text-slate-500">
                        Languages: {region?.languages.join(", ")}
                      </p>
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3 font-mono text-xs tabular-nums">
                      <span className="inline-flex items-center gap-1 text-emerald-700">
                        <Wallet className="h-3.5 w-3.5" aria-hidden="true" />
                        {project.unitPayoutLocal.toLocaleString("en-US")}{" "}
                        {project.localCurrency}
                      </span>
                      <span className="text-slate-500">
                        (${project.unitPayoutUsd} USD / sample)
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {activeRole === "verifier" && (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900">
                Risk-Adaptive Evidence Audit Queue
              </h2>
              <span className="font-mono text-xs text-slate-500">
                {SEED_EVIDENCE_SAMPLES.length} SEED PACKETS ·{" "}
                {SEED_ESCROW_TRANSACTIONS.length} ESCROW RECORDS
              </span>
            </div>

            <div className="space-y-3">
              {SEED_EVIDENCE_SAMPLES.map((sample) => {
                const region = FIELD_REGIONS.find(
                  (r) => r.id === sample.regionId
                );
                const riskVariant =
                  sample.riskTriage.riskLevel === "Low"
                    ? "emerald"
                    : sample.riskTriage.riskLevel === "Medium"
                      ? "amber"
                      : "rose";

                return (
                  <div
                    key={sample.id}
                    className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-slate-900">
                          {sample.id}
                        </span>
                        <Badge variant={riskVariant} className="font-mono">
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
                          {sample.riskTriage.riskLevel} Risk (
                          {sample.riskTriage.riskScore}/100)
                        </Badge>
                        <span className="font-mono text-xs text-slate-500">
                          {region?.name}, {region?.country} ·{" "}
                          {sample.audio.language}
                        </span>
                      </div>
                      <p className="text-xs leading-relaxed text-slate-600 sm:text-sm">
                        {sample.riskTriage.aiPreAuditSummary}
                      </p>
                    </div>

                    <div className="shrink-0 font-mono text-[11px] text-slate-500 sm:text-right">
                      <div>SHA-256: {sample.sha256Hash.slice(0, 12)}...</div>
                      <div className="mt-0.5 text-slate-800">
                        Stage: {sample.stage}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
