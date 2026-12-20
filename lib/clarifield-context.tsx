"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import dynamic from "next/dynamic";
import {
  SEED_ESCROW_TRANSACTIONS,
  SEED_EVIDENCE_SAMPLES,
  SEED_PROJECTS,
  getRegionById,
} from "@/lib/clarifield-seed";
import type {
  ClarifieldRole,
  CreateCampaignInput,
  DemoUserSession,
  EscrowTransaction,
  EvidenceSample,
  OfflineQueuedPacket,
  Project,
  RegionId,
  SubmitFieldPacketInput,
  ToastMessage,
  ToastTone,
} from "@/lib/clarifield-types";
import { computePacketSha256 } from "@/lib/clarifield-crypto";
import {
  fetchWorkspaceFromSupabase,
  isSupabaseConfigured,
  syncEscrowToSupabase,
  syncProjectToSupabase,
  syncSampleToSupabase,
} from "@/lib/supabase-rest";
import { ToastViewport } from "@/components/ui/interactive-primitives";
import { CommandSpotlight } from "@/components/ui/command-spotlight";
import { AuthModal } from "@/components/auth/AuthModal";
import { PacketForensicModal } from "@/components/workspace/PacketForensicModal";

const AgentAuditDrawer = dynamic(
  () => import("@/components/agent/AgentAuditDrawer"),
  { ssr: false }
);

const STATE_STORAGE_KEY = "clarifield_workspace_state_v4";
const SESSION_STORAGE_KEY = "clarifield_session_v4";
const OFFLINE_QUEUE_KEY = "clarifield_offline_queue_v4";
const TRUST_SCORE_KEY = "clarifield_trust_profile_v4";

export const DEMO_PERSONAS: Record<ClarifieldRole, DemoUserSession> = {
  organization: {
    id: "usr-org-elena",
    name: "Dr. Elena Vance",
    email: "e.vance@highland-research.org",
    role: "organization",
    organization: "Central Vietnam Highland Resilience Program",
    handle: "ORG-VN-01",
    avatarInitials: "EV",
    mode: "persona",
    signedInAt: "2026-12-18T08:00:00Z",
  },
  collector: {
    id: "usr-col-minh",
    name: "Ho Van Minh",
    email: "minh.hv@tramy-scouts.vn",
    role: "collector",
    organization: "Nam Trà My Field Gatekeepers",
    handle: "COL-VN-NTM-08",
    avatarInitials: "HM",
    mode: "persona",
    signedInAt: "2026-12-18T08:00:00Z",
  },
  verifier: {
    id: "usr-ver-mai",
    name: "Tran Thi Mai",
    email: "mai.tt@clarifield-qa.org",
    role: "verifier",
    organization: "Quảng Nam Dialect QA Network",
    handle: "VER-QN-02",
    avatarInitials: "TM",
    mode: "persona",
    signedInAt: "2026-12-18T08:00:00Z",
  },
};

export type SupabaseStatus = "local" | "connecting" | "synced";

interface PersistedWorkspaceState {
  projects: Project[];
  samples: EvidenceSample[];
  escrow: EscrowTransaction[];
}

interface PersistedTrustProfile {
  trustScore: number;
  examCompleted: boolean;
  examTabWarnings: number;
}

interface ClarifieldContextValue {
  // Persisted domain data
  projects: Project[];
  samples: EvidenceSample[];
  escrow: EscrowTransaction[];
  supabaseConnected: boolean;
  supabaseStatus: SupabaseStatus;

  // Offline Queue & Auto-Sync
  isOfflineMode: boolean;
  setOfflineMode: (offline: boolean) => void;
  offlineQueue: OfflineQueuedPacket[];
  queueOfflinePacket: (
    input: SubmitFieldPacketInput
  ) => Promise<OfflineQueuedPacket>;
  syncOfflineQueue: () => Promise<number>;

  // Gatekeeper Trust Score & Competency Exam
  trustScore: number;
  examCompleted: boolean;
  examTabWarnings: number;
  recordExamResult: (passed: boolean, tabWarnings: number) => void;

  // Session / Trial Auth
  currentUser: DemoUserSession | null;
  isAuthModalOpen: boolean;
  authModalPreferredRole: ClarifieldRole;
  openAuthModal: (preferredRole?: ClarifieldRole) => void;
  closeAuthModal: () => void;
  signInAsPersona: (role: ClarifieldRole) => DemoUserSession;
  signInCustom: (input: {
    name: string;
    email: string;
    role: ClarifieldRole;
    organization: string;
  }) => DemoUserSession;
  signOut: () => void;

  // Optional active corridor helper (used by spotlight/UI)
  activeCorridorId: RegionId;
  setActiveCorridorId: (regionId: RegionId) => void;
  unlockAllChapters: () => void;

