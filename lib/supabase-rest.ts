import type {
  EscrowTransaction,
  EvidenceSample,
  Project,
} from "@/lib/clarifield-types";

const SUPABASE_URL = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "")
  .trim()
  .replace(/\/+$/, "");
const SUPABASE_ANON_KEY = (
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? ""
).trim();

export function isSupabaseConfigured(): boolean {
  return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
}

function getHeaders(prefer = "return=minimal"): HeadersInit {
  return {
    apikey: SUPABASE_ANON_KEY,
    Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
    "Content-Type": "application/json",
    Prefer: prefer,
  };
}

interface DbProjectRow {
  id: string;
  code: string;
  title: string;
  sponsor_org: string;
  sponsor_hub_id: Project["sponsorHubId"];
  region_id: Project["regionId"];
  category: Project["category"];
  status: Project["status"];
  target_samples: number;
  verified_samples: number;
  pending_samples: number;
  flagged_samples: number;
  escrow_budget_usd: number | string;
  escrow_released_usd: number | string;
  local_currency: Project["localCurrency"];
  unit_payout_usd: number | string;
  unit_payout_local: number | string;
  verifier_stipend_usd: number | string;
  summary: string;
  protocol: Project["protocol"];
  updated_at: string;
}

interface DbSampleRow {
  id: string;
  project_id: string;
  region_id: EvidenceSample["regionId"];
  collector_id: string;
  collector_handle: string;
  verifier_id: string | null;
  verifier_handle: string | null;
  submitted_at: string;
  stage: EvidenceSample["stage"];
  answers: EvidenceSample["answers"];
  audio: EvidenceSample["audio"];
  photo: EvidenceSample["photo"];
  gps: EvidenceSample["gps"];
  fpic_consent: EvidenceSample["fpicConsent"];
  sha256_hash: string;
  verified_integrity: boolean;
  risk_triage: EvidenceSample["riskTriage"];
  escrow_transaction_id: string;
}

interface DbEscrowRow {
  id: string;
  project_id: string;
  sample_id: string;
  region_id: EscrowTransaction["regionId"];
  sponsor_org: string;
  collector_id: string;
  verifier_id: string;
  base_currency: EscrowTransaction["baseCurrency"];
  gross_amount_usd: number | string;
  platform_fee_usd: number | string;
  verifier_stipend_usd: number | string;
  net_collector_payout_usd: number | string;
  local_currency: EscrowTransaction["localCurrency"];
  fx_rate_per_usd: number | string;
  net_collector_payout_local: number | string;
  status: EscrowTransaction["status"];
  created_at: string;
  settled_at: string | null;
  ledger_hash: string;
}

function mapProjectRow(row: DbProjectRow): Project {
  return {
    id: row.id,
    code: row.code,
    title: row.title,
    sponsorOrg: row.sponsor_org,
    sponsorHubId: row.sponsor_hub_id,
    regionId: row.region_id,
    category: row.category,
    status: row.status,
    targetSamples: Number(row.target_samples),
    verifiedSamples: Number(row.verified_samples),
    pendingSamples: Number(row.pending_samples),
    flaggedSamples: Number(row.flagged_samples),
    escrowBudgetUsd: Number(row.escrow_budget_usd),
    escrowReleasedUsd: Number(row.escrow_released_usd),
    localCurrency: row.local_currency,
    unitPayoutUsd: Number(row.unit_payout_usd),
    unitPayoutLocal: Number(row.unit_payout_local),
    verifierStipendUsd: Number(row.verifier_stipend_usd),
    summary: row.summary,
    protocol: row.protocol,
    updatedAt: row.updated_at,
  };
}

function mapSampleRow(row: DbSampleRow): EvidenceSample {
  return {
    id: row.id,
    projectId: row.project_id,
    regionId: row.region_id,
    collectorId: row.collector_id,
    collectorHandle: row.collector_handle,
    verifierId: row.verifier_id ?? undefined,
    verifierHandle: row.verifier_handle ?? undefined,
    submittedAt: row.submitted_at,
    stage: row.stage,
    answers: row.answers,
    audio: row.audio,
    photo: row.photo,
    gps: row.gps,
    fpicConsent: row.fpic_consent,
    sha256Hash: row.sha256_hash,
    verifiedIntegrity: row.verified_integrity,
    riskTriage: row.risk_triage,
    escrowTransactionId: row.escrow_transaction_id,
  };
}

function mapEscrowRow(row: DbEscrowRow): EscrowTransaction {
  return {
    id: row.id,
    projectId: row.project_id,
    sampleId: row.sample_id,
    regionId: row.region_id,
    sponsorOrg: row.sponsor_org,
    collectorId: row.collector_id,
    verifierId: row.verifier_id,
    baseCurrency: row.base_currency,
    grossAmountUsd: Number(row.gross_amount_usd),
    platformFeeUsd: Number(row.platform_fee_usd),
    verifierStipendUsd: Number(row.verifier_stipend_usd),
    netCollectorPayoutUsd: Number(row.net_collector_payout_usd),
    localCurrency: row.local_currency,
    fxRatePerUsd: Number(row.fx_rate_per_usd),
    netCollectorPayoutLocal: Number(row.net_collector_payout_local),
    status: row.status,
    createdAt: row.created_at,
    settledAt: row.settled_at ?? undefined,
    ledgerHash: row.ledger_hash,
  };
}

