export type ClarifieldRole = "organization" | "collector" | "verifier";

export type RegionId =
  | "nam-tra-my-vietnam"
  | "mekong-vietnam"
  | "son-la-vietnam"
  | "dak-lak-vietnam"
  | "kalimantan-indonesia"
  | "mindanao-philippines"
  | "chiang-mai-thailand"
  | "cusco-peru"
  | "rift-valley-kenya"
  | "assam-india"
  | "oaxaca-mexico";

export type ResearchHubId = "geneva" | "london" | "new-york" | "singapore";

export type CurrencyCode =
  | "USD"
  | "EUR"
  | "PEN"
  | "VND"
  | "IDR"
  | "PHP"
  | "THB"
  | "KES"
  | "INR"
  | "MXN"
  | "COP"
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
  | "RECOLLECTION_REQUESTED"
  | "QUARANTINED";

export type EscrowStatus =
  | "FUNDED"
  | "LOCKED_FOR_SUBMISSION"
  | "AUDIT_PENDING"
  | "RELEASED"
  | "HELD_RISK_REVIEW";

export type QuestionInputType =
  | "SINGLE_CHOICE"
  | "MULTI_CHOICE"
  | "LIKERT_5"
  | "NUMERIC"
  | "OPEN_DIALECT"
  | "PHOTO_PROOF";

export type SamplingMethod =
  | "STRATIFIED_QUOTA"
  | "CLUSTER_RANDOM"
  | "PURPOSIVE_KEY_INFORMANT"
  | "PANEL_LONGITUDINAL";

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
  globeFocus: {
    phi: number;
    theta: number;
  };
}

export interface ModularSurveyQuestion {
  id: string;
  varName: string;
  prompt: string;
  inputType: QuestionInputType;
  required?: boolean;
  evidenceRequired: Array<"audio" | "photo" | "gps">;
  options?: string[];
  unit?: string;
  minVal?: number;
  maxVal?: number;
  skipCondition?: string;
  isHoneypotControl?: boolean;
  expectedHoneypotAnswer?: string;
}

export interface SamplingDesign {
  method: SamplingMethod;
  strataQuotas: string;
  inclusionCriteria: string;
  exclusionCriteria: string;
  irbProtocolCode: string;
  fpicConsentScript: string;
}

export interface VerifierRubric {
  protocolAdherence: number; // 1..5
  dialectAuthenticity: number; // 1..5
  spatialVisualProof: number; // 1..5
  fpicCompliance: number; // 1..5
  internalPlausibility: number; // 1..5
  totalPercent: number; // 0..100
  reviewerNotes: string;
  reviewedAt: string;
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
  minTrustScore?: number;
  modularQuestions?: ModularSurveyQuestion[];
  samplingDesign?: SamplingDesign;
}

export interface Project {
  id: string;
  code: string;
  title: string;
  sponsorOrg: string;
  sponsorHubId: ResearchHubId;
  regionId: RegionId;
  category: UseCaseCategory;
  status: "DRAFT" | "ACTIVE" | "PAUSED" | "AUDITING" | "SETTLING" | "COMPLETED";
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
  varName?: string;
  prompt: string;
  response: string;
  numericValue?: number;
  dialectTerm?: string;
  translationNote?: string;
  isHoneypotControl?: boolean;
  outOfBoundsWarning?: boolean;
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
  waveformPeaks: number[];
  audioDataUrl?: string;
  audioSha256?: string;
  byteLength?: number;
  source?: "LIVE_MIC" | "AUDIO_FILE";
}

export interface PhotoEvidenceMetadata {
  photoId: string;
  subjectLabel: string;
  exifCapturedAt: string;
  deviceModelHash: string;
  illuminanceLux: number;
  visualVerificationTag: string;
  aspectRatio: "16:10" | "4:3";
  dataUrl?: string;
  fileName?: string;
  fileSha256?: string;
  fileSizeBytes?: number;
}

export interface GpsEvidence {
  lat: number;
  lng: number;
  altitudeMeters: number;
  accuracyMeters: number;
  distanceFromCenterMeters?: number;
  geofenceStatus: GeofenceStatus;
  zoneCode: string;
  capturedAt: string;
  source?: "DEVICE_GPS" | "MANUAL_COORDS";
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
  verifierRubric?: VerifierRubric;
  remediationNote?: string;
  respondentCode?: string;
  respondentStratum?: string;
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

export type ToastTone = "emerald" | "citron" | "amber" | "rose" | "cyan";

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  tone: ToastTone;
}

export interface AuthenticatedUser {
  id: string;
  name: string;
  email: string;
  role: ClarifieldRole;
  organization: string;
  corridorId: RegionId;
  dialectSpecialty: string;
  handle: string;
  avatarInitials: string;
  signedInAt: string;
}

export interface ClarifieldUserAccount extends AuthenticatedUser {
  passwordHash: string;
}

export interface CreateCampaignInput {
  title: string;
  regionId: RegionId;
  category: UseCaseCategory;
  status?: "DRAFT" | "ACTIVE";
  targetSamples: number;
  unitPayoutUsd: number;
  minAudioSeconds: number;
  gpsGeofenceRadiusMeters: number;
  fpicMethod: FpicMethod;
  honeypotRatePercent: number;
  minTrustScore?: number;
  summary: string;
  requiredDialect?: string;
  modularQuestions: ModularSurveyQuestion[];
  samplingDesign?: SamplingDesign;
}

export interface SubmitFieldPacketInput {
  projectId: string;
  respondentCode: string;
  respondentStratum: string;
  answers: EvidenceAnswerItem[];
  dialectTerm?: string;
  audioTranscript: string;
  englishGloss: string;
  audioMeta: {
    durationSeconds: number;
    sampleRateHz: number;
    waveformPeaks: number[];
    audioDataUrl?: string;
    audioSha256?: string;
    byteLength?: number;
    source: "LIVE_MIC" | "AUDIO_FILE";
  };
  photoMeta: {
    label: string;
    dataUrl?: string;
    fileName?: string;
    fileSha256?: string;
    fileSizeBytes?: number;
  };
  fpicMethod: FpicMethod;
  capturedGps: {
    lat: number;
    lng: number;
    accuracyMeters: number;
    source: "DEVICE_GPS" | "MANUAL_COORDS";
  };
  tabSwitchWarnings?: number;
  replacesSampleId?: string;
}

export interface OfflineQueuedPacket {
  queueId: string;
  queuedAt: string;
  payload: SubmitFieldPacketInput;
  sha256Preview: string;
  estimatedBytes: number;
  regionLabel: string;
  projectCode: string;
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
  samplingDesign: SamplingDesign;
  engine: "live-gemini" | "smart-local";
}

export interface WalletWithdrawalReceipt {
  id: string;
  amountVnd: number;
  currency?: CurrencyCode;
  destination: string;
  createdAt: string;
  referenceHash: string;
}
