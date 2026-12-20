import { google } from "@ai-sdk/google";
import { generateObject } from "ai";
import { z } from "zod";
import { getRegionById } from "@/lib/clarifield-seed";
import type {
  ModularSurveyQuestion,
  RegionId,
  SurveyBlueprint,
  UseCaseCategory,
} from "@/lib/clarifield-types";

const requestSchema = z.object({
  prompt: z.string().min(4).max(500),
  preferredRegionId: z
    .enum([
      "nam-tra-my-vietnam",
      "cusco-peru",
      "mekong-vietnam",
      "rift-valley-kenya",
      "assam-india",
      "oaxaca-mexico",
    ])
    .optional(),
  targetBudgetUsd: z.number().min(500).max(500000).optional(),
});

const questionSchema = z.object({
  id: z.string(),
  prompt: z.string(),
  inputType: z.enum(["SINGLE_CHOICE", "LIKERT_5", "NUMERIC", "OPEN_DIALECT"]),
  evidenceRequired: z.array(z.enum(["audio", "photo", "gps"])),
  options: z.array(z.string()).optional(),
  isHoneypotControl: z.boolean().optional(),
});

const blueprintSchema = z.object({
  title: z.string(),
  category: z.enum([
    "Academic/NGO M&E",
    "Low-Resource AI Datasets",
    "Climate/ESG MRV",
    "Emerging-Market Intelligence",
  ]),
  requiredDialect: z.string(),
  targetSamples: z.number().int().min(20).max(2000),
  unitPayoutUsd: z.number().min(8).max(80),
  gpsGeofenceRadiusMeters: z.number().int().min(15).max(500),
  minAudioSeconds: z.number().int().min(15).max(120),
  honeypotRatePercent: z.number().int().min(5).max(25),
  summary: z.string(),
  questions: z.array(questionSchema).min(3).max(6),
});