export async function fetchWorkspaceFromSupabase(): Promise<{
  projects: Project[];
  samples: EvidenceSample[];
  escrow: EscrowTransaction[];
} | null> {
  if (!isSupabaseConfigured()) return null;
  try {
    const [pRes, sRes, eRes] = await Promise.all([
      fetch(`${SUPABASE_URL}/rest/v1/projects?select=*&order=updated_at.desc`, {
        headers: getHeaders("return=representation"),
        cache: "no-store",
      }),
      fetch(
        `${SUPABASE_URL}/rest/v1/evidence_samples?select=*&order=submitted_at.desc`,
        {
          headers: getHeaders("return=representation"),
          cache: "no-store",
        }
      ),
      fetch(
        `${SUPABASE_URL}/rest/v1/escrow_transactions?select=*&order=created_at.desc`,
        {
          headers: getHeaders("return=representation"),
          cache: "no-store",
        }
      ),
    ]);

    if (!pRes.ok || !sRes.ok || !eRes.ok) return null;

    const pRows = (await pRes.json()) as DbProjectRow[];
    const sRows = (await sRes.json()) as DbSampleRow[];
    const eRows = (await eRes.json()) as DbEscrowRow[];

    return {
      projects: pRows.map(mapProjectRow),
      samples: sRows.map(mapSampleRow),
      escrow: eRows.map(mapEscrowRow),
    };
  } catch {
    return null;
  }
}

export async function syncProjectToSupabase(project: Project): Promise<boolean> {
  if (!isSupabaseConfigured()) return false;
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/projects`, {
      method: "POST",
      headers: getHeaders("resolution=merge-duplicates,return=minimal"),
      body: JSON.stringify({
        id: project.id,
        code: project.code,
        title: project.title,
        sponsor_org: project.sponsorOrg,
        sponsor_hub_id: project.sponsorHubId,
        region_id: project.regionId,
        category: project.category,
        status: project.status,
        target_samples: project.targetSamples,
        verified_samples: project.verifiedSamples,
        pending_samples: project.pendingSamples,
        flagged_samples: project.flaggedSamples,
        escrow_budget_usd: project.escrowBudgetUsd,
        escrow_released_usd: project.escrowReleasedUsd,
        local_currency: project.localCurrency,
        unit_payout_usd: project.unitPayoutUsd,
        unit_payout_local: project.unitPayoutLocal,
        verifier_stipend_usd: project.verifierStipendUsd,
        summary: project.summary,
        protocol: project.protocol,
        updated_at: project.updatedAt,
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function syncSampleToSupabase(
  sample: EvidenceSample
): Promise<boolean> {
  if (!isSupabaseConfigured()) return false;
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/evidence_samples`, {
      method: "POST",
      headers: getHeaders("resolution=merge-duplicates,return=minimal"),
      body: JSON.stringify({
        id: sample.id,
        project_id: sample.projectId,
        region_id: sample.regionId,
        collector_id: sample.collectorId,
        collector_handle: sample.collectorHandle,
        verifier_id: sample.verifierId ?? null,
        verifier_handle: sample.verifierHandle ?? null,
        submitted_at: sample.submittedAt,
        stage: sample.stage,
        answers: sample.answers,
        audio: sample.audio,
        photo: sample.photo,
        gps: sample.gps,
        fpic_consent: sample.fpicConsent,
        sha256_hash: sample.sha256Hash,
        verified_integrity: sample.verifiedIntegrity,
        risk_triage: sample.riskTriage,
        escrow_transaction_id: sample.escrowTransactionId,
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function syncEscrowToSupabase(
  tx: EscrowTransaction
): Promise<boolean> {
  if (!isSupabaseConfigured()) return false;
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/escrow_transactions`, {
      method: "POST",
      headers: getHeaders("resolution=merge-duplicates,return=minimal"),
      body: JSON.stringify({
        id: tx.id,
        project_id: tx.projectId,
        sample_id: tx.sampleId,
        region_id: tx.regionId,
        sponsor_org: tx.sponsorOrg,
        collector_id: tx.collectorId,
        verifier_id: tx.verifierId,
        base_currency: tx.baseCurrency,
        gross_amount_usd: tx.grossAmountUsd,
        platform_fee_usd: tx.platformFeeUsd,
        verifier_stipend_usd: tx.verifierStipendUsd,
        net_collector_payout_usd: tx.netCollectorPayoutUsd,
        local_currency: tx.localCurrency,
        fx_rate_per_usd: tx.fxRatePerUsd,
        net_collector_payout_local: tx.netCollectorPayoutLocal,
        status: tx.status,
        created_at: tx.createdAt,
        settled_at: tx.settledAt ?? null,
        ledger_hash: tx.ledgerHash,
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}
