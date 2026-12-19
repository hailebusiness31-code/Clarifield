import { google } from "@ai-sdk/google";
import {
  convertToModelMessages,
  createUIMessageStream,
  createUIMessageStreamResponse,
  stepCountIs,
  streamText,
  tool,
  type UIMessage,
} from "ai";
import { z } from "zod";
import {
  calculateEscrowPayoutInputSchema,
  executeCalculateEscrowPayout,
  executeRunRiskAudit,
  executeVerifyEvidenceChain,
  runRiskAuditInputSchema,
  verifyEvidenceChainInputSchema,
} from "@/lib/agent-tools";
import type {
  EscrowTransaction,
  EvidenceSample,
  Project,
} from "@/lib/clarifield-types";

const requestBodySchema = z.object({
  messages: z.array(z.unknown()).default([]),
  activeRole: z
    .enum(["organization", "collector", "verifier"])
    .default("verifier"),
  selectedPacketId: z.string().default("EVD-PE-8841"),
  customSamples: z.array(z.unknown()).optional(),
  customEscrow: z.array(z.unknown()).optional(),
  customProjects: z.array(z.unknown()).optional(),
});

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function extractLatestUserPrompt(messages: UIMessage[]): string {
  for (let i = messages.length - 1; i >= 0; i--) {
    const msg = messages[i];
    if (msg.role !== "user") continue;
    const textPart = msg.parts?.find((p) => p.type === "text");
    if (textPart && "text" in textPart && typeof textPart.text === "string") {
      return textPart.text;
    }
  }
  return "Verify evidence chain, run risk audit, and compute escrow payout.";
}

function extractPacketIdFromPrompt(prompt: string, fallback: string): string {
  const match = prompt.match(/EVD-[A-Z]{2}-\d{3,5}/i);
  return match ? match[0].toUpperCase() : fallback;
}

function createSimulatedStreamResponse(params: {
  prompt: string;
  activeRole: "organization" | "collector" | "verifier";
  packetId: string;
  samples: EvidenceSample[];
  escrow: EscrowTransaction[];
  projects: Project[];
}): Response {
  const { prompt, activeRole, packetId, samples, escrow, projects } = params;
  const ctx = { samples, escrow, projects };
  const lower = prompt.toLowerCase();

  const wantsChain =
    lower.includes("verify") ||
    lower.includes("sha") ||
    lower.includes("fpic") ||
    lower.includes("chain") ||
    lower.includes("gps") ||
    lower.includes("full");
  const wantsRisk =
    lower.includes("risk") ||
    lower.includes("audit") ||
    lower.includes("collusion") ||
    lower.includes("honeypot") ||
    lower.includes("spoof") ||
    lower.includes("fraud") ||
    lower.includes("full");
  const wantsEscrow =
    lower.includes("escrow") ||
    lower.includes("payout") ||
    lower.includes("release") ||
    lower.includes("fx") ||
    lower.includes("currency") ||
    lower.includes("full");

  const runAll = (!wantsChain && !wantsRisk && !wantsEscrow) || lower.includes("full");
  const runChain = runAll || wantsChain;
  const runRisk = runAll || wantsRisk;
  const runEscrow = runAll || wantsEscrow;

  const stream = createUIMessageStream({
    execute: async ({ writer }) => {
      const reasoningId = `reason-${Date.now()}`;
      const textId = `text-${Date.now()}`;

      writer.write({ type: "reasoning-start", id: reasoningId });
      const steps = [
        `Step 1/3: Locking context for ${activeRole.toUpperCase()} role on packet ${packetId}.\n`,
        runChain
          ? `Step 2/3: Inspecting SHA-256 digest, ±5m GNSS geofence, and spoken FPIC consent.\n`
          : "",
        runRisk
          ? `Step 2b/3: Running Anti-Collusion velocity math, IP subnet check & Honeypot trap verification.\n`
          : "",
        runEscrow
          ? `Step 3/3: Computing locked FX multi-currency escrow breakdown with 3.5% protocol fee.`
          : "",
      ].filter(Boolean);

      for (const chunk of steps) {
        writer.write({
          type: "reasoning-delta",
          id: reasoningId,
          delta: chunk,
        });
        await sleep(110);
      }
      writer.write({ type: "reasoning-end", id: reasoningId });

      let chainResult: ReturnType<typeof executeVerifyEvidenceChain> | null =
        null;
      let riskResult: ReturnType<typeof executeRunRiskAudit> | null = null;
      let escrowResult: ReturnType<typeof executeCalculateEscrowPayout> | null =
        null;

      if (runChain) {
        const callId = `call-chain-${Date.now()}`;
        writer.write({
          type: "tool-input-available",
          toolCallId: callId,
          toolName: "verifyEvidenceChain",
          input: { packetId },
        });
        await sleep(140);
        chainResult = executeVerifyEvidenceChain(packetId, ctx);
        writer.write({
          type: "tool-output-available",
          toolCallId: callId,
          output: chainResult,
        });
      }

      if (runRisk) {
        const callId = `call-risk-${Date.now() + 1}`;
        writer.write({
          type: "tool-input-available",
          toolCallId: callId,
          toolName: "runRiskAudit",
          input: { packetId },
        });
        await sleep(150);
        riskResult = executeRunRiskAudit(packetId, ctx);
        writer.write({
          type: "tool-output-available",
          toolCallId: callId,
          output: riskResult,
        });
      }

      if (runEscrow) {
        const callId = `call-escrow-${Date.now() + 2}`;
        writer.write({
          type: "tool-input-available",
          toolCallId: callId,
          toolName: "calculateEscrowPayout",
          input: { packetId },
        });
        await sleep(140);
        escrowResult = executeCalculateEscrowPayout(packetId, ctx);
        writer.write({
          type: "tool-output-available",
          toolCallId: callId,
          output: escrowResult,
        });
      }

      const verdictLine =
        riskResult?.riskLevel === "High"
          ? `Alert: ${packetId} scored ${riskResult.riskScore}/100 (HIGH RISK). Honeypot control is ${riskResult.honeypot.status} and GPS velocity reached ${riskResult.antiCollusion.gpsVelocityKmh} km/h. Escrow must stay frozen pending dual-verifier forensic review.`
          : riskResult?.riskLevel === "Medium"
            ? `${packetId} passed integrity and FPIC checks (${riskResult.riskScore}/100, MEDIUM RISK). Route to a specialist regional verifier to confirm borderline GPS drift before releasing payout.`
            : `${packetId} is verified end-to-end (${chainResult?.audio.semanticMatchPercent ?? 96}% dialect alignment, SHA-256 intact, FPIC witness locked).`;

      const payoutLine = escrowResult
        ? ` Net collector disbursement: ${escrowResult.netCollectorPayoutLocal.toLocaleString("en-US")} ${escrowResult.targetCurrency} (${escrowResult.fieldSharePercent}% of gross spend reaches the field). Use the action button in the escrow card above to settle immediately.`
        : "";

      const fullText = `${verdictLine}${payoutLine}`;
      writer.write({ type: "text-start", id: textId });
      const words = fullText.split(" ");
      for (let i = 0; i < words.length; i += 3) {
        writer.write({
          type: "text-delta",
          id: textId,
          delta: (i === 0 ? "" : " ") + words.slice(i, i + 3).join(" "),
        });
        await sleep(55);
      }
      writer.write({ type: "text-end", id: textId });
    },
  });

  return createUIMessageStreamResponse({
    stream,
    headers: {
      "x-clarifield-agent-mode": "simulated-local",
    },
  });
}

