export type ClarifieldRole = "organization" | "collector" | "verifier";

export type RegionId =
  | "nam-tra-my-vietnam"
  | "cusco-peru"
  | "mekong-vietnam"
  | "rift-valley-kenya"
  | "assam-india"
  | "oaxaca-mexico";

export type ResearchHubId = "geneva" | "london" | "new-york" | "singapore";

export type CurrencyCode =
  | "USD"
  | "EUR"
  | "PEN"
  | "VND"
  | "KES"
  | "INR"
  | "MXN"
  | "COP"
  | "IDR"
  | "GHS";

export type RiskLevel = "Low" | "Medium" | "High";

export type UseCaseCategory =
  | "Academic/NGO M&E"
  | "Low-Resource AI Datasets"
  | "Climate/ESG MRV"
  | "Emerging-Market Intelligence";

export type GeofenceStatus = "INSIDE" | "BORDERLINE" | "OUTSIDE";

export type FpicMethod = "VOICE_SIGNATURE" | "DIGITAL_MARK";

export type VerificationStage =
  | "CAPTURED"
  | "AI_TRIAGED"
  | "VERIFIER_REVIEW"
  | "CERTIFIED"
  | "QUARANTINED";

export type EscrowStatus =
  | "FUNDED"
  | "LOCKED_FOR_SUBMISSION"
  | "AUDIT_PENDING"
  | "RELEASED"
  | "HELD_RISK_REVIEW";

export interface RoleDescriptor {
  role: ClarifieldRole;
  title: string;
  shortTitle: string;
  tagline: string;
  href: `/workspace/${ClarifieldRole}`;
  badgeLabel: string;
  primaryMetricLabel: string;
  primaryMetricValue: string;
  responsibilities: string[];
}

export interface ResearchHub {
  id: ResearchHubId;
  city: string;
  country: string;
  institutionLabel: string;
  /** [latitude, longitude] */
  coordinates: [number, number];
  activePrograms: number;
  escrowCommittedUsd: number;
}

export interface FieldRegion {
  id: RegionId;
  name: string;
  subRegion: string;
  country: string;
  countryCode: string;
  /** [latitude, longitude] */
  coordinates: [number, number];
  connectedHubIds: ResearchHubId[];
  localCurrency: CurrencyCode;
  fxPerUsd: number;
  activeCollectors: number;
  verifiedSamples: number;
  medianAccuracyMeters: number;
  languages: string[];
  terrainSummary: string;
  /** Target globe camera angles [phi, theta] in radians for smooth focus */
  globeFocus: {
    phi: number;
    theta: number;
  };
}

export interface ModularSurveyQuestion {
  id: string;
  prompt: string;
  inputType: "SINGLE_CHOICE" | "LIKERT_5" | "NUMERIC" | "OPEN_DIALECT";
  evidenceRequired: Array<"audio" | "photo" | "gps">;
  options?: string[];
  isHoneypotControl?: boolean;
}

export interface ProjectProtocol {
  audioRequired: boolean;
  minAudioSeconds: number;
  photoRequired: boolean;
  gpsGeofenceRadiusMeters: number;
  fpicMethod: FpicMethod;
  honeypotRatePercent: number;
  dualVerifierOnHighRisk: boolean;
  requiredDialect?: string;
  modularQuestions?: ModularSurveyQuestion[];
}

export interface Project {
  id: string;
  code: string;
  title: string;
  sponsorOrg: string;
  sponsorHubId: ResearchHubId;
  regionId: RegionId;
  category: UseCaseCategory;
  status: "ACTIVE" | "AUDITING" | "SETTLING" | "COMPLETED";
  targetSamples: number;
  verifiedSamples: number;
  pendingSamples: number;
  flaggedSamples: number;
  escrowBudgetUsd: number;
  escrowReleasedUsd: number;
  localCurrency: CurrencyCode;
  unitPayoutUsd: number;
  unitPayoutLocal: number;
  verifierStipendUsd: number;
  summary: string;
  protocol: ProjectProtocol;
  updatedAt: string;
}

export interface EvidenceAnswerItem {
  questionCode: string;
  prompt: string;
  response: string;
  dialectTerm?: string;
  translationNote?: string;
  isHoneypotControl?: boolean;
}

export interface AudioEvidenceMetadata {
  clipId: string;
  durationSeconds: number;
  sampleRateHz: number;
  language: string;
  dialect: string;
  transcriptSnippet: string;
  englishGloss: string;
  semanticMatchScore: number;
  /** Normalized 0..1 amplitude bars for deterministic waveform rendering */
  waveformPeaks: number[];
}

export interface PhotoEvidenceMetadata {
  photoId: string;
  subjectLabel: string;
  exifCapturedAt: string;
  deviceModelHash: string;
  illuminanceLux: number;
  visualVerificationTag: string;
  aspectRatio: "16:10" | "4:3";
}

export interface GpsEvidence {
  lat: number;
  lng: number;
  altitudeMeters: number;
  accuracyMeters: number;
  geofenceStatus: GeofenceStatus;
  zoneCode: string;
  capturedAt: string;
}

export interface FpicConsentRecord {
  consented: boolean;
  method: FpicMethod;
  language: string;
  consentStatementHash: string;
  timestamp: string;
  witnessToken: string;
  revocableWindowDays: number;
}

