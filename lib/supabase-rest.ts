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

export type SupabaseTableName =
  | "projects"
  | "evidence_samples"
  | "escrow_transactions"
  | "network";

export interface SupabaseSyncError {
  table: SupabaseTableName;
  status: number | null;
  code?: string;
  message: string;
  at: string;
}

export type FetchWorkspaceResult =
  | {
      ok: true;
      projects: Project[];
      samples: EvidenceSample[];
      escrow: EscrowTransaction[];
    }
  | {
      ok: false;
      error: SupabaseSyncError;
    };

export interface SyncWriteResult {
  ok: boolean;
  error?: SupabaseSyncError;
}

export function isSupabaseConfigured(): boolean {
  return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
}

/**
 * Checks whether a token is a standard 3-segment JWT (eyJ...).
 * Supabase `sb_publishable_...` keys are NOT JWTs and MUST NOT be sent
 * in `Authorization: Bearer <key>` or PostgREST rejects requests with HTTP 401.
 */
function isJwtToken(value: string): boolean {
  if (!value || value.startsWith("sb_")) return false;
  return /^[A-Za-z0-9\-_]+\.[A-Za-z0-9\-_]+\.[A-Za-z0-9\-_]+$/.test(value);
}

export function buildRestHeaders(options?: {
  prefer?: string;
  accessToken?: string | null;
}): HeadersInit {
  const headers: Record<string, string> = {
    apikey: SUPABASE_ANON_KEY,
    "Content-Type": "application/json",
  };
  if (options?.prefer) {
    headers.Prefer = options.prefer;
  }
  // Only attach Authorization: Bearer when we have a real session JWT token
  if (options?.accessToken && isJwtToken(options.accessToken)) {
    headers.Authorization = `Bearer ${options.accessToken}`;
  }
  return headers;
}

async function parsePostgrestError(
  table: SupabaseTableName,
  res: Response
): Promise<SupabaseSyncError> {
  let code: string | undefined;
  let detail = res.statusText || "Request rejected";
  try {
    const raw = await res.text();
    if (raw) {
      const parsed = JSON.parse(raw) as {
        code?: string;
        message?: string;
        details?: string;
        hint?: string;
      };
      if (parsed.code) code = parsed.code;
      const msg = parsed.message || parsed.details || parsed.hint;
      if (msg) detail = msg;
    }
  } catch {
    // Keep statusText fallback
  }

  const label = code ? `HTTP ${res.status} (${code})` : `HTTP ${res.status}`;
  return {
    table,
    status: res.status,
    code,
    message: `${label} on ${table}: ${detail}`,
    at: new Date().toISOString(),
  };
}

function makeNetworkError(
  table: SupabaseTableName,
  err: unknown
): SupabaseSyncError {
  const reason =
    err instanceof Error ? err.message : "Network connection failed";
  return {
    table,
    status: null,
    code: "NETWORK",
    message: `Network error on ${table}: ${reason}`,
    at: new Date().toISOString(),
  };
}

