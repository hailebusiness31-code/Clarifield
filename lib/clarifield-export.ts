import { getProjectById, getRegionById } from "@/lib/clarifield-seed";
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

export function buildSamplesCsv(
  samples: EvidenceSample[],
  projects: Project[],
  escrow: EscrowTransaction[]
): string {
  const headers = [
    "sample_id",
    "project_code",
    "region",
    "country",
    "stage",
    "risk_level",
    "risk_score",
    "collector_id",
    "language",
    "semantic_match_pct",
    "answer_summary",
    "audio_transcript",
    "english_gloss",
    "photo_tag",
    "gps_lat",
    "gps_lng",
    "gps_accuracy_m",
    "geofence_status",
    "fpic_method",
    "fpic_witness",
    "honeypot_status",
    "velocity_kmh",
    "escrow_id",
    "escrow_status",
    "payout_local",
    "currency",
    "payout_usd",
    "sha256_hash",
    "submitted_at",
  ];

  const rows = samples.map((s) => {
    const project =
      projects.find((p) => p.id === s.projectId) ?? getProjectById(s.projectId);
    const region = getRegionById(s.regionId);
    const tx = escrow.find(
      (item) => item.id === s.escrowTransactionId || item.sampleId === s.id
    );
    return [
      s.id,
      project.code,
      region.name,
      region.country,
      s.stage,
      s.riskTriage.riskLevel,
      s.riskTriage.riskScore,
      s.collectorId,
      s.audio.language,
      s.riskTriage.semanticConsistencyPercent,
      s.answers.map((a) => `${a.questionCode}: ${a.response}`).join(" | "),
      s.audio.transcriptSnippet,
      s.audio.englishGloss,
      s.photo.visualVerificationTag,
      s.gps.lat,
      s.gps.lng,
      s.gps.accuracyMeters,
      s.gps.geofenceStatus,
      s.fpicConsent.method,
      s.fpicConsent.witnessToken,
      s.riskTriage.honeypot.status,
      s.riskTriage.antiCollusion.gpsVelocityKmh,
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
  return "\uFEFF" + [headers.join(","), ...rows].join("\r\n");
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
  filename = "clarifield-field-dataset.csv"
): void {
  const csv = buildSamplesCsv(samples, projects, escrow);
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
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

    // Local file header (30 bytes + name)
    const localHeader = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(localHeader.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0x0800, true); // UTF-8
    lv.setUint16(8, 0, true); // STORE (no compression)
    lv.setUint16(10, 0, true);
    lv.setUint16(12, 0x5521, true);
    lv.setUint32(14, checksum, true);
    lv.setUint32(18, data.length, true);
    lv.setUint32(22, data.length, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);
    localHeader.set(nameBytes, 30);

    localParts.push(localHeader, data);

    // Central directory header (46 bytes + name)
    const centralHeader = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(centralHeader.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, 0, true);
    cv.setUint16(14, 0x5521, true);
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

  const centralSize = centralParts.reduce((s, p) => s + p.length, 0);
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, entries.length, true);
  ev.setUint16(10, entries.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  const totalSize = offset + centralSize + eocd.length;
  const output = new Uint8Array(totalSize);
  let cursor = 0;
  for (const part of [...localParts, ...centralParts, eocd]) {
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

  const manifest = {
    bundle: "Clarifield Audit-Ready Field Evidence Pack",
    generatedAt: new Date().toISOString(),
    packetCount: samples.length,
    certifiedCount: samples.filter((s) => s.stage === "CERTIFIED").length,
    quarantinedCount: samples.filter((s) => s.stage === "QUARANTINED").length,
    checksums: samples.map((s) => ({
      sampleId: s.id,
      stage: s.stage,
      riskScore: s.riskTriage.riskScore,
      sha256: s.sha256Hash,
    })),
  };

  const summaryMd = [
    "# Clarifield Field Evidence Bundle",
    "",
    `- Generated: ${manifest.generatedAt}`,
    `- Total packets: ${manifest.packetCount}`,
    `- Certified: ${manifest.certifiedCount}`,
    `- Quarantined / Held: ${manifest.quarantinedCount}`,
    "",
    "## Included Files",
    "- `dataset.csv` — Tabular UTF-8 BOM export for Excel / Stata / R",
    "- `manifest-sha256.json` — Cryptographic checksum registry",
    "- `packets/<SAMPLE_ID>.json` — Complete 6-artifact proof records",
  ].join("\n");

  const entries: ZipEntry[] = [
    { name: "dataset.csv", data: encoder.encode(csv) },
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
            sample: s,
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