export interface AntiCollusionReport {
  status: "CLEAR" | "WATCH" | "FLAGGED";
  ipSubnetCheck: string;
  gpsVelocityKmh: number;
  deviceClusterCount: number;
  cadenceSimilarityPercent: number;
}

export interface HoneypotCheckResult {
  embedded: boolean;
  status: "PASSED" | "FLAGGED" | "NOT_APPLICABLE";
  controlCode: string;
  detail: string;
}

export interface RiskTriageResult {
  riskLevel: RiskLevel;
  /** 0 (cleanest) to 100 (highest anomaly risk) */
  riskScore: number;
  aiPreAuditPassed: boolean;
  aiPreAuditSummary: string;
  semanticConsistencyPercent: number;
  antiCollusion: AntiCollusionReport;
  honeypot: HoneypotCheckResult;
  recommendedRoute:
    | "SINGLE_VERIFIER_FAST_TRACK"
    | "SPECIALIST_VERIFIER_REVIEW"
    | "DUAL_VERIFIER_QUARANTINE";
}

export interface EvidenceSample {
  id: string;
  projectId: string;
  regionId: RegionId;
  collectorId: string;
  collectorHandle: string;
  verifierId?: string;
  verifierHandle?: string;
  submittedAt: string;
  stage: VerificationStage;
  answers: EvidenceAnswerItem[];
  audio: AudioEvidenceMetadata;
  photo: PhotoEvidenceMetadata;
  gps: GpsEvidence;
  fpicConsent: FpicConsentRecord;
  sha256Hash: string;
  verifiedIntegrity: boolean;
  riskTriage: RiskTriageResult;
  escrowTransactionId: string;
}

export interface EscrowTransaction {
  id: string;
  projectId: string;
  sampleId: string;
  regionId: RegionId;
  sponsorOrg: string;
  collectorId: string;
  verifierId: string;
  baseCurrency: "USD" | "EUR";
  grossAmountUsd: number;
  platformFeeUsd: number;
  verifierStipendUsd: number;
  netCollectorPayoutUsd: number;
  localCurrency: CurrencyCode;
  fxRatePerUsd: number;
  netCollectorPayoutLocal: number;
  status: EscrowStatus;
  createdAt: string;
  settledAt?: string;
  ledgerHash: string;
}

export interface ComparisonRow {
  dimension: string;
  traditionalAgency: string;
  legacySurveyTools: string;
  clarifield: string;
}

export interface EvidencePillar {
  id: string;
  indexLabel: string;
  title: string;
  summary: string;
  technicalProof: string;
  metricBadge: string;
}

export interface GlobalUseCaseItem {
  category: UseCaseCategory;
  headline: string;
  description: string;
  featuredRegionId: RegionId;
  featuredProjectCode: string;
  deliverables: string[];
  impactStat: string;
}

export type StoryChapterIndex = 1 | 2 | 3 | 4;

export type ToastTone = "emerald" | "citron" | "amber" | "rose" | "cyan";

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  tone: ToastTone;
}

export interface DemoUserSession {
  id: string;
  name: string;
  email: string;
  role: ClarifieldRole;
  organization: string;
  handle: string;
  avatarInitials: string;
  mode: "persona" | "custom";
  signedInAt: string;
}

export interface CreateCampaignInput {
  title: string;
  regionId: RegionId;
  category: UseCaseCategory;
  targetSamples: number;
  unitPayoutUsd: number;
  minAudioSeconds: number;
  gpsGeofenceRadiusMeters: number;
  fpicMethod: FpicMethod;
  honeypotRatePercent: number;
  summary: string;
  requiredDialect?: string;
  modularQuestions?: ModularSurveyQuestion[];
}

export interface SubmitFieldPacketInput {
  projectId: string;
  questionPrompt: string;
  answerText: string;
  dialectTerm?: string;
  audioTranscript: string;
  englishGloss: string;
  audioDurationSeconds: number;
  photoLabel: string;
  fpicMethod: FpicMethod;
  simulateSpoof: boolean;
  capturedGps?: {
    lat: number;
    lng: number;
    accuracyMeters: number;
    source: "DEVICE_GPS" | "TARGET_PARCEL";
  };
  recordedAudioMeta?: {
    durationSeconds: number;
    sampleRateHz: number;
    source: "LIVE_MIC" | "SCRIPT_SAMPLE";
  };
  tabSwitchWarnings?: number;
}

export interface OfflineQueuedPacket {
  queueId: string;
  queuedAt: string;
  payload: SubmitFieldPacketInput;
  sha256Preview: string;
  estimatedBytes: number;
  regionLabel: string;
}

export interface SurveyBlueprint {
  title: string;
  category: UseCaseCategory;
  regionId: RegionId;
  requiredDialect: string;
  targetSamples: number;
  unitPayoutUsd: number;
  verifierStipendUsd: number;
  platformFeeUsd: number;
  totalEscrowUsd: number;
  estimatedSavingVsAgencyPercent: number;
  gpsGeofenceRadiusMeters: number;
  minAudioSeconds: number;
  honeypotRatePercent: number;
  summary: string;
  questions: ModularSurveyQuestion[];
  engine: "live-gemini" | "smart-local";
}
