---
name: clarifield-global-domain
description: Clarifield global domain model — 3-role architecture (Research Organization, Field Collector, Data Verifier), cryptographic Evidence Chain-of-Custody, Risk-Adaptive Validation pipeline, and Multi-Currency Escrow settlement.
---

# Clarifield Global Domain Architecture

**Mission:** Clarifield is *"The Global Trust Layer for Ground-Truth Field Data"* — connecting global research institutions, local field collectors, and independent data verifiers through cryptographic provenance, risk-adaptive QA, and automated multi-currency escrow.

## 1. Three-Role Global Ecosystem & Role Switcher

The Workspace navbar MUST include an always-accessible, tactile **Role Switcher** (`layoutId` animated active pill) allowing instant, frictionless switching between all 3 roles with role-contextual navigation, KPIs, and AI Agent prompts:

| Role | Persona Example | Primary Responsibilities | Key Workspace Modules |
| :--- | :--- | :--- | :--- |
| **1. Research Organization** | Global Health / Climate NGO (Geneva / Boston) | Create field data campaigns, define evidence protocols (FPIC, GPS geofence, audio/photo), fund & monitor multi-currency Escrow vaults, inspect verified datasets. | Campaign Builder, Escrow Vault Overview, Global Coverage & Yield Analytics, Verified Submissions Feed. |
| **2. Field Collector** | Local Field Enumerator (Nairobi / Mekong Delta / Bogotá) | Accept assigned field tasks, capture structured ground-truth responses, attach audio + geo-tagged photo + FPIC consent, generate client-side SHA-256 Evidence Packet, track local-currency payouts. | Assigned Field Missions, Evidence Capture & Hash Packager, Offline/Sync Queue, Earnings & Payout Ledger. |
| **3. Data Verifier** | Independent QA Auditor (Distributed Verification Network) | Triage AI pre-audited submissions by Risk Tier, inspect audio/photo/GPS/hash proofs, investigate Anti-Collusion & Honeypot flags, approve or reject to trigger Escrow release/clawback. | Risk-Adaptive Audit Queue, Evidence Chain Inspector, Anti-Collusion & Honeypot Telemetry, Escrow Settlement Actions. |

## 2. Cryptographic Evidence Chain-of-Custody

Every field submission is sealed as an immutable **Evidence Packet** (`EvidencePacket`) containing 6 mandatory artifacts:

1. **`answer`:** Structured survey/observation payload (JSON key-value responses + schema version).
2. **`audio`:** Ambient/interview voice clip metadata (duration, sample rate, waveform peaks, speech-to-text snippet, playable preview).
3. **`photo`:** Field photograph reference with EXIF capture timestamp and visual verification tag.
4. **`gps`:** `{ lat: number; lng: number; accuracyMeters: number; geofenceStatus: 'INSIDE' | 'BORDERLINE' | 'OUTSIDE'; capturedAt: string }`.
5. **`fpicConsent`:** Free, Prior, and Informed Consent record (`{ consented: boolean; method: 'VOICE_SIGNATURE' | 'DIGITAL_MARK'; language: string; timestamp: string; witnessId?: string }`).
6. **`sha256Hash`:** Deterministic SHA-256 digest sealing `(campaignId + collectorId + answer + audioDigest + photoDigest + gps + fpicConsent)` with `verifiedOnChain: boolean` / tamper status.

## 3. Risk-Adaptive Validation Pipeline

All incoming Evidence Packets traverse a 4-stage deterministic + AI-assisted QA funnel:

```
[Field Submission]
      │
      ▼
1. AI Pre-Audit (Completeness, Audio-Answer Semantic Match, EXIF/Hash Integrity)
      │
      ▼
2. Risk Classification
   ├── LOW RISK    (Score 0–24)  → Fast-Track Auto-Approval eligible
   ├── MEDIUM RISK (Score 25–64) → Single Independent Verifier review
   └── HIGH RISK   (Score 65–100)→ Dual-Verifier + Mandatory Forensic Audit
      │
      ▼
3. Anti-Collusion Check
   - IP subnet overlap across distinct collector IDs
   - GPS clustering / impossible travel velocity (km/h check)
   - Identical device fingerprint or near-duplicate answer cadence
      │
      ▼
4. Honeypot Trap Verification
   - Hidden control questions / synthetic benchmark prompts embedded in surveys
   - Failing a Honeypot immediately elevates risk to HIGH and freezes payout pending audit
```

## 4. Multi-Currency Escrow Settlement Engine

- **Supported Currencies:** `USD`, `EUR`, `KES` (Kenyan Shilling), `VND` (Vietnamese Dong), `COP` (Colombian Peso), `IDR` (Indonesian Rupiah), `GHS` (Ghanaian Cedi).
- **Escrow Lifecycle States:** `FUNDED` → `LOCKED_FOR_SUBMISSION` → `AUDIT_PENDING` → `RELEASED` | `DISPUTED` | `REFUNDED`.
- **Transparent Breakdown:** Every payout displays Gross Reward (base currency), FX Rate (locked snapshot), Platform Verification Fee (e.g., 3.5%), Verifier Stipend, and Net Collector Payout in local currency — rendered with `JetBrains Mono` and `tabular-nums`.
- **Actionable Determinism:** Approving an Evidence Packet in the Data Verifier role (or via the AI Agent's Escrow Payout Interactive Card) visibly transitions escrow funds from `LOCKED_FOR_SUBMISSION` to `RELEASED` across the shared client store so all 3 roles immediately reflect the updated ledger.