function buildSmartFallbackBlueprint(
  prompt: string,
  preferredRegionId?: RegionId,
  targetBudgetUsd?: number
): SurveyBlueprint {
  const lower = prompt.toLowerCase();

  let regionId: RegionId = preferredRegionId ?? "nam-tra-my-vietnam";
  if (!preferredRegionId) {
    if (lower.includes("mekong") || lower.includes("salinity") || lower.includes("mangrove") || lower.includes("cần thơ") || lower.includes("sóc trăng")) {
      regionId = "mekong-vietnam";
    } else if (lower.includes("cusco") || lower.includes("peru") || lower.includes("quechua") || lower.includes("potato")) {
      regionId = "cusco-peru";
    } else if (lower.includes("kenya") || lower.includes("swahili") || lower.includes("kalenjin") || lower.includes("maize")) {
      regionId = "rift-valley-kenya";
    } else if (lower.includes("india") || lower.includes("assam") || lower.includes("clinic") || lower.includes("health")) {
      regionId = "assam-india";
    } else if (lower.includes("mexico") || lower.includes("oaxaca") || lower.includes("price") || lower.includes("cold-chain")) {
      regionId = "oaxaca-mexico";
    }
  }

  const region = getRegionById(regionId);

  let category: UseCaseCategory = "Academic/NGO M&E";
  let title = `Field Ground-Truth Assessment: ${region.name}`;
  let questions: ModularSurveyQuestion[];

  if (lower.includes("quế") || lower.includes("cinnamon") || lower.includes("sâm") || lower.includes("ginseng") || lower.includes("sạt lở") || lower.includes("landslide") || lower.includes("trà my") || lower.includes("suối")) {
    category = "Academic/NGO M&E";
    title = `${region.name} Landslide Access, Cinnamon & Ginseng Resilience Study`;
    questions = [
      {
        id: "Q-AI-01",
        prompt: "Road & stream-crossing passability between commune center and hamlet (nóc)",
        inputType: "SINGLE_CHOICE",
        evidenceRequired: ["photo", "gps"],
        options: ["Motorbike passable", "Foot trail only (landslide)", "Cut off by swollen stream"],
      },
      {
        id: "Q-AI-02",
        prompt: "Post-harvest cinnamon / medicinal herb drying loss percentage this season",
        inputType: "NUMERIC",
        evidenceRequired: ["photo"],
      },
      {
        id: "Q-AI-03",
        prompt: "Household voice testimony on trader access & urgent infrastructure priority",
        inputType: "OPEN_DIALECT",
        evidenceRequired: ["audio", "gps"],
      },
      {
        id: "Q-AI-HP",
        prompt: "Control check: Verify stream crossing & market pickup status during heavy rain",
        inputType: "SINGLE_CHOICE",
        evidenceRequired: ["gps"],
        options: ["Regular refrigerated truck open", "Steep trail / blocked access", "Coastal ferry"],
        isHoneypotControl: true,
      },
    ];
  } else if (lower.includes("carbon") || lower.includes("mangrove") || lower.includes("salinity") || lower.includes("climate") || lower.includes("mrv")) {
    category = "Climate/ESG MRV";
    title = `${region.name} Carbon Biomass & Water Salinity MRV Protocol`;
    questions = [
      {
        id: "Q-AI-01",
        prompt: "Instrument water salinity or soil moisture reading inside quadrat plot",
        inputType: "NUMERIC",
        evidenceRequired: ["photo", "gps"],
      },
      {
        id: "Q-AI-02",
        prompt: "Canopy regeneration health rating (1 = sparse, 5 = dense intact)",
        inputType: "LIKERT_5",
        evidenceRequired: ["photo"],
      },
      {
        id: "Q-AI-03",
        prompt: "Local steward verbal description of seasonal tidal/rain shifts",
        inputType: "OPEN_DIALECT",
        evidenceRequired: ["audio"],
      },
      {
        id: "Q-AI-HP",
        prompt: "Control check: Confirm tidal phase & solar azimuth against station feed",
        inputType: "SINGLE_CHOICE",
        evidenceRequired: ["gps"],
        options: ["High tide morning", "Low tide dry season", "No water station"],
        isHoneypotControl: true,
      },
    ];
  } else if (lower.includes("voice") || lower.includes("ai") || lower.includes("language") || lower.includes("dialect") || lower.includes("speech") || lower.includes("ngôn ngữ")) {
    category = "Low-Resource AI Datasets";
    title = `${region.name} Ethical Native Dialect Voice & Reasoning Corpus`;
    questions = [
      {
        id: "Q-AI-01",
        prompt: "Record natural spoken Q&A describing local livelihood or farming practice (35s+)",
        inputType: "OPEN_DIALECT",
        evidenceRequired: ["audio", "gps"],
      },
      {
        id: "Q-AI-02",
        prompt: "Visual grounding frame of the referenced crop, tool, or landscape",
        inputType: "SINGLE_CHOICE",
        evidenceRequired: ["photo"],
        options: ["Outdoor field subject", "Household tool/craft", "Market display"],
      },
      {
        id: "Q-AI-03",
        prompt: "Speaker self-reported dialect fluency confidence (1–5)",
        inputType: "LIKERT_5",
        evidenceRequired: ["audio"],
      },
      {
        id: "Q-AI-HP",
        prompt: "Control check: Ambient outdoor acoustic SNR & speaker consent verification",
        inputType: "SINGLE_CHOICE",
        evidenceRequired: ["audio"],
        options: ["Clean human voice + FPIC", "Synthetic / TTS artifact", "Silent clip"],
        isHoneypotControl: true,
      },
    ];
  } else if (lower.includes("price") || lower.includes("market") || lower.includes("supply") || lower.includes("retail") || lower.includes("giá")) {
    category = "Emerging-Market Intelligence";
    title = `${region.name} Rural Price Dispersion & Cold-Chain Pulse`;
    questions = [
      {
        id: "Q-AI-01",
        prompt: "Observed local wholesale unit price in corridor currency",
        inputType: "NUMERIC",
        evidenceRequired: ["photo", "gps"],
      },
      {
        id: "Q-AI-02",
        prompt: "Cold-storage / transport reliability over the past 7 days",
        inputType: "LIKERT_5",
        evidenceRequired: ["photo"],
      },
      {
        id: "Q-AI-03",
        prompt: "Merchant interview on demand bottlenecks & delivery delays",
        inputType: "OPEN_DIALECT",
        evidenceRequired: ["audio"],
      },
      {
        id: "Q-AI-HP",
        prompt: "Control check: Confirm official weekly market day schedule",
        inputType: "SINGLE_CHOICE",
        evidenceRequired: ["gps"],
        options: ["Matches municipal calendar", "Off-day mismatch", "Unlisted"],
        isHoneypotControl: true,
      },
    ];
  } else {
    category = "Academic/NGO M&E";
    title = `${region.name}: ${prompt.trim().slice(0, 52)}${prompt.length > 52 ? "..." : ""}`;
    questions = [
      {
        id: "Q-AI-01",
        prompt: `Primary on-site observation for: ${prompt.trim().slice(0, 72)}`,
        inputType: "SINGLE_CHOICE",
        evidenceRequired: ["photo", "gps"],
        options: ["Verified on-site", "Partially observed", "Requires follow-up"],
      },
      {
        id: "Q-AI-02",
        prompt: "Severity / impact rating reported by household (1 = low, 5 = critical)",
        inputType: "LIKERT_5",
        evidenceRequired: ["gps"],
      },
      {
        id: "Q-AI-03",
        prompt: "Respondent spoken explanation in local dialect with FPIC consent",
        inputType: "OPEN_DIALECT",
        evidenceRequired: ["audio"],
      },
      {
        id: "Q-AI-HP",
        prompt: "Control check: Cross-verify landmark & seasonal condition inside geofence",
        inputType: "SINGLE_CHOICE",
        evidenceRequired: ["photo", "gps"],
        options: ["Consistent with satellite baseline", "Mismatch / anomaly"],
        isHoneypotControl: true,
      },
    ];
  }

  const unitPayoutUsd = region.localCurrency === "VND" ? 18 : 21;
  const verifierStipendUsd = Number(Math.max(3.5, unitPayoutUsd * 0.22).toFixed(2));
  const costPerSample = (unitPayoutUsd + verifierStipendUsd) * 1.035;
  const desiredBudget = targetBudgetUsd ?? 5500;
  const targetSamples = Math.max(
    40,
    Math.min(1000, Math.round(desiredBudget / costPerSample))
  );
  const rawSubtotal = targetSamples * (unitPayoutUsd + verifierStipendUsd);
  const platformFeeUsd = Number((rawSubtotal * 0.035).toFixed(2));
  const totalEscrowUsd = Number((rawSubtotal + platformFeeUsd).toFixed(0));

  return {
    title,
    category,
    regionId,
    requiredDialect: region.languages[0] ?? "Local Dialect",
    targetSamples,
    unitPayoutUsd,
    verifierStipendUsd,
    platformFeeUsd,
    totalEscrowUsd,
    estimatedSavingVsAgencyPercent: 36,
    gpsGeofenceRadiusMeters: regionId === "nam-tra-my-vietnam" ? 60 : 45,
    minAudioSeconds: 25,
    honeypotRatePercent: 10,
    summary: `Tailored for ${region.name} (${region.country}): offline-first capture in ${region.languages[0]}, independent cross-validation, embedded honeypot control, and escrow locked in ${region.localCurrency}.`,
    questions,
    engine: "smart-local",
  };
}

