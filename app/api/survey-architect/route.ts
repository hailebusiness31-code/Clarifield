import { google } from "@ai-sdk/google";
import { generateObject } from "ai";
import { z } from "zod";
import { getRegionById } from "@/lib/clarifield-seed";
import type {
  ModularSurveyQuestion,
  RegionId,
  SamplingDesign,
  SurveyBlueprint,
  UseCaseCategory,
} from "@/lib/clarifield-types";

const requestSchema = z.object({
  prompt: z.string().min(4).max(600),
  preferredRegionId: z
    .enum([
      "nam-tra-my-vietnam",
      "mekong-vietnam",
      "son-la-vietnam",
      "dak-lak-vietnam",
      "kalimantan-indonesia",
      "mindanao-philippines",
      "chiang-mai-thailand",
      "cusco-peru",
      "rift-valley-kenya",
      "assam-india",
      "oaxaca-mexico",
    ])
    .optional(),
  targetBudgetUsd: z.number().min(300).max(500000).optional(),
});

const questionSchema = z.object({
  id: z.string(),
  varName: z.string(),
  prompt: z.string(),
  inputType: z.enum([
    "SINGLE_CHOICE",
    "MULTI_CHOICE",
    "LIKERT_5",
    "NUMERIC",
    "OPEN_DIALECT",
    "PHOTO_PROOF",
  ]),
  evidenceRequired: z.array(z.enum(["audio", "photo", "gps"])),
  options: z.array(z.string()).optional(),
  unit: z.string().optional(),
  minVal: z.number().optional(),
  maxVal: z.number().optional(),
  skipCondition: z.string().optional(),
  isHoneypotControl: z.boolean().optional(),
  expectedHoneypotAnswer: z.string().optional(),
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
  unitPayoutUsd: z.number().min(6).max(80),
  gpsGeofenceRadiusMeters: z.number().int().min(20).max(800),
  minAudioSeconds: z.number().int().min(10).max(120),
  honeypotRatePercent: z.number().int().min(5).max(25),
  summary: z.string(),
  samplingDesign: z.object({
    method: z.enum([
      "STRATIFIED_QUOTA",
      "CLUSTER_RANDOM",
      "PURPOSIVE_KEY_INFORMANT",
      "PANEL_LONGITUDINAL",
    ]),
    strataQuotas: z.string(),
    inclusionCriteria: z.string(),
    exclusionCriteria: z.string(),
    irbProtocolCode: z.string(),
    fpicConsentScript: z.string(),
  }),
  questions: z.array(questionSchema).min(3).max(6),
});

