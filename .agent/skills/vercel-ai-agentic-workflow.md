---
name: vercel-ai-agentic-workflow
description: Vercel AI SDK (ai v7, @ai-sdk/google, @ai-sdk/react, zod) multi-step agentic workflow at app/api/agent/route.ts, Contextual Right-Hand Streaming Drawer, 3 domain tools, Smart Fallback simulation, and Interactive Generative UI Cards.
---

# Vercel AI SDK Agentic Workflow & Generative UI

## 1. Endpoint & Multi-Step Architecture (`app/api/agent/route.ts`)

- **SDK Stack:** `ai` (v7), `@ai-sdk/google`, `@ai-sdk/react` (`useChat`), and `zod` (v4).
- **Live Model Mode (when `process.env.GOOGLE_GENERATIVE_AI_API_KEY` is configured):**
  - Use `streamText` with `google('gemini-2.5-flash')`, role-aware system prompt (receiving current active Clarifield role & selected packet/campaign context), and `await convertToModelMessages(messages)`.
  - Enable multi-step agentic execution via `stopWhen: stepCountIs(5)` (the AI SDK v5+/v7 equivalent of `maxSteps`), allowing the agent to chain verification → risk audit → escrow payout calculation in a single user turn.
  - Return `result.toUIMessageStreamResponse()`.
- **Tool Definitions (`zod` `inputSchema`):** Every tool MUST be defined with `tool({ description, inputSchema: z.object(...), execute })` and return a strongly typed, deterministic JSON artifact that maps 1:1 to a Generative UI Card.

## 2. Three Core Clarifield Agent Tools

1. **`verifyEvidenceChain`**
   - **Purpose:** Cryptographically inspect an Evidence Packet (`packetId`).
   - **Verified Fields:** `sha256Hash` match & tamper status, `gps` coordinates + geofence polygon status (`INSIDE` / `BORDERLINE` / `OUTSIDE`) + accuracy meters, `fpicConsent` (method, language, timestamp, witness), audio/photo attachment integrity.
   - **Generative UI Card:** *Evidence Chain Verification Card* — monospace SHA-256 checksum badge, GPS coordinate block, FPIC consent stamp, and per-artifact pass/fail checklist.

2. **`runRiskAudit`**
   - **Purpose:** Execute Clarifield's Risk-Adaptive Validation funnel (`AI Pre-Audit -> Risk Tier -> Anti-Collusion -> Honeypot Trap`) on a packet or batch.
   - **Output Fields:** `riskScore` (`0–100`), `riskTier` (`LOW` | `MEDIUM` | `HIGH`), `aiPreAuditSummary`, `antiCollusion` (IP subnet overlap, GPS velocity anomaly, device fingerprint check), `honeypotStatus` (`PASSED` | `FLAGGED` | `NOT_EMBEDDED`), and recommended verifier action.
   - **Generative UI Card:** *Risk Audit & Forensic Report Card* — risk score gauge/pill, Honeypot Trap verdict, Anti-Collusion telemetry grid, and one-click action buttons ("Escalate to Dual-Verifier", "Mark Safe").

3. **`calculateEscrowPayout`**
   - **Purpose:** Compute transparent Multi-Currency Escrow disbursement for a verified packet or campaign milestone.
   - **Output Fields:** `escrowId`, `packetId`, `baseCurrency` (`USD`/`EUR`), `grossAmount`, `targetCurrency` (`KES`/`VND`/`COP`/`IDR`/`GHS`), `fxRate`, `platformFee`, `verifierStipend`, `netCollectorPayout`, and `status` (`READY_TO_RELEASE` | `HELD_FOR_AUDIT` | `RELEASED`).
   - **Generative UI Card:** *Interactive Escrow Release Card* — crisp `JetBrains Mono` ledger table (`tabular-nums`) with direct interactive action buttons (**`Release Escrow Now`** / **`Hold for Review`**) that mutate the shared Workspace Escrow state immediately and confirm settlement inline.

## 3. Smart Fallback Simulation (Zero-API-Key Resilience — MANDATORY)

If `process.env.GOOGLE_GENERATIVE_AI_API_KEY` is missing, empty, or returns an authentication error, `app/api/agent/route.ts` **MUST automatically switch to Smart Fallback Streaming Mode** without throwing an unhandled 500 error:

- **Identical Wire Protocol:** Use `createUIMessageStream` + `createUIMessageStreamResponse` to emit real streamed chunks with realistic pacing (`60–140ms` deltas):
  1. Emit step-by-step agent reasoning (`reasoning-start` / `reasoning-delta` / `reasoning-end`) explaining why each tool is selected.
  2. Execute the exact same deterministic TypeScript `verifyEvidenceChain`, `runRiskAudit`, and `calculateEscrowPayout` functions and emit their tool input/output UI chunks.
  3. Stream a concise, role-tailored executive summary (`text-start` / `text-delta` / `text-end`).
- **Transparent Mode Indicator:** Surface a subtle monospace badge inside the Drawer header (`LIVE · GEMINI 2.5` vs `SIMULATED AGENT · LOCAL ENGINE`) so evaluators always know which execution engine is active while getting the full interactive Generative UI experience either way.

## 4. Contextual Right-Hand Streaming Drawer UX

- **Layout:** Slide-over Contextual Drawer anchored to the right edge of the Workspace (`w-full sm:w-[440px] lg:w-[480px]`), cleanly styled in Ivory/Slate/Emerald (never generic dark purple).
- **Context Awareness:** Automatically receives the user's active role (`Research Organization` | `Field Collector` | `Data Verifier`) and currently inspected Evidence Packet or Campaign ID, surfacing 3 one-click contextual starter prompts (e.g., *"Verify SHA-256 & FPIC for PKT-8841"*, *"Run Anti-Collusion & Honeypot audit"*, *"Calculate & release KES Escrow payout"*).
- **Visible Step-by-Step Reasoning:** Render an expandable/live monospace "Agent Reasoning Trace" accordion above or between tool cards showing each step (`Step 1: Inspecting SHA-256 digest...`, `Step 2: Cross-checking GPS velocity & Honeypot control...`, `Step 3: Computing FX-locked Escrow disbursement...`).
- **Interactive Generative UI Cards:** Tool outputs MUST NEVER render as raw JSON dumps. Every tool call renders its dedicated interactive React Card inline inside the chat stream with working state-synced buttons.
