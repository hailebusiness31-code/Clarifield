import { z } from "zod";
import {
  FIELD_REGIONS,
  SEED_ESCROW_TRANSACTIONS,
  SEED_EVIDENCE_SAMPLES,
  SEED_PROJECTS,
} from "@/lib/clarifield-seed";
import type {
  EscrowTransaction,
  EvidenceSample,
  Project,
} from "@/lib/clarifield-types";

export const verifyEvidenceChainInputSchema = z.object({
  packetId: z
    .string()
    .describe("Evidence Packet ID to inspect, e.g. EVD-PE-8841 or EVD-VN-7729"),
});

export const runRiskAuditInputSchema = z.object({
  packetId: z
    .string()
    .describe("Evidence Packet ID to audit for fraud, collusion, and honeypot traps"),
});

export const calculateEscrowPayoutInputSchema = z.object({
  packetId: z
    .string()
    .describe("Evidence Packet ID whose multi-currency escrow payout should be computed"),
});

export interface VerifyEvidenceChainResult {
  packetId: string;
  projectCode: string;
  regionLabel: string;
  stage: EvidenceSample["stage"];
  sha256Hash: string;
  hashVerified: boolean;
  gps: {
    lat: number;
    lng: number;
    altitudeMeters: number;
    accuracyMeters: number;
    geofenceStatus: EvidenceSample["gps"]["geofenceStatus"];
    zoneCode: string;
  };
  fpic: {
    consented: boolean;
    method: EvidenceSample["fpicConsent"]["method"];
    language: string;
    witnessToken: string;
    revocableWindowDays: number;
  };
  audio: {
    language: string;
    dialect: string;
    durationSeconds: number;
    semanticMatchPercent: number;
  };
  photo: {
    photoId: string;
    visualVerificationTag: string;
    illuminanceLux: number;
  };
  overallVerdict: "VERIFIED_CHAIN" | "BORDERLINE_REVIEW" | "INTEGRITY_ALERT";
}

export interface RunRiskAuditResult {
  packetId: string;
  riskLevel: EvidenceSample["riskTriage"]["riskLevel"];
  riskScore: number;
  aiPreAuditPassed: boolean;
  aiPreAuditSummary: string;
  semanticConsistencyPercent: number;
  antiCollusion: EvidenceSample["riskTriage"]["antiCollusion"];
  honeypot: EvidenceSample["riskTriage"]["honeypot"];
  recommendedRoute: EvidenceSample["riskTriage"]["recommendedRoute"];
  recommendedActionLabel: string;
}

export interface CalculateEscrowPayoutResult {
  escrowId: string;
  packetId: string;
  sponsorOrg: string;
  regionLabel: string;
  baseCurrency: "USD" | "EUR";
  grossAmountUsd: number;
  platformFeeUsd: number;
  platformFeePercent: number;
  verifierStipendUsd: number;
  netCollectorPayoutUsd: number;
  targetCurrency: EscrowTransaction["localCurrency"];
  fxRatePerUsd: number;
  netCollectorPayoutLocal: number;
  status: EscrowTransaction["status"];
  ledgerHash: string;
  fieldSharePercent: number;
}

export interface AgentLookupContext {
  samples?: EvidenceSample[];
  escrow?: EscrowTransaction[];
  projects?: Project[];
}

function findSample(packetId: string, ctx?: AgentLookupContext): EvidenceSample {
  const pool = [...(ctx?.samples ?? []), ...SEED_EVIDENCE_SAMPLES];
  const normalized = packetId.trim().toUpperCase();
  return (
    pool.find((s) => s.id.toUpperCase() === normalized) ??
    pool.find((s) => s.id.toUpperCase().includes(normalized)) ??
    pool[0]
  );
}

function findEscrowForSample(
  sample: EvidenceSample,
  ctx?: AgentLookupContext
): EscrowTransaction {
  const pool = [...(ctx?.escrow ?? []), ...SEED_ESCROW_TRANSACTIONS];
  const matched =
    pool.find((tx) => tx.id === sample.escrowTransactionId) ??
    pool.find((tx) => tx.sampleId === sample.id);
  if (matched) return matched;

  const region =
    FIELD_REGIONS.find((r) => r.id === sample.regionId) ?? FIELD_REGIONS[0];
  const project =
    (ctx?.projects ?? SEED_PROJECTS).find((p) => p.id === sample.projectId) ??
    SEED_PROJECTS[0];
  const platformFeeUsd = Number((project.unitPayoutUsd * 0.035).toFixed(2));
  const grossAmountUsd = Number(
    (
      project.unitPayoutUsd +
      project.verifierStipendUsd +
      platformFeeUsd
    ).toFixed(2)
  );
  return {
    id: sample.escrowTransactionId || `ESC-${sample.id}`,
    projectId: project.id,
    sampleId: sample.id,
    regionId: region.id,
    sponsorOrg: project.sponsorOrg,
    collectorId: sample.collectorId,
    verifierId: sample.verifierId ?? "VER-NETWORK-01",
    baseCurrency: "USD",
    grossAmountUsd,
    platformFeeUsd,
    verifierStipendUsd: project.verifierStipendUsd,
    netCollectorPayoutUsd: project.unitPayoutUsd,
    localCurrency: region.localCurrency,
    fxRatePerUsd: region.fxPerUsd,
    netCollectorPayoutLocal: Number(
      (project.unitPayoutUsd * region.fxPerUsd).toFixed(2)
    ),
    status:
      sample.stage === "CERTIFIED"
        ? "RELEASED"
        : sample.stage === "QUARANTINED"
          ? "HELD_RISK_REVIEW"
          : "AUDIT_PENDING",
    createdAt: sample.submittedAt,
    ledgerHash: `0x${sample.sha256Hash.slice(0, 4)}...${sample.sha256Hash.slice(-4)}`,
  };
}