  // Core domain actions
  createCampaign: (input: CreateCampaignInput) => Project;
  submitFieldPacket: (
    input: SubmitFieldPacketInput
  ) => Promise<EvidenceSample>;
  certifyPacket: (sampleId: string) => void;
  quarantinePacket: (sampleId: string) => void;
  resetDemoData: () => void;

  // AI Agent Drawer
  isAgentDrawerOpen: boolean;
  agentDrawerRole: ClarifieldRole;
  agentDrawerPacketId: string;
  agentDrawerSeedPrompt: string | null;
  openAgentDrawer: (options?: {
    role?: ClarifieldRole;
    packetId?: string;
    prompt?: string;
  }) => void;
  closeAgentDrawer: () => void;
  clearAgentSeedPrompt: () => void;
  setAgentDrawerPacketId: (packetId: string) => void;

  // Shared-element Forensic Modal & Search Spotlight
  expandedSampleId: string | null;
  setExpandedSampleId: (id: string | null) => void;
  isSearchOpen: boolean;
  setSearchOpen: (open: boolean) => void;

  // Toasts & Clipboard
  toasts: ToastMessage[];
  showToast: (input: {
    title: string;
    description?: string;
    tone?: ToastTone;
  }) => void;
  dismissToast: (id: string) => void;
  copyWithToast: (value: string, label: string) => Promise<boolean>;
}

const ClarifieldContext = createContext<ClarifieldContextValue | null>(null);

function makeInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "CF";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function ClarifieldProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [projects, setProjects] = useState<Project[]>(SEED_PROJECTS);
  const [samples, setSamples] = useState<EvidenceSample[]>(
    SEED_EVIDENCE_SAMPLES
  );
  const [escrow, setEscrow] = useState<EscrowTransaction[]>(
    SEED_ESCROW_TRANSACTIONS
  );
  const [offlineQueue, setOfflineQueue] = useState<OfflineQueuedPacket[]>([]);
  const [isOfflineMode, setIsOfflineMode] = useState(false);

  const [trustScore, setTrustScore] = useState(92);
  const [examCompleted, setExamCompleted] = useState(false);
  const [examTabWarnings, setExamTabWarnings] = useState(0);

  const [currentUser, setCurrentUser] = useState<DemoUserSession | null>(null);
  const [activeCorridorId, setActiveCorridorId] =
    useState<RegionId>("nam-tra-my-vietnam");

  const [isHydrated, setIsHydrated] = useState(false);
  const [supabaseStatus, setSupabaseStatus] = useState<SupabaseStatus>(
    isSupabaseConfigured() ? "connecting" : "local"
  );

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalPreferredRole, setAuthModalPreferredRole] =
    useState<ClarifieldRole>("organization");

  const [isAgentDrawerOpen, setIsAgentDrawerOpen] = useState(false);
  const [agentDrawerRole, setAgentDrawerRole] =
    useState<ClarifieldRole>("verifier");
  const [agentDrawerPacketId, setAgentDrawerPacketId] =
    useState<string>("EVD-VN-9104");
  const [agentDrawerSeedPrompt, setAgentDrawerSeedPrompt] = useState<
    string | null
  >(null);

  const [expandedSampleId, setExpandedSampleId] = useState<string | null>(null);
  const [isSearchOpen, setSearchOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const toastCounterRef = useRef(0);
  const seqRef = useRef(1);
  const syncingQueueRef = useRef(false);

  const supabaseConnected = useMemo(() => isSupabaseConfigured(), []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    ({
      title,
      description,
      tone = "emerald",
    }: {
      title: string;
      description?: string;
      tone?: ToastTone;
    }) => {
      toastCounterRef.current += 1;
      const id = `toast-${toastCounterRef.current}`;
      setToasts((prev) => [...prev.slice(-2), { id, title, description, tone }]);
      window.setTimeout(() => {
        dismissToast(id);
      }, 4200);
    },
    [dismissToast]
  );

  // Hydrate persisted local state & sync bidirectionally with Supabase if configured
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const rawState = window.localStorage.getItem(STATE_STORAGE_KEY);
        if (rawState) {
          const parsed = JSON.parse(rawState) as Partial<PersistedWorkspaceState>;
          if (Array.isArray(parsed.projects) && parsed.projects.length > 0) {
            setProjects(parsed.projects);
          }
          if (Array.isArray(parsed.samples) && parsed.samples.length > 0) {
            setSamples(parsed.samples);
          }
          if (Array.isArray(parsed.escrow) && parsed.escrow.length > 0) {
            setEscrow(parsed.escrow);
          }
        }

        const rawSession = window.localStorage.getItem(SESSION_STORAGE_KEY);
        if (rawSession) {
          const session = JSON.parse(rawSession) as DemoUserSession;
          if (session?.id && session?.role) {
            setCurrentUser(session);
          }
        }

        const rawQueue = window.localStorage.getItem(OFFLINE_QUEUE_KEY);
        if (rawQueue) {
          const q = JSON.parse(rawQueue) as OfflineQueuedPacket[];
          if (Array.isArray(q)) setOfflineQueue(q);
        }

        const rawTrust = window.localStorage.getItem(TRUST_SCORE_KEY);
        if (rawTrust) {
          const tp = JSON.parse(rawTrust) as Partial<PersistedTrustProfile>;
          if (typeof tp.trustScore === "number") setTrustScore(tp.trustScore);
          if (typeof tp.examCompleted === "boolean") {
            setExamCompleted(tp.examCompleted);
          }
          if (typeof tp.examTabWarnings === "number") {
            setExamTabWarnings(tp.examTabWarnings);
          }
        }
      } catch {
        // Fallback cleanly to deterministic seed data
      }

      if (isSupabaseConfigured()) {
        void (async () => {
          const remote = await fetchWorkspaceFromSupabase();
          if (!remote) {
            setSupabaseStatus("local");
            return;
          }
          if (remote.projects.length > 0) {
            setProjects(remote.projects);
            if (remote.samples.length > 0) setSamples(remote.samples);
            if (remote.escrow.length > 0) setEscrow(remote.escrow);
          } else {
            // Seed empty Supabase tables once automatically
            await Promise.all(SEED_PROJECTS.map((p) => syncProjectToSupabase(p)));
            await Promise.all(
              SEED_EVIDENCE_SAMPLES.map((s) => syncSampleToSupabase(s))
            );
            await Promise.all(
              SEED_ESCROW_TRANSACTIONS.map((tx) => syncEscrowToSupabase(tx))
            );
          }
          setSupabaseStatus("synced");
        })();
      }

      setIsHydrated(true);
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  // Persist workspace mutations
  useEffect(() => {
    if (!isHydrated) return;
    try {
      const payload: PersistedWorkspaceState = { projects, samples, escrow };
      window.localStorage.setItem(STATE_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore quota errors
    }
  }, [isHydrated, projects, samples, escrow]);

  useEffect(() => {
    if (!isHydrated) return;
    try {
      window.localStorage.setItem(
        OFFLINE_QUEUE_KEY,
        JSON.stringify(offlineQueue)
      );
    } catch {
      // Ignore storage errors
    }
  }, [isHydrated, offlineQueue]);

  useEffect(() => {
    if (!isHydrated) return;
    try {
      const payload: PersistedTrustProfile = {
        trustScore,
        examCompleted,
        examTabWarnings,
      };
      window.localStorage.setItem(TRUST_SCORE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage errors
    }
  }, [isHydrated, trustScore, examCompleted, examTabWarnings]);

  useEffect(() => {
    if (!isHydrated) return;
    try {
      if (currentUser) {
        window.localStorage.setItem(
          SESSION_STORAGE_KEY,
          JSON.stringify(currentUser)
        );
      } else {
        window.localStorage.removeItem(SESSION_STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }, [isHydrated, currentUser]);

  // Global ⌘K / Ctrl+K spotlight shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const copyWithToast = useCallback(
    async (value: string, label: string): Promise<boolean> => {
      try {
        await navigator.clipboard.writeText(value);
        showToast({
          title: `${label} copied`,
          description: value.length > 44 ? `${value.slice(0, 44)}...` : value,
          tone: "citron",
        });
        return true;
      } catch {
        showToast({
          title: `Select & copy ${label}`,
          description: "Clipboard permission unavailable in this view.",
          tone: "amber",
        });
        return false;
      }
    },
    [showToast]
  );

  const openAuthModal = useCallback(
    (preferredRole: ClarifieldRole = "organization") => {
      setAuthModalPreferredRole(preferredRole);
      setIsAuthModalOpen(true);
    },
    []
  );

  const closeAuthModal = useCallback(() => setIsAuthModalOpen(false), []);

  const signInAsPersona = useCallback(
    (role: ClarifieldRole): DemoUserSession => {
      const persona: DemoUserSession = {
        ...DEMO_PERSONAS[role],
        signedInAt: new Date().toISOString(),
      };
      setCurrentUser(persona);
      setIsAuthModalOpen(false);
      showToast({
        title: `Signed in as ${persona.name}`,
        description: `${persona.organization} · ${role.toUpperCase()} workspace`,
        tone: "emerald",
      });
      return persona;
    },
    [showToast]
  );

  const signInCustom = useCallback(
    (input: {
      name: string;
      email: string;
      role: ClarifieldRole;
      organization: string;
    }): DemoUserSession => {
      seqRef.current += 1;
      const cleanName = input.name.trim() || "Clarifield Evaluator";
      const cleanEmail = input.email.trim() || "demo@clarifield.org";
      const cleanOrg = input.organization.trim() || "Field Research Sandbox";
      const session: DemoUserSession = {
        id: `usr-custom-${seqRef.current}`,
        name: cleanName,
        email: cleanEmail,
        role: input.role,
        organization: cleanOrg,
        handle: `${input.role.slice(0, 3).toUpperCase()}-TRY-${seqRef.current}`,
        avatarInitials: makeInitials(cleanName),
        mode: "custom",
        signedInAt: new Date().toISOString(),
      };
      setCurrentUser(session);
      setIsAuthModalOpen(false);
      showToast({
        title: `Welcome, ${cleanName}`,
        description: `${cleanOrg} · Trial account saved`,
        tone: "citron",
      });
      return session;
    },
    [showToast]
  );

  const signOut = useCallback(() => {
    setCurrentUser(null);
    showToast({
      title: "Signed out",
      description: "Switch personas or sign in anytime.",
      tone: "cyan",
    });
  }, [showToast]);

  const unlockAllChapters = useCallback(() => {
    // Scroll story now expands automatically on scroll
  }, []);

  const recordExamResult = useCallback(
    (passed: boolean, tabWarnings: number) => {
      setExamTabWarnings(tabWarnings);
      if (passed) {
        setExamCompleted(true);
        const bonus = tabWarnings > 0 ? 2 : 5;
        setTrustScore((prev) => Math.min(100, prev + bonus));
        showToast({
          title: `Dialect & FPIC check passed (+${bonus} Trust Score)`,
          description:
            tabWarnings > 0
              ? `Recorded ${tabWarnings} tab-leave warning(s) for reviewer audit.`
              : "Zero tab switches · Priority matching enabled.",
          tone: tabWarnings > 0 ? "amber" : "emerald",
        });
      } else {
        showToast({
          title: "Review dialect questions and retry",
          description:
            "At least 2/3 comprehension answers are required for Scout certification.",
          tone: "rose",
        });
      }
    },
    [showToast]
  );

  const createCampaign = useCallback(
    (input: CreateCampaignInput): Project => {
      seqRef.current += 1;
      const region = getRegionById(input.regionId);
      const codeNum = 600 + seqRef.current + projects.length;
      const verifierStipendUsd = Number(
        Math.max(3.0, input.unitPayoutUsd * 0.2).toFixed(2)
      );
      const unitPayoutLocal = Number(
        (input.unitPayoutUsd * region.fxPerUsd).toFixed(
          region.localCurrency === "VND" ? 0 : 2
        )
      );
      const escrowBudgetUsd = Number(
        (
          input.targetSamples *
          (input.unitPayoutUsd + verifierStipendUsd) *
          1.035
        ).toFixed(0)
      );
      const nowIso = new Date().toISOString();

      const newProject: Project = {
        id: `proj-custom-${Date.now()}`,
        code: `CLF-${region.countryCode}-${codeNum}`,
        title: input.title.trim(),
        sponsorOrg:
          currentUser?.organization ??
          "Central Vietnam Highland Resilience Program",
        sponsorHubId: region.connectedHubIds[0] ?? "singapore",
        regionId: region.id,
        category: input.category,
        status: "ACTIVE",
        targetSamples: input.targetSamples,
        verifiedSamples: 0,
        pendingSamples: 0,
        flaggedSamples: 0,
        escrowBudgetUsd,
        escrowReleasedUsd: 0,
        localCurrency: region.localCurrency,
        unitPayoutUsd: input.unitPayoutUsd,
        unitPayoutLocal,
        verifierStipendUsd,
        summary: input.summary.trim(),
        protocol: {
          audioRequired: true,
          minAudioSeconds: input.minAudioSeconds,
          photoRequired: true,
          gpsGeofenceRadiusMeters: input.gpsGeofenceRadiusMeters,
          fpicMethod: input.fpicMethod,
          honeypotRatePercent: input.honeypotRatePercent,
          dualVerifierOnHighRisk: true,
          requiredDialect: input.requiredDialect ?? region.languages[0],
          modularQuestions: input.modularQuestions,
        },
        updatedAt: nowIso,
      };

      setProjects((prev) => [newProject, ...prev]);
      void syncProjectToSupabase(newProject);

      showToast({
        title: `Campaign ${newProject.code} published`,
        description: `$${escrowBudgetUsd.toLocaleString("en-US")} locked in ${region.localCurrency} escrow vault.`,
        tone: "emerald",
      });
      return newProject;
    },
    [currentUser, projects.length, showToast]
  );

  const submitFieldPacket = useCallback(
    async (input: SubmitFieldPacketInput): Promise<EvidenceSample> => {
      const project =
        projects.find((p) => p.id === input.projectId) ?? projects[0];
      const region = getRegionById(project.regionId);
      const nowIso = new Date().toISOString();
      const suffix = String(8900 + samples.length * 7 + seqRef.current++).slice(
        -4
      );
      const sampleId = `EVD-${region.countryCode}-${suffix}`;
      const escrowId = `ESC-TX-${9100 + escrow.length + seqRef.current}`;

      const isSpoof = input.simulateSpoof;
      const lat = isSpoof
        ? Number((region.coordinates[0] + 0.48).toFixed(4))
        : input.capturedGps?.lat ??
          Number((region.coordinates[0] + 0.0021).toFixed(4));
      const lng = isSpoof
        ? Number((region.coordinates[1] - 0.52).toFixed(4))
        : input.capturedGps?.lng ??
          Number((region.coordinates[1] + 0.0018).toFixed(4));
      const accuracyMeters = isSpoof
        ? 24.5
        : input.capturedGps?.accuracyMeters ?? 2.9;

      const rawPayload = JSON.stringify({
        projectId: project.id,
        sampleId,
        answer: input.answerText,
        transcript: input.audioTranscript,
        photoLabel: input.photoLabel,
        gps: { lat, lng, geofence: isSpoof ? "OUTSIDE" : "INSIDE" },
        fpic: input.fpicMethod,
        capturedAt: nowIso,
      });

      const sha256Hash = await computePacketSha256(rawPayload);
      const platformFeeUsd = Number((project.unitPayoutUsd * 0.035).toFixed(2));
      const grossAmountUsd = Number(
        (
          project.unitPayoutUsd +
          project.verifierStipendUsd +
          platformFeeUsd
        ).toFixed(2)
      );

      const newSample: EvidenceSample = {
        id: sampleId,
        projectId: project.id,
        regionId: region.id,
        collectorId: currentUser?.handle ?? `COL-${region.countryCode}-304`,
        collectorHandle:
          currentUser?.role === "collector"
            ? `${currentUser.name} · ${region.name}`
            : `Field_Scout · ${region.name}`,
        submittedAt: nowIso,
        stage: isSpoof ? "QUARANTINED" : "VERIFIER_REVIEW",
        answers: [
          {
            questionCode: "Q-FIELD-01",
            prompt: input.questionPrompt,
            response: input.answerText,
            dialectTerm: input.dialectTerm,
            translationNote: isSpoof
              ? "Flagged: response timing and coordinates fail corridor baseline."
              : `Captured via ${
                  input.recordedAudioMeta?.source === "LIVE_MIC"
                    ? "live device mic"
                    : "field form"
                } (${
                  input.capturedGps?.source === "DEVICE_GPS"
                    ? "browser GNSS"
                    : "parcel lock"
                }).`,
          },
          {
            questionCode: "Q-HP-CTRL",
            prompt: "Embedded regional honeypot control check",
            response: isSpoof
              ? "Mismatch against known local seasonal benchmark"
              : "Consistent with ground reference benchmark",
            isHoneypotControl: true,
          },
        ],
        audio: {
          clipId: `AUD-${region.countryCode}-${suffix}`,
          durationSeconds:
            input.recordedAudioMeta?.durationSeconds ??
            input.audioDurationSeconds,
          sampleRateHz: input.recordedAudioMeta?.sampleRateHz ?? 48000,
          language: region.languages[0] ?? "Local Dialect",
          dialect: region.subRegion,
          transcriptSnippet: input.audioTranscript,
          englishGloss: input.englishGloss,
          semanticMatchScore: isSpoof ? 0.68 : 0.96,
          waveformPeaks: isSpoof
            ? [0.16, 0.2, 0.18, 0.68, 0.72, 0.19, 0.17, 0.7, 0.22, 0.18, 0.16, 0.64, 0.2, 0.19, 0.17, 0.21]
            : [0.31, 0.62, 0.84, 0.54, 0.78, 0.94, 0.61, 0.45, 0.88, 0.71, 0.58, 0.91, 0.48, 0.76, 0.52, 0.36],
        },
        photo: {
          photoId: `IMG-${region.countryCode}-${suffix}`,
          subjectLabel: input.photoLabel,
          exifCapturedAt: nowIso,
          deviceModelHash: isSpoof ? "dev_clone_99f" : "dev_field_4a2",
          illuminanceLux: isSpoof ? 410 : 32400,
          visualVerificationTag: isSpoof
            ? "LOW_LIGHT_EXIF_ANOMALY"
            : "VERIFIED_OUTDOOR_FIELD_CAPTURE",
          aspectRatio: "16:10",
        },
        gps: {
          lat,
          lng,
          altitudeMeters:
            region.id === "cusco-peru"
              ? 3780
              : region.id === "nam-tra-my-vietnam"
                ? 1120
                : 12,
          accuracyMeters,
          geofenceStatus: isSpoof ? "OUTSIDE" : "INSIDE",
          zoneCode: `${region.countryCode}-LIVE-01`,
          capturedAt: nowIso,
        },
        fpicConsent: {
          consented: true,
          method: input.fpicMethod,
          language: region.languages[0] ?? "Local Dialect",
          consentStatementHash: `fpic_${sha256Hash.slice(0, 16)}`,
          timestamp: nowIso,
          witnessToken: `WIT-${region.countryCode}-09`,
          revocableWindowDays: 90,
        },
        sha256Hash,
        verifiedIntegrity: true,
        riskTriage: {
          riskLevel: isSpoof ? "High" : "Low",
          riskScore: isSpoof ? 86 : 11,
          aiPreAuditPassed: !isSpoof,
          aiPreAuditSummary: isSpoof
            ? "Auto-quarantined: outside corridor geofence (±24.5m drift), 124 km/h velocity spike, and failed honeypot control. Escrow frozen."
            : `96% dialect-to-answer semantic match; GNSS ±${accuracyMeters}m locked and valid FPIC witness hash.${
                input.tabSwitchWarnings
                  ? ` Exam tab-leave warnings: ${input.tabSwitchWarnings}.`
                  : ""
              }`,
          semanticConsistencyPercent: isSpoof ? 68 : 96,
          antiCollusion: {
            status: isSpoof ? "FLAGGED" : "CLEAR",
            ipSubnetCheck: isSpoof
              ? "Shared proxy subnet overlapping 2 enumerator IDs"
              : "Unique mobile relay · 0 collisions",
            gpsVelocityKmh: isSpoof ? 124.6 : 5.4,
            deviceClusterCount: isSpoof ? 2 : 1,
            cadenceSimilarityPercent: isSpoof ? 88 : 12,
          },
          honeypot: {
            embedded: true,
            status: isSpoof ? "FLAGGED" : "PASSED",
            controlCode: isSpoof ? "HP-SPOOF-TRAP" : "HP-CORRIDOR-OK",
            detail: isSpoof
              ? "Submitted benchmark value conflicts with verified local reference."
              : "Local control verification passed cleanly.",
          },
          recommendedRoute: isSpoof
            ? "DUAL_VERIFIER_QUARANTINE"
            : "SINGLE_VERIFIER_FAST_TRACK",
        },
        escrowTransactionId: escrowId,
      };

      const newEscrow: EscrowTransaction = {
        id: escrowId,
        projectId: project.id,
        sampleId,
        regionId: region.id,
        sponsorOrg: project.sponsorOrg,
        collectorId: newSample.collectorId,
        verifierId: "VER-NETWORK-01",
        baseCurrency: "USD",
        grossAmountUsd,
        platformFeeUsd,
        verifierStipendUsd: project.verifierStipendUsd,
        netCollectorPayoutUsd: project.unitPayoutUsd,
        localCurrency: region.localCurrency,
        fxRatePerUsd: region.fxPerUsd,
        netCollectorPayoutLocal: Number(
          (project.unitPayoutUsd * region.fxPerUsd).toFixed(
            region.localCurrency === "VND" ? 0 : 2
          )
        ),
        status: isSpoof ? "HELD_RISK_REVIEW" : "AUDIT_PENDING",
        createdAt: nowIso,
        ledgerHash: `0x${sha256Hash.slice(0, 4)}...${sha256Hash.slice(-4)}`,
      };

      setSamples((prev) => [newSample, ...prev]);
      setEscrow((prev) => [newEscrow, ...prev]);
      setProjects((prev) =>
        prev.map((p) =>
          p.id === project.id
            ? {
                ...p,
                pendingSamples: isSpoof ? p.pendingSamples : p.pendingSamples + 1,
                flaggedSamples: isSpoof ? p.flaggedSamples + 1 : p.flaggedSamples,
                updatedAt: nowIso,
              }
            : p
        )
      );

      void syncSampleToSupabase(newSample);
      void syncEscrowToSupabase(newEscrow);

      showToast({
        title: isSpoof
          ? `Spoof caught — ${sampleId} held`
          : `Sealed ${sampleId} with SHA-256`,
        description: isSpoof
          ? "Risk 86/100 · Escrow payout frozen."
          : `SHA-256 ${sha256Hash.slice(0, 12)}... · Ready for validation.`,
        tone: isSpoof ? "rose" : "emerald",
      });

      return newSample;
    },
    [currentUser, escrow.length, projects, samples.length, showToast]
  );

  const queueOfflinePacket = useCallback(
    async (input: SubmitFieldPacketInput): Promise<OfflineQueuedPacket> => {
      const project =
        projects.find((p) => p.id === input.projectId) ?? projects[0];
      const region = getRegionById(project.regionId);
      const raw = JSON.stringify({ ...input, queuedAt: new Date().toISOString() });
      const hash = await computePacketSha256(raw);
      const item: OfflineQueuedPacket = {
        queueId: `OFF-${hash.slice(0, 6).toUpperCase()}`,
        queuedAt: new Date().toISOString(),
        payload: input,
        sha256Preview: hash,
        estimatedBytes: new TextEncoder().encode(raw).length + 48000,
        regionLabel: `${region.name}, ${region.country}`,
      };
      setOfflineQueue((prev) => [item, ...prev]);
      showToast({
        title: `Saved offline (${item.queueId})`,
        description:
          "Sealed on-device with SHA-256. Will auto-sync when connection returns.",
        tone: "amber",
      });
      return item;
    },
    [projects, showToast]
  );

  const syncOfflineQueue = useCallback(async (): Promise<number> => {
    if (syncingQueueRef.current || offlineQueue.length === 0) return 0;
    syncingQueueRef.current = true;
    const items = [...offlineQueue];
    let count = 0;
    for (const item of items) {
      await submitFieldPacket(item.payload);
      count += 1;
    }
    setOfflineQueue([]);
    syncingQueueRef.current = false;
    showToast({
      title: `Auto-synced ${count} offline packet(s)`,
      description: supabaseConnected
        ? "Mirrored to Supabase & queued for cross-validation."
        : "Uploaded to workspace & queued for cross-validation.",
      tone: "emerald",
    });
    return count;
  }, [offlineQueue, showToast, submitFieldPacket, supabaseConnected]);

  // Listen to real browser online/offline transitions and auto-sync
  useEffect(() => {
    const handleOffline = () => setIsOfflineMode(true);
    const handleOnline = () => {
      setIsOfflineMode(false);
    };
    window.addEventListener("offline", handleOffline);
    window.addEventListener("online", handleOnline);
    return () => {
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("online", handleOnline);
    };
  }, []);

  // Auto-sync queued items whenever switching back online
  useEffect(() => {
    if (!isOfflineMode && offlineQueue.length > 0 && isHydrated) {
      const timer = window.setTimeout(() => {
        void syncOfflineQueue();
      }, 650);
      return () => window.clearTimeout(timer);
    }
  }, [isHydrated, isOfflineMode, offlineQueue.length, syncOfflineQueue]);

  const setOfflineMode = useCallback(
    (offline: boolean) => {
      setIsOfflineMode(offline);
      showToast({
        title: offline
          ? "Offline Field Mode enabled"
          : "Signal restored — syncing queue",
        description: offline
          ? "New packets save safely on-device with SHA-256."
          : offlineQueue.length > 0
            ? `Uploading ${offlineQueue.length} queued packet(s)...`
            : "Live connection active.",
        tone: offline ? "amber" : "emerald",
      });
    },
    [offlineQueue.length, showToast]
  );

  const certifyPacket = useCallback(
    (sampleId: string) => {
      const target = samples.find((s) => s.id === sampleId);
      if (!target || target.stage === "CERTIFIED") return;
      const settledAt = new Date().toISOString();

      let releasedTx: EscrowTransaction | null = null;
      setSamples((prev) =>
        prev.map((s) => {
          if (s.id === sampleId) {
            const updated: EvidenceSample = {
              ...s,
              stage: "CERTIFIED",
              verifierId: currentUser?.handle ?? "VER-QN-02",
              verifierHandle: currentUser?.name ?? "Clarifield Dialect Validator",
            };
            void syncSampleToSupabase(updated);
            return updated;
          }
          return s;
        })
      );

      setEscrow((prev) =>
        prev.map((tx) => {
          if (
            tx.id === target.escrowTransactionId ||
            tx.sampleId === sampleId
          ) {
            releasedTx = { ...tx, status: "RELEASED", settledAt };
            return releasedTx;
          }
          return tx;
        })
      );

      const matchedProject = projects.find((p) => p.id === target.projectId);
      if (matchedProject) {
        const updatedProj: Project = {
          ...matchedProject,
          verifiedSamples: matchedProject.verifiedSamples + 1,
          pendingSamples: Math.max(0, matchedProject.pendingSamples - 1),
          escrowReleasedUsd: Number(
            (
              matchedProject.escrowReleasedUsd + matchedProject.unitPayoutUsd
            ).toFixed(2)
          ),
          updatedAt: settledAt,
        };
        setProjects((prev) =>
          prev.map((p) => (p.id === target.projectId ? updatedProj : p))
        );
        void syncProjectToSupabase(updatedProj);
      }

      if (releasedTx) {
        void syncEscrowToSupabase(releasedTx);
      }

      setTrustScore((prev) => Math.min(100, prev + 1));

      const region = getRegionById(target.regionId);
      const txRef = escrow.find((tx) => tx.sampleId === sampleId);
      showToast({
        title: `${sampleId} certified & escrow settled`,
        description: txRef
          ? `${txRef.netCollectorPayoutLocal.toLocaleString("en-US")} ${region.localCurrency} released to collector wallet.`
          : `Local ${region.localCurrency} payout released.`,
        tone: "citron",
      });
    },
    [currentUser, escrow, projects, samples, showToast]
  );

  const quarantinePacket = useCallback(
    (sampleId: string) => {
      const target = samples.find((s) => s.id === sampleId);
      if (!target) return;

      setSamples((prev) =>
        prev.map((s) => {
          if (s.id === sampleId) {
            const updated: EvidenceSample = {
              ...s,
              stage: "QUARANTINED",
              riskTriage: {
                ...s.riskTriage,
                riskLevel: "High",
                riskScore: Math.max(s.riskTriage.riskScore, 78),
              },
            };
            void syncSampleToSupabase(updated);
            return updated;
          }
          return s;
        })
      );

      let heldTx: EscrowTransaction | null = null;
      setEscrow((prev) =>
        prev.map((tx) => {
          if (
            tx.id === target.escrowTransactionId ||
            tx.sampleId === sampleId
          ) {
            heldTx = { ...tx, status: "HELD_RISK_REVIEW" };
            return heldTx;
          }
          return tx;
        })
      );

      if (heldTx) {
        void syncEscrowToSupabase(heldTx);
      }

      showToast({
        title: `${sampleId} placed on forensic hold`,
        description: "Escrow frozen pending dual-validator review.",
        tone: "rose",
      });
    },
    [samples, showToast]
  );

  const resetDemoData = useCallback(() => {
    setProjects(SEED_PROJECTS);
    setSamples(SEED_EVIDENCE_SAMPLES);
    setEscrow(SEED_ESCROW_TRANSACTIONS);
    setOfflineQueue([]);
    setTrustScore(92);
    setExamCompleted(false);
    setExamTabWarnings(0);
    try {
      window.localStorage.removeItem(STATE_STORAGE_KEY);
      window.localStorage.removeItem(OFFLINE_QUEUE_KEY);
      window.localStorage.removeItem(TRUST_SCORE_KEY);
    } catch {
      // Ignore storage errors
    }
    showToast({
      title: "Seed corridors restored",
      description: "Nam Trà My, Mekong, Cusco, Rift Valley, Assam & Oaxaca reset.",
      tone: "cyan",
    });
  }, [showToast]);

  const openAgentDrawer = useCallback(
    (options?: {
      role?: ClarifieldRole;
      packetId?: string;
      prompt?: string;
    }) => {
      if (options?.role) setAgentDrawerRole(options.role);
      if (options?.packetId) setAgentDrawerPacketId(options.packetId);
      setAgentDrawerSeedPrompt(options?.prompt ?? null);
      setIsAgentDrawerOpen(true);
    },
    []
  );

  const closeAgentDrawer = useCallback(() => setIsAgentDrawerOpen(false), []);
  const clearAgentSeedPrompt = useCallback(
    () => setAgentDrawerSeedPrompt(null),
    []
  );

  const value = useMemo<ClarifieldContextValue>(
    () => ({
      projects,
      samples,
      escrow,
      supabaseConnected,
      supabaseStatus,
      isOfflineMode,
      setOfflineMode,
      offlineQueue,
      queueOfflinePacket,
      syncOfflineQueue,
      trustScore,
      examCompleted,
      examTabWarnings,
      recordExamResult,
      currentUser,
      isAuthModalOpen,
      authModalPreferredRole,
      openAuthModal,
      closeAuthModal,
      signInAsPersona,
      signInCustom,
      signOut,
      activeCorridorId,
      setActiveCorridorId,
      unlockAllChapters,
      createCampaign,
      submitFieldPacket,
      certifyPacket,
      quarantinePacket,
      resetDemoData,
      isAgentDrawerOpen,
      agentDrawerRole,
      agentDrawerPacketId,
      agentDrawerSeedPrompt,
      openAgentDrawer,
      closeAgentDrawer,
      clearAgentSeedPrompt,
      setAgentDrawerPacketId,
      expandedSampleId,
      setExpandedSampleId,
      isSearchOpen,
      setSearchOpen,
      toasts,
      showToast,
      dismissToast,
      copyWithToast,
    }),
    [
      projects,
      samples,
      escrow,
      supabaseConnected,
      supabaseStatus,
      isOfflineMode,
      setOfflineMode,
      offlineQueue,
      queueOfflinePacket,
      syncOfflineQueue,
      trustScore,
      examCompleted,
      examTabWarnings,
      recordExamResult,
      currentUser,
      isAuthModalOpen,
      authModalPreferredRole,
      openAuthModal,
      closeAuthModal,
      signInAsPersona,
      signInCustom,
      signOut,
      activeCorridorId,
      unlockAllChapters,
      createCampaign,
      submitFieldPacket,
      certifyPacket,
      quarantinePacket,
      resetDemoData,
      isAgentDrawerOpen,
      agentDrawerRole,
      agentDrawerPacketId,
      agentDrawerSeedPrompt,
      openAgentDrawer,
      closeAgentDrawer,
      clearAgentSeedPrompt,
      expandedSampleId,
      isSearchOpen,
      toasts,
      showToast,
      dismissToast,
      copyWithToast,
    ]
  );

  return (
    <ClarifieldContext.Provider value={value}>
      {children}
      <ToastViewport />
      <CommandSpotlight />
      <AuthModal />
      <PacketForensicModal />
      {isAgentDrawerOpen ? <AgentAuditDrawer /> : null}
    </ClarifieldContext.Provider>
  );
}

export function useClarifield(): ClarifieldContextValue {
  const ctx = useContext(ClarifieldContext);
  if (!ctx) {
    throw new Error("useClarifield must be used inside ClarifieldProvider");
  }
  return ctx;
}