function buildSmartFallbackBlueprint(
  prompt: string,
  preferredRegionId?: RegionId,
  targetBudgetUsd?: number
): SurveyBlueprint {
  const lower = prompt.toLowerCase();

  let regionId: RegionId = preferredRegionId ?? "mekong-vietnam";
  if (!preferredRegionId) {
    if (
      lower.includes("indonesia") ||
      lower.includes("kalimantan") ||
      lower.includes("peat") ||
      lower.includes("java")
    ) {
      regionId = "kalimantan-indonesia";
    } else if (
      lower.includes("philippines") ||
      lower.includes("mindanao") ||
      lower.includes("cacao") ||
      lower.includes("cebuano") ||
      lower.includes("visayas")
    ) {
      regionId = "mindanao-philippines";
    } else if (
      lower.includes("thailand") ||
      lower.includes("chiang mai") ||
      lower.includes("karen")
    ) {
      regionId = "chiang-mai-thailand";
    } else if (
      lower.includes("mekong") ||
      lower.includes("salinity") ||
      lower.includes("mangrove") ||
      lower.includes("cần thơ") ||
      lower.includes("sóc trăng")
    ) {
      regionId = "mekong-vietnam";
    } else if (
      lower.includes("sơn la") ||
      lower.includes("son la") ||
      lower.includes("mộc châu") ||
      lower.includes("h'mông") ||
      lower.includes("thái")
    ) {
      regionId = "son-la-vietnam";
    } else if (
      lower.includes("đắk lắk") ||
      lower.includes("dak lak") ||
      lower.includes("coffee") ||
      lower.includes("cà phê") ||
      lower.includes("eudr")
    ) {
      regionId = "dak-lak-vietnam";
    } else if (lower.includes("cusco") || lower.includes("peru") || lower.includes("quechua")) {
      regionId = "cusco-peru";
    } else if (lower.includes("kenya") || lower.includes("swahili") || lower.includes("kalenjin")) {
      regionId = "rift-valley-kenya";
    } else if (lower.includes("india") || lower.includes("assam") || lower.includes("clinic")) {
      regionId = "assam-india";
    } else if (lower.includes("mexico") || lower.includes("oaxaca") || lower.includes("cold-chain")) {
      regionId = "oaxaca-mexico";
    }
  }

  const region = getRegionById(regionId);

  let category: UseCaseCategory = "Academic/NGO M&E";
  let title = `Field Ground-Truth Study: ${region.name}`;
  let questions: ModularSurveyQuestion[];
  let samplingDesign: SamplingDesign = {
    method: "STRATIFIED_QUOTA",
    strataQuotas: `Balanced across 2+ communes in ${region.name}; min 40% female-headed or remote households.`,
    inclusionCriteria: `Adult respondent (≥18) residing inside ${region.name} target corridor with firsthand seasonal experience.`,
    exclusionCriteria:
      "Refusal of spoken FPIC consent, duplicate household entries, or GPS offset outside commune geofence.",
    irbProtocolCode: `IRB-${region.countryCode}-2026-018`,
    fpicConsentScript:
      region.countryCode === "VN"
        ? "Tôi đang thực hiện khảo sát nghiên cứu độc lập. Ghi âm giọng nói và tọa độ chỉ dùng ẩn danh cho phân tích khoa học; anh/chị có quyền từ chối hoặc rút lại dữ liệu trong vòng 90 ngày."
        : "I am collecting independent research evidence. Audio and GPS are anonymized for scientific validation, and you may withdraw consent anytime within 90 days.",
  };

  if (
    lower.includes("quế") ||
    lower.includes("cinnamon") ||
    lower.includes("sâm") ||
    lower.includes("ginseng") ||
    lower.includes("sạt lở") ||
    lower.includes("landslide") ||
    lower.includes("trà my") ||
    lower.includes("suối")
  ) {
    category = "Academic/NGO M&E";
    title = `${region.name} Landslide Access, Cinnamon & Household Resilience Study`;
    samplingDesign = {
      ...samplingDesign,
      strataQuotas:
        "50% near-road hamlets vs 50% remote ridge hamlets (nóc > 2km from commune hub); ≥40% women-led households.",
      irbProtocolCode: "IRB-VN-2026-041",
    };
    questions = [
      {
        id: "Q1",
        varName: "road_access_tier",
        prompt: "Road & stream-crossing passability between commune center and hamlet (nóc)",
        inputType: "SINGLE_CHOICE",
        required: true,
        evidenceRequired: ["photo", "gps"],
        options: [
          "Motorbike passable",
          "Foot trail only (landslide)",
          "Cut off by swollen stream",
        ],
      },
      {
        id: "Q2",
        varName: "drying_loss_pct",
        prompt: "Post-harvest cinnamon / medicinal herb drying loss percentage this season",
        inputType: "NUMERIC",
        required: true,
        evidenceRequired: ["photo"],
        unit: "%",
        minVal: 0,
        maxVal: 100,
        skipCondition: "Ask only if household harvested in the past 12 months",
      },
      {
        id: "Q3",
        varName: "access_severity_score",
        prompt: "How severely do road cuts delay trader pickup?",
        inputType: "LIKERT_5",
        required: true,
        evidenceRequired: [],
        options: ["1 - None", "2 - Mild", "3 - Moderate", "4 - Severe", "5 - Cut off"],
      },
      {
        id: "Q4",
        varName: "resident_priority_audio",
        prompt: "Household voice testimony on trader access & urgent bridge priority (20 to 45s)",
        inputType: "OPEN_DIALECT",
        required: true,
        evidenceRequired: ["audio", "gps"],
      },
      {
        id: "Q-HP",
        varName: "hp_stream_control",
        prompt: "Control check: Does a daily refrigerated sea-container truck reach this steep ridge hamlet?",
        inputType: "SINGLE_CHOICE",
        required: true,
        evidenceRequired: ["gps"],
        options: [
          "No: steep trail or blocked access",
          "Yes: daily sea-container port truck",
        ],
        isHoneypotControl: true,
        expectedHoneypotAnswer: "No: steep trail or blocked access",
      },
    ];
  } else if (
    lower.includes("carbon") ||
    lower.includes("mangrove") ||
    lower.includes("salinity") ||
    lower.includes("climate") ||
    lower.includes("coffee") ||
    lower.includes("eudr") ||
    lower.includes("mrv")
  ) {
    category = "Climate/ESG MRV";
    title = `${region.name} Ecological & Climate MRV Verification Protocol`;
    samplingDesign = {
      ...samplingDesign,
      method: "PANEL_LONGITUDINAL",
      strataQuotas:
        "Balanced across baseline plots and control buffer zones inside the target watershed.",
      irbProtocolCode: `MRV-${region.countryCode}-2026-09`,
    };
    questions = [
      {
        id: "Q1",
        varName: "instrument_reading_val",
        prompt: "Measured salinity, soil moisture, or plot canopy reading",
        inputType: "NUMERIC",
        required: true,
        evidenceRequired: ["photo", "gps"],
        unit: lower.includes("salinity") ? "ppt" : "units",
        minVal: 0,
        maxVal: 120,
      },
      {
        id: "Q2",
        varName: "canopy_species_list",
        prompt: "Observed dominant species / crops present inside plot boundary",
        inputType: "MULTI_CHOICE",
        required: true,
        evidenceRequired: ["photo"],
        options: ["Mangrove / Native shade", "Coffee / Perennial", "Rice / Annual", "Bare / Degraded"],
      },
      {
        id: "Q3",
        varName: "ecosystem_health_rating",
        prompt: "Plot regeneration condition rating (1 = degraded, 5 = thriving)",
        inputType: "LIKERT_5",
        required: true,
        evidenceRequired: [],
        options: ["1 - Degraded", "2 - Fragile", "3 - Stable", "4 - Healthy", "5 - Thriving"],
      },
      {
        id: "Q4",
        varName: "steward_observation_audio",
        prompt: "Local steward spoken description of seasonal weather / tide shifts",
        inputType: "OPEN_DIALECT",
        required: true,
        evidenceRequired: ["audio"],
      },
      {
        id: "Q-HP",
        varName: "hp_baseline_check",
        prompt: "Control check: Confirm plot observation occurs outdoors with daylight EXIF",
        inputType: "SINGLE_CHOICE",
        required: true,
        evidenceRequired: ["gps"],
        options: ["Outdoor plot in daylight", "Indoor studio desk"],
        isHoneypotControl: true,
        expectedHoneypotAnswer: "Outdoor plot in daylight",
      },
    ];
  } else if (
    lower.includes("voice") ||
    lower.includes("ai") ||
    lower.includes("language") ||
    lower.includes("dialect") ||
    lower.includes("speech") ||
    lower.includes("ngôn ngữ")
  ) {
    category = "Low-Resource AI Datasets";
    title = `${region.name} Ethical Native Dialect Voice & Grounding Corpus`;
    samplingDesign = {
      ...samplingDesign,
      method: "PURPOSIVE_KEY_INFORMANT",
      strataQuotas:
        "50% elder speakers (≥50 yrs) and 50% younger speakers (18 to 35 yrs) across native dialect hamlets.",
    };
    questions = [
      {
        id: "Q1",
        varName: "native_utterance_audio",
        prompt: "Record natural spoken Q&A describing local livelihood practice (30s+)",
        inputType: "OPEN_DIALECT",
        required: true,
        evidenceRequired: ["audio", "gps"],
      },
      {
        id: "Q2",
        varName: "visual_grounding_type",
        prompt: "Attach visual grounding frame of the referenced crop, tool, or landscape",
        inputType: "PHOTO_PROOF",
        required: true,
        evidenceRequired: ["photo"],
      },
      {
        id: "Q3",
        varName: "dialect_fluency_score",
        prompt: "Speaker self-reported native dialect fluency (1 to 5)",
        inputType: "LIKERT_5",
        required: true,
        evidenceRequired: [],
        options: ["1 - Basic", "2 - Conversational", "3 - Fluent", "4 - Native", "5 - Elder/Specialist"],
      },
      {
        id: "Q-HP",
        varName: "hp_audio_integrity",
        prompt: "Control check: Verify recording captures live human speech with verbal consent",
        inputType: "SINGLE_CHOICE",
        required: true,
        evidenceRequired: ["audio"],
        options: ["Live human voice + FPIC", "Synthetic / TTS playback"],
        isHoneypotControl: true,
        expectedHoneypotAnswer: "Live human voice + FPIC",
      },
    ];
  } else {
    category = "Academic/NGO M&E";
    title = `${region.name}: ${prompt.trim().slice(0, 56)}${prompt.length > 56 ? "…" : ""}`;
    questions = [
      {
        id: "Q1",
        varName: "primary_field_status",
        prompt: `Primary on-site observation for: ${prompt.trim().slice(0, 72)}`,
        inputType: "SINGLE_CHOICE",
        required: true,
        evidenceRequired: ["photo", "gps"],
        options: ["Verified on-site", "Partially observed", "Requires follow-up"],
      },
      {
        id: "Q2",
        varName: "observed_quantity",
        prompt: "Key numeric measurement reported by household or site",
        inputType: "NUMERIC",
        required: false,
        evidenceRequired: [],
        unit: "units",
        minVal: 0,
        maxVal: 10000,
      },
      {
        id: "Q3",
        varName: "household_impact_rating",
        prompt: "Severity / impact rating reported by respondent (1 = low, 5 = critical)",
        inputType: "LIKERT_5",
        required: true,
        evidenceRequired: ["gps"],
        options: ["1 - Low", "2 - Minor", "3 - Moderate", "4 - High", "5 - Critical"],
      },
      {
        id: "Q4",
        varName: "respondent_dialect_audio",
        prompt: "Respondent spoken explanation in local dialect with FPIC consent",
        inputType: "OPEN_DIALECT",
        required: true,
        evidenceRequired: ["audio"],
      },
      {
        id: "Q-HP",
        varName: "hp_geofence_control",
        prompt: "Control check: Confirm interview takes place inside target commune perimeter",
        inputType: "SINGLE_CHOICE",
        required: true,
        evidenceRequired: ["gps"],
        options: ["Inside target commune", "Remote proxy / outside province"],
        isHoneypotControl: true,
        expectedHoneypotAnswer: "Inside target commune",
      },
    ];
  }

  const unitPayoutUsd = region.localCurrency === "VND" ? 14 : 18;
  const verifierStipendUsd = Number(Math.max(2.5, unitPayoutUsd * 0.2).toFixed(2));
  const costPerSample = (unitPayoutUsd + verifierStipendUsd) * 1.035;
  const desiredBudget = targetBudgetUsd ?? 2400;
  const targetSamples = Math.max(
    20,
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
    gpsGeofenceRadiusMeters: region.countryCode === "VN" ? 200 : 120,
    minAudioSeconds: 20,
    honeypotRatePercent: 10,
    summary: `Structured for ${region.name} (${region.country}): stratified sampling, offline-first ${region.languages[0]} voice capture, blind verifier rubric, honeypot trap, and ${region.localCurrency} escrow.`,
    samplingDesign,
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
          "You are Clarifield's Principal Research Methodologist & AI Survey Architect. Design a rigorous field protocol with sampling design, inclusion/exclusion criteria, FPIC consent script, and 4-5 modular survey questions using snake_case varName identifiers (including exactly 1 honeypot control with isHoneypotControl: true and expectedHoneypotAnswer). Specify numeric unit/minVal/maxVal when inputType is NUMERIC.",
        prompt: `Research brief: "${prompt}". Target corridor: ${region.name}, ${region.country} (${region.languages.join(", ")}). Preferred budget USD: ${targetBudgetUsd ?? 2400}.`,
      });

      const verifierStipendUsd = Number(
        Math.max(2.5, object.unitPayoutUsd * 0.2).toFixed(2)
      );
      const rawSubtotal =
        object.targetSamples * (object.unitPayoutUsd + verifierStipendUsd);
      const platformFeeUsd = Number((rawSubtotal * 0.035).toFixed(2));
      const totalEscrowUsd = Number((rawSubtotal + platformFeeUsd).toFixed(0));

      const blueprint: SurveyBlueprint = {
        ...object,
        questions: object.questions.map((q) => ({ ...q, required: true })),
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