export function executeVerifyEvidenceChain(
  packetId: string,
  ctx?: AgentLookupContext
): VerifyEvidenceChainResult {
  const sample = findSample(packetId, ctx);
  const region =
    FIELD_REGIONS.find((r) => r.id === sample.regionId) ?? FIELD_REGIONS[0];
  const project =
    (ctx?.projects ?? SEED_PROJECTS).find((p) => p.id === sample.projectId) ??
    SEED_PROJECTS[0];

  const overallVerdict: VerifyEvidenceChainResult["overallVerdict"] =
    sample.riskTriage.riskLevel === "High" ||
    sample.gps.geofenceStatus === "OUTSIDE" ||
    !sample.fpicConsent.consented
      ? "INTEGRITY_ALERT"
      : sample.gps.geofenceStatus === "BORDERLINE" ||
          sample.riskTriage.riskLevel === "Medium"
        ? "BORDERLINE_REVIEW"
        : "VERIFIED_CHAIN";

  return {
    packetId: sample.id,
    projectCode: project.code,
    regionLabel: `${region.name}, ${region.country}`,
    stage: sample.stage,
    sha256Hash: sample.sha256Hash,
    hashVerified: sample.verifiedIntegrity,
    gps: {
      lat: sample.gps.lat,
      lng: sample.gps.lng,
      altitudeMeters: sample.gps.altitudeMeters,
      accuracyMeters: sample.gps.accuracyMeters,
      geofenceStatus: sample.gps.geofenceStatus,
      zoneCode: sample.gps.zoneCode,
    },
    fpic: {
      consented: sample.fpicConsent.consented,
      method: sample.fpicConsent.method,
      language: sample.fpicConsent.language,
      witnessToken: sample.fpicConsent.witnessToken,
      revocableWindowDays: sample.fpicConsent.revocableWindowDays,
    },
    audio: {
      language: sample.audio.language,
      dialect: sample.audio.dialect,
      durationSeconds: sample.audio.durationSeconds,
      semanticMatchPercent: Math.round(sample.audio.semanticMatchScore * 100),
    },
    photo: {
      photoId: sample.photo.photoId,
      visualVerificationTag: sample.photo.visualVerificationTag,
      illuminanceLux: sample.photo.illuminanceLux,
    },
    overallVerdict,
  };
}

export function executeRunRiskAudit(
  packetId: string,
  ctx?: AgentLookupContext
): RunRiskAuditResult {
  const sample = findSample(packetId, ctx);
  const { riskTriage } = sample;
  const recommendedActionLabel =
    riskTriage.riskLevel === "High"
      ? "Hold escrow & escalate to dual-verifier quarantine"
      : riskTriage.riskLevel === "Medium"
        ? "Route to specialist regional verifier"
        : "Approve for instant escrow settlement";

  return {
    packetId: sample.id,
    riskLevel: riskTriage.riskLevel,
    riskScore: riskTriage.riskScore,
    aiPreAuditPassed: riskTriage.aiPreAuditPassed,
    aiPreAuditSummary: riskTriage.aiPreAuditSummary,
    semanticConsistencyPercent: riskTriage.semanticConsistencyPercent,
    antiCollusion: riskTriage.antiCollusion,
    honeypot: riskTriage.honeypot,
    recommendedRoute: riskTriage.recommendedRoute,
    recommendedActionLabel,
  };
}

export function executeCalculateEscrowPayout(
  packetId: string,
  ctx?: AgentLookupContext
): CalculateEscrowPayoutResult {
  const sample = findSample(packetId, ctx);
  const tx = findEscrowForSample(sample, ctx);
  const region =
    FIELD_REGIONS.find((r) => r.id === sample.regionId) ?? FIELD_REGIONS[0];
  const fieldSharePercent = Math.round(
    ((tx.netCollectorPayoutUsd + tx.verifierStipendUsd) /
      Math.max(tx.grossAmountUsd, 0.01)) *
      100
  );

  return {
    escrowId: tx.id,
    packetId: sample.id,
    sponsorOrg: tx.sponsorOrg,
    regionLabel: `${region.name}, ${region.country}`,
    baseCurrency: tx.baseCurrency,
    grossAmountUsd: tx.grossAmountUsd,
    platformFeeUsd: tx.platformFeeUsd,
    platformFeePercent: Number(
      ((tx.platformFeeUsd / Math.max(tx.grossAmountUsd, 0.01)) * 100).toFixed(1)
    ),
    verifierStipendUsd: tx.verifierStipendUsd,
    netCollectorPayoutUsd: tx.netCollectorPayoutUsd,
    targetCurrency: tx.localCurrency,
    fxRatePerUsd: tx.fxRatePerUsd,
    netCollectorPayoutLocal: tx.netCollectorPayoutLocal,
    status: tx.status,
    ledgerHash: tx.ledgerHash,
    fieldSharePercent,
  };
}