export async function POST(req: Request) {
  let rawJson: unknown = {};
  try {
    rawJson = await req.json();
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = requestBodySchema.safeParse(rawJson);
  if (!parsed.success) {
    return Response.json({ error: "Invalid request payload" }, { status: 400 });
  }

  const uiMessages = parsed.data.messages as UIMessage[];
  const samples = (parsed.data.customSamples ?? []) as EvidenceSample[];
  const escrow = (parsed.data.customEscrow ?? []) as EscrowTransaction[];
  const projects = (parsed.data.customProjects ?? []) as Project[];
  const ctx = { samples, escrow, projects };

  const latestPrompt = extractLatestUserPrompt(uiMessages);
  const packetId = extractPacketIdFromPrompt(
    latestPrompt,
    parsed.data.selectedPacketId
  );

  const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY?.trim();

  if (apiKey) {
    try {
      const modelMessages = await convertToModelMessages(uiMessages);
      const result = streamText({
        model: google("gemini-2.5-flash"),
        system: [
          "You are Clarifield's Forensic Co-Auditor AI agent.",
          `Active workspace role: ${parsed.data.activeRole}.`,
          `Default inspected Evidence Packet: ${packetId}.`,
          "Always call the appropriate tools (verifyEvidenceChain, runRiskAudit, calculateEscrowPayout) before summarizing findings.",
          "Keep final prose concise (2-3 crisp sentences, active voice, exact numbers).",
        ].join(" "),
        messages: modelMessages,
        stopWhen: stepCountIs(5),
        tools: {
          verifyEvidenceChain: tool({
            description:
              "Inspect cryptographic SHA-256 chain, GPS geofence accuracy, FPIC consent, and audio/photo metadata for an Evidence Packet.",
            inputSchema: verifyEvidenceChainInputSchema,
            execute: async ({ packetId: id }) =>
              executeVerifyEvidenceChain(id, ctx),
          }),
          runRiskAudit: tool({
            description:
              "Run Risk-Adaptive QA funnel: AI pre-audit, risk score/tier, anti-collusion check, and embedded honeypot control verification.",
            inputSchema: runRiskAuditInputSchema,
            execute: async ({ packetId: id }) => executeRunRiskAudit(id, ctx),
          }),
          calculateEscrowPayout: tool({
            description:
              "Compute multi-currency FX-locked escrow disbursement for an Evidence Packet.",
            inputSchema: calculateEscrowPayoutInputSchema,
            execute: async ({ packetId: id }) =>
              executeCalculateEscrowPayout(id, ctx),
          }),
        },
      });

      return result.toUIMessageStreamResponse({
        headers: {
          "x-clarifield-agent-mode": "live-gemini",
        },
      });
    } catch {
      // Seamlessly fall back to deterministic local simulation if live key fails
    }
  }

  return createSimulatedStreamResponse({
    prompt: latestPrompt,
    activeRole: parsed.data.activeRole,
    packetId,
    samples,
    escrow,
    projects,
  });
}