function sanitizeSampleAudioForRemote(sample: EvidenceSample): EvidenceSample {
  const rawAudioUrl = sample.audio.audioDataUrl;
  const shouldStrip =
    typeof rawAudioUrl === "string" &&
    (rawAudioUrl.startsWith("blob:") || rawAudioUrl.startsWith("data:audio/"));
  if (!shouldStrip) return sample;
  return {
    ...sample,
    audio: {
      ...sample.audio,
      audioDataUrl: undefined,
    },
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

export async function fetchWorkspaceFromSupabase(
  accessToken?: string | null
): Promise<FetchWorkspaceResult> {
  if (!isSupabaseConfigured()) {
    return {
      ok: false,
      error: {
        table: "network",
        status: null,
        code: "NOT_CONFIGURED",
        message: "Supabase environment variables are not configured.",
        at: new Date().toISOString(),
      },
    };
  }

  try {
    const headers = buildRestHeaders({
      prefer: "return=representation",
      accessToken,
    });

    const [pRes, sRes, eRes] = await Promise.all([
      fetch(`${SUPABASE_URL}/rest/v1/projects?select=*&order=updated_at.desc`, {
        headers,
        cache: "no-store",
      }),
      fetch(
        `${SUPABASE_URL}/rest/v1/evidence_samples?select=*&order=submitted_at.desc`,
        {
          headers,
          cache: "no-store",
        }
      ),
      fetch(
        `${SUPABASE_URL}/rest/v1/escrow_transactions?select=*&order=created_at.desc`,
        {
          headers,
          cache: "no-store",
        }
      ),
    ]);

    if (!pRes.ok) {
      return { ok: false, error: await parsePostgrestError("projects", pRes) };
    }
    if (!sRes.ok) {
      return {
        ok: false,
        error: await parsePostgrestError("evidence_samples", sRes),
      };
    }
    if (!eRes.ok) {
      return {
        ok: false,
        error: await parsePostgrestError("escrow_transactions", eRes),
      };
    }

    const pRows = (await pRes.json()) as DbProjectRow[];
    const sRows = (await sRes.json()) as DbSampleRow[];
    const eRows = (await eRes.json()) as DbEscrowRow[];

    return {
      ok: true,
      projects: pRows.map(mapProjectRow),
      samples: sRows.map(mapSampleRow),
      escrow: eRows.map(mapEscrowRow),
    };
  } catch (err) {
    return { ok: false, error: makeNetworkError("network", err) };
  }
}

export async function syncProjectToSupabase(
  project: Project,
  options?: { ignoreDuplicates?: boolean; accessToken?: string | null }
): Promise<SyncWriteResult> {
  if (!isSupabaseConfigured()) return { ok: false };
  try {
    const resolution = options?.ignoreDuplicates
      ? "resolution=ignore-duplicates"
      : "resolution=merge-duplicates";
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/projects?on_conflict=id`,
      {
        method: "POST",
        headers: buildRestHeaders({
          prefer: `${resolution},return=minimal`,
          accessToken: options?.accessToken,
        }),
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
      }
    );
    if (!res.ok) {
      return { ok: false, error: await parsePostgrestError("projects", res) };
    }
    return { ok: true };
  } catch (err) {
    return { ok: false, error: makeNetworkError("projects", err) };
  }
}

export async function syncSampleToSupabase(
  sample: EvidenceSample,
  options?: { ignoreDuplicates?: boolean; accessToken?: string | null }
): Promise<SyncWriteResult> {
  if (!isSupabaseConfigured()) return { ok: false };
  try {
    const clean = sanitizeSampleAudioForRemote(sample);
    const resolution = options?.ignoreDuplicates
      ? "resolution=ignore-duplicates"
      : "resolution=merge-duplicates";
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/evidence_samples?on_conflict=id`,
      {
        method: "POST",
        headers: buildRestHeaders({
          prefer: `${resolution},return=minimal`,
          accessToken: options?.accessToken,
        }),
        body: JSON.stringify({
          id: clean.id,
          project_id: clean.projectId,
          region_id: clean.regionId,
          collector_id: clean.collectorId,
          collector_handle: clean.collectorHandle,
          verifier_id: clean.verifierId ?? null,
          verifier_handle: clean.verifierHandle ?? null,
          submitted_at: clean.submittedAt,
          stage: clean.stage,
          answers: clean.answers,
          audio: clean.audio,
          photo: clean.photo,
          gps: clean.gps,
          fpic_consent: clean.fpicConsent,
          sha256_hash: clean.sha256Hash,
          verified_integrity: clean.verifiedIntegrity,
          risk_triage: clean.riskTriage,
          escrow_transaction_id: clean.escrowTransactionId,
        }),
      }
    );
    if (!res.ok) {
      return {
        ok: false,
        error: await parsePostgrestError("evidence_samples", res),
      };
    }
    return { ok: true };
  } catch (err) {
    return { ok: false, error: makeNetworkError("evidence_samples", err) };
  }
}

export async function syncEscrowToSupabase(
  tx: EscrowTransaction,
  options?: { ignoreDuplicates?: boolean; accessToken?: string | null }
): Promise<SyncWriteResult> {
  if (!isSupabaseConfigured()) return { ok: false };
  try {
    const resolution = options?.ignoreDuplicates
      ? "resolution=ignore-duplicates"
      : "resolution=merge-duplicates";
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/escrow_transactions?on_conflict=id`,
      {
        method: "POST",
        headers: buildRestHeaders({
          prefer: `${resolution},return=minimal`,
          accessToken: options?.accessToken,
        }),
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
      }
    );
    if (!res.ok) {
      return {
        ok: false,
        error: await parsePostgrestError("escrow_transactions", res),
      };
    }
    return { ok: true };
  } catch (err) {
    return { ok: false, error: makeNetworkError("escrow_transactions", err) };
  }
}