export async function POST(req: Request) {
  let rawJson: unknown = {};
  try {
    rawJson = await req.json();
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = requestSchema.safeParse(rawJson);
  if (!parsed.success) {
    return Response.json(
      { error: "Please provide a research prompt (at least 4 characters)." },
      { status: 400 }
    );
  }

  const { prompt, preferredRegionId, targetBudgetUsd } = parsed.data;
  const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY?.trim();

  if (apiKey) {
    try {
      const regionId = preferredRegionId ?? "nam-tra-my-vietnam";
      const region = getRegionById(regionId);
      const { object } = await generateObject({
        model: google("gemini-2.5-flash"),
        schema: blueprintSchema,
        system:
          "You are Clarifield's AI Survey Architect. Design a concise modular field survey protocol with 3-5 questions including exactly 1 honeypot control question (isHoneypotControl: true), realistic payout economics, and clear evidence locks (audio, photo, gps). Keep wording crisp and practical.",
        prompt: `Research brief: "${prompt}". Target corridor: ${region.name}, ${region.country} (${region.languages.join(", ")}). Preferred budget USD: ${targetBudgetUsd ?? 6000}.`,
      });

      const verifierStipendUsd = Number(
        Math.max(3.5, object.unitPayoutUsd * 0.22).toFixed(2)
      );
      const rawSubtotal =
        object.targetSamples * (object.unitPayoutUsd + verifierStipendUsd);
      const platformFeeUsd = Number((rawSubtotal * 0.035).toFixed(2));
      const totalEscrowUsd = Number((rawSubtotal + platformFeeUsd).toFixed(0));

      const blueprint: SurveyBlueprint = {
        ...object,
        regionId,
        verifierStipendUsd,
        platformFeeUsd,
        totalEscrowUsd,
        estimatedSavingVsAgencyPercent: 37,
        engine: "live-gemini",
      };
      return Response.json(blueprint);
    } catch {
      // Seamless fallback to deterministic architect
    }
  }

  return Response.json(
    buildSmartFallbackBlueprint(prompt, preferredRegionId, targetBudgetUsd)
  );
}
