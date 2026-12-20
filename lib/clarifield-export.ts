import { getRegionById } from "@/lib/clarifield-seed";
import type {
  EscrowTransaction,
  EvidenceSample,
  Project,
} from "@/lib/clarifield-types";

function csvEscape(value: string | number | boolean | undefined): string {
  const str = String(value ?? "");
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function getVarKey(
  varName: string | undefined,
  questionCode: string
): string {
  const clean = (varName || questionCode)
    .toLowerCase()
    .replace(/[^a-z0-9_]+/g, "_")
    .replace(/^_+|_+$/g, "");
  return clean || "q_value";
}

/**
 * Wide-format research dataset CSV (Stata / R / SPSS / Excel ready):
 * Automatically flattens each survey variable (`varName`) into its own column
 * alongside cryptographic provenance, spatial accuracy, rubric score, and escrow.
 */
export function buildSamplesCsv(
  samples: EvidenceSample[],
  projects: Project[],
  escrow: EscrowTransaction[]
): string {
  const dynamicVarSet = new Set<string>();
  samples.forEach((s) => {
    s.answers.forEach((a) => {
      dynamicVarSet.add(getVarKey(a.varName, a.questionCode));
    });
  });
  const dynamicVars = Array.from(dynamicVarSet);

  const staticHeaders = [
    "sample_id",
    "project_code",
    "corridor",
    "country",
    "respondent_code",
    "respondent_stratum",
    "stage",
    "rubric_quality_pct",
    "risk_level",
    "risk_score",
    "collector_id",
    "verifier_id",
    "language",
    "semantic_match_pct",
    ...dynamicVars.map((v) => `var_${v}`),
    "audio_duration_s",
    "audio_source",
    "audio_transcript",
    "photo_file",
    "photo_sha256",
    "gps_lat",
    "gps_lng",
    "gps_accuracy_m",
    "gps_offset_m",
    "geofence_status",
    "fpic_method",
    "fpic_witness",
    "honeypot_status",
    "velocity_kmh",
    "remediation_note",
    "escrow_id",
    "escrow_status",
    "payout_local",
    "currency",
    "payout_usd",
    "packet_sha256",
    "submitted_at",
  ];

  const rows = samples.map((s) => {
    const project = projects.find((p) => p.id === s.projectId);
    const region = getRegionById(s.regionId);
    const tx = escrow.find(
      (item) => item.id === s.escrowTransactionId || item.sampleId === s.id
    );
    const answerMap = new Map<string, string>();
    s.answers.forEach((a) => {
      answerMap.set(
        getVarKey(a.varName, a.questionCode),
        a.numericValue !== undefined ? String(a.numericValue) : a.response
      );
    });

    return [
      s.id,
      project?.code ?? s.projectId,
      region.name,
      region.country,
      s.riskTriage.respondentCode ?? "",
      s.riskTriage.respondentStratum ?? "",
      s.stage,
      s.riskTriage.verifierRubric?.totalPercent ?? "",
      s.riskTriage.riskLevel,
      s.riskTriage.riskScore,
      s.collectorId,
      s.verifierId ?? "",
      s.audio.language,
      s.riskTriage.semanticConsistencyPercent,
      ...dynamicVars.map((v) => answerMap.get(v) ?? ""),
      s.audio.durationSeconds,
      s.audio.source ?? "LIVE_MIC",
      s.audio.transcriptSnippet,
      s.photo.fileName ?? s.photo.subjectLabel,
      s.photo.fileSha256 ?? "",
      s.gps.lat,
      s.gps.lng,
      s.gps.accuracyMeters,
      s.gps.distanceFromCenterMeters ?? "",
      s.gps.geofenceStatus,
      s.fpicConsent.method,
      s.fpicConsent.witnessToken,
      s.riskTriage.honeypot.status,
      s.riskTriage.antiCollusion.gpsVelocityKmh,
      s.riskTriage.remediationNote ?? "",
      tx?.id ?? s.escrowTransactionId,
      tx?.status ?? "UNKNOWN",
      tx?.netCollectorPayoutLocal ?? "",
      tx?.localCurrency ?? region.localCurrency,
      tx?.netCollectorPayoutUsd ?? "",
      s.sha256Hash,
      s.submittedAt,
    ]
      .map(csvEscape)
      .join(",");
  });

  // UTF-8 BOM ensures Excel opens Vietnamese & accented scripts cleanly
  return "\uFEFF" + [staticHeaders.join(","), ...rows].join("\r\n");
}

export function buildCodebookMarkdown(projects: Project[]): string {
  const lines: string[] = [
    "# Clarifield Research Methodology & Variable Codebook",
    "",
    `Generated: ${new Date().toISOString()}`,
    `Active Protocols Documented: ${projects.length}`,
    "",
  ];

  if (projects.length === 0) {
    lines.push("No studies have been published in this workspace yet.");
    return lines.join("\n");
  }

  projects.forEach((p) => {
    const region = getRegionById(p.regionId);
    const sd = p.protocol.samplingDesign;
    lines.push(`## ${p.code} — ${p.title}`);
    lines.push("");
    lines.push(`- **Sponsor Organization:** ${p.sponsorOrg}`);
    lines.push(`- **Corridor:** ${region.name}, ${region.country} (${p.localCurrency})`);
    lines.push(`- **Domain:** ${p.category}`);
    lines.push(`- **Status:** ${p.status}`);
    lines.push(`- **Target Sample (N):** ${p.targetSamples} (Verified: ${p.verifiedSamples})`);
    lines.push(`- **Unit Scout Bounty:** $${p.unitPayoutUsd} USD (${p.unitPayoutLocal.toLocaleString("en-US")} ${p.localCurrency})`);
    lines.push(`- **Required Dialect:** ${p.protocol.requiredDialect ?? region.languages[0]}`);
    lines.push(`- **Geofence Radius:** ${p.protocol.gpsGeofenceRadiusMeters} m`);
    lines.push(`- **Min Audio Proof:** ${p.protocol.minAudioSeconds} s`);
    lines.push(`- **Honeypot Control Rate:** ${p.protocol.honeypotRatePercent}%`);
    if (sd) {
      lines.push(`- **IRB / Ethics Reference:** ${sd.irbProtocolCode || "N/A"}`);
      lines.push(`- **Sampling Method:** ${sd.method}`);
      lines.push(`- **Strata & Quotas:** ${sd.strataQuotas}`);
      lines.push(`- **Inclusion Criteria:** ${sd.inclusionCriteria}`);
      lines.push(`- **Exclusion Criteria:** ${sd.exclusionCriteria}`);
      lines.push(`- **FPIC Consent Script:** "${sd.fpicConsentScript}"`);
    }
    lines.push("");
    lines.push("### Variable Dictionary");
    lines.push("");
    lines.push("| Variable (`varName`) | Type | Prompt | Validation / Options | Required Proof | Control |");
    lines.push("| :--- | :--- | :--- | :--- | :--- | :--- |");
    (p.protocol.modularQuestions ?? []).forEach((q) => {
      const bounds =
        q.inputType === "NUMERIC"
          ? `${q.minVal ?? "–"} to ${q.maxVal ?? "–"} ${q.unit ?? ""}`.trim()
          : q.options?.join(" / ") ?? "Free text / dialect";
      const control = q.isHoneypotControl
        ? `Honeypot (Expect: ${q.expectedHoneypotAnswer ?? "benchmark"})`
        : "Standard";
      lines.push(
        `| \`${q.varName || q.id}\` | ${q.inputType} | ${q.prompt.replace(/\|/g, "/")} | ${bounds.replace(/\|/g, "/")} | ${q.evidenceRequired.join(", ") || "none"} | ${control} |`
      );
    });
    lines.push("");
  });

  return lines.join("\n");
}

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadSamplesCsv(
  samples: EvidenceSample[],
  projects: Project[],
  escrow: EscrowTransaction[],
  filename = "clarifield-wide-dataset.csv"
): void {
  const csv = buildSamplesCsv(samples, projects, escrow);
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  triggerDownload(blob, filename);
}

export function downloadCodebookMarkdown(
  projects: Project[],
  filename = "clarifield-codebook-methodology.md"
): void {
  const md = buildCodebookMarkdown(projects);
  const blob = new Blob([md], { type: "text/markdown;charset=utf-8;" });
  triggerDownload(blob, filename);
}

/* Pure TypeScript PKZIP builder (Store method 0 + CRC32 — zero external deps) */
const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(bytes: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

interface ZipEntry {
  name: string;
  data: Uint8Array;
}

function createZipBlob(entries: ZipEntry[]): Blob {
  const encoder = new TextEncoder();
  const localParts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBytes = encoder.encode(entry.name);
    const data = entry.data;
    const checksum = crc32(data);

    const localHeader = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(localHeader.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0x0800, true);
    lv.setUint16(8, 0, true);
    lv.setUint16(10, 0, true);
    lv.setUint16(12, 0x5421, true);
    lv.setUint32(14, checksum, true);
    lv.setUint32(18, data.length, true);
    lv.setUint32(22, data.length, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);
    localHeader.set(nameBytes, 30);

    localParts.push(localHeader, data);

    const centralHeader = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(centralHeader.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, 0, true);
    cv.setUint16(14, 0x5421, true);
    cv.setUint32(16, checksum, true);
    cv.setUint32(20, data.length, true);
    cv.setUint32(24, data.length, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    centralHeader.set(nameBytes, 46);

    centralParts.push(centralHeader);
    offset += localHeader.length + data.length;
  }

  const centralSize = centralParts.reduce((acc, p) => acc + p.length, 0);
  const endRecord = new Uint8Array(22);
  const ev = new DataView(endRecord.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, entries.length, true);
  ev.setUint16(10, entries.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  const totalSize = offset + centralSize + endRecord.length;
  const output = new Uint8Array(totalSize);
  let cursor = 0;
  for (const part of [...localParts, ...centralParts, endRecord]) {
    output.set(part, cursor);
    cursor += part.length;
  }

  return new Blob([output], { type: "application/zip" });
}

export function downloadEvidenceBundleZip(
  samples: EvidenceSample[],
  projects: Project[],
  escrow: EscrowTransaction[],
  filename = "clarifield-evidence-bundle.zip"
): void {
  const encoder = new TextEncoder();
  const csv = buildSamplesCsv(samples, projects, escrow);
  const codebookMd = buildCodebookMarkdown(projects);

  const manifest = {
    bundle: "Clarifield Audit-Ready Field Evidence Pack",
    generatedAt: new Date().toISOString(),
    studyCount: projects.length,
    packetCount: samples.length,
    certifiedCount: samples.filter((s) => s.stage === "CERTIFIED").length,
    recollectionRequestedCount: samples.filter(
      (s) => s.stage === "RECOLLECTION_REQUESTED"
    ).length,
    quarantinedCount: samples.filter((s) => s.stage === "QUARANTINED").length,
    checksums: samples.map((s) => ({
      sampleId: s.id,
      stage: s.stage,
      rubricQualityPercent: s.riskTriage.verifierRubric?.totalPercent ?? null,
      riskScore: s.riskTriage.riskScore,
      packetSha256: s.sha256Hash,
      photoSha256: s.photo.fileSha256 ?? null,
    })),
  };

  const summaryMd = [
    "# Clarifield Field Evidence Bundle",
    "",
    `- Generated: ${manifest.generatedAt}`,
    `- Studies documented: ${manifest.studyCount}`,
    `- Total field packets: ${manifest.packetCount}`,
    `- Certified & paid: ${manifest.certifiedCount}`,
    `- Re-collection requested: ${manifest.recollectionRequestedCount}`,
    `- Quarantined / Held: ${manifest.quarantinedCount}`,
    "",
    "## Included Files",
    "- `dataset.csv` — Wide-format UTF-8 BOM dataset (`var_*` columns ready for Stata/R/Excel)",
    "- `codebook-methodology.md` — Sampling design, inclusion/exclusion rules, FPIC script & variable dictionary",
    "- `manifest-sha256.json` — Cryptographic checksum & rubric registry",
    "- `packets/<SAMPLE_ID>.json` — Complete 6-artifact proof & escrow records",
  ].join("\n");

  const entries: ZipEntry[] = [
    { name: "dataset.csv", data: encoder.encode(csv) },
    { name: "codebook-methodology.md", data: encoder.encode(codebookMd) },
    {
      name: "manifest-sha256.json",
      data: encoder.encode(JSON.stringify(manifest, null, 2)),
    },
    { name: "verification-summary.md", data: encoder.encode(summaryMd) },
    ...samples.map((s) => ({
      name: `packets/${s.id}.json`,
      data: encoder.encode(
        JSON.stringify(
          {
            sample: {
              ...s,
              // Keep JSON lean by excluding huge raw base64 preview if present; hash remains verifiable
              photo: { ...s.photo, dataUrl: s.photo.dataUrl ? "[embedded-image-omitted-see-sha256]" : undefined },
              audio: { ...s.audio, audioDataUrl: s.audio.audioDataUrl ? "[embedded-audio-omitted]" : undefined },
            },
            escrow:
              escrow.find(
                (tx) => tx.id === s.escrowTransactionId || tx.sampleId === s.id
              ) ?? null,
          },
          null,
          2
        )
      ),
    })),
  ];

  const blob = createZipBlob(entries);
  triggerDownload(blob, filename);
}
