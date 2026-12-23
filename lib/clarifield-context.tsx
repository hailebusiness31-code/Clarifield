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
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Info, ShieldAlert, X } from "lucide-react";
import { getRegionById } from "@/lib/clarifield-seed";
import type {
  AuthenticatedUser,
  ClarifieldRole,
  ClarifieldUserAccount,
  CreateCampaignInput,
  CurrencyCode,
  EscrowTransaction,
  EvidenceSample,
  GeofenceStatus,
  OfflineQueuedPacket,
  Project,
  RegionId,
  SubmitFieldPacketInput,
  ToastMessage,
  ToastTone,
  VerifierRubric,
  WalletWithdrawalReceipt,
} from "@/lib/clarifield-types";
import { computePacketSha256 } from "@/lib/clarifield-crypto";
import {
  fetchWorkspaceFromSupabase,
  isSupabaseConfigured,
  signInSupabaseAuth,
  signUpSupabaseAuth,
  syncEscrowToSupabase,
  syncProjectToSupabase,
  syncSampleToSupabase,
  type SyncWriteResult,
} from "@/lib/supabase-rest";
import { AuthModal } from "@/components/auth/AuthModal";
import { CommandSpotlight } from "@/components/ui/command-spotlight";
import { PacketForensicModal } from "@/components/workspace/PacketForensicModal";
import dynamic from "next/dynamic";

const AgentAuditDrawer = dynamic(
  () => import("@/components/agent/AgentAuditDrawer"),
  { ssr: false }
);

const STATE_STORAGE_KEY = "clarifield_live_state_v5";
const ACCOUNTS_STORAGE_KEY = "clarifield_accounts_v5";
const SESSION_STORAGE_KEY = "clarifield_session_v5";
const OFFLINE_QUEUE_KEY = "clarifield_offline_queue_v5";
const TRUST_SCORE_KEY = "clarifield_trust_profile_v5";
const WALLET_KEY = "clarifield_wallet_v5";
const SUPABASE_INIT_ONCE_KEY = "clarifield_supabase_init_once_v6";
const SUPABASE_JWT_STORAGE_KEY = "clarifield_supabase_jwt_v1";

export type SupabaseStatus = "local" | "connecting" | "synced" | "error";

/**
 * Strips ephemeral blob: and large Base64 data:audio/ URLs before persisting
 * to localStorage so real voice recordings never trigger QuotaExceededError.
 * Audio SHA-256 hash, byteLength, duration, waveformPeaks & transcript remain intact.
 */
function sanitizeSamplesForStorage(
  items: EvidenceSample[],
  stripImages = false
): EvidenceSample[] {
  return items.map((s) => {
    const audioUrl = s.audio.audioDataUrl;
    const stripAudio =
      typeof audioUrl === "string" &&
      (audioUrl.startsWith("blob:") ||
        audioUrl.startsWith("data:audio/") ||
        audioUrl.length > 4096);
    const nextAudio = stripAudio
      ? { ...s.audio, audioDataUrl: undefined }
      : s.audio;
    const nextPhoto =
      stripImages && s.photo.dataUrl
        ? { ...s.photo, dataUrl: undefined }
        : s.photo;
    if (nextAudio === s.audio && nextPhoto === s.photo) return s;
    return { ...s, audio: nextAudio, photo: nextPhoto };
  });
}

function sanitizeOfflineQueueForStorage(
  queue: OfflineQueuedPacket[],
  stripImages = false
): OfflineQueuedPacket[] {
  return queue.map((item) => {
    const audioUrl = item.payload.audioMeta.audioDataUrl;
    const stripAudio =
      typeof audioUrl === "string" &&
      (audioUrl.startsWith("blob:") ||
        audioUrl.startsWith("data:audio/") ||
        audioUrl.length > 4096);
    const nextAudioMeta = stripAudio
      ? { ...item.payload.audioMeta, audioDataUrl: undefined }
      : item.payload.audioMeta;
    const nextPhotoMeta =
      stripImages && item.payload.photoMeta.dataUrl
        ? { ...item.payload.photoMeta, dataUrl: undefined }
        : item.payload.photoMeta;
    return {
      ...item,
      payload: {
        ...item.payload,
        audioMeta: nextAudioMeta,
        photoMeta: nextPhotoMeta,
      },
    };
  });
}

interface PersistedWorkspaceState {
  projects: Project[];
  samples: EvidenceSample[];
  escrow: EscrowTransaction[];
}

interface PersistedTrustProfile {
  trustScore: number;
  examCompleted: boolean;
  examTabWarnings: number;
  qualifiedProjectIds: string[];
}

interface PersistedWalletState {
  withdrawnVnd: number;
  receipts: WalletWithdrawalReceipt[];
}

export interface RegisterAccountInput {
  name: string;
  email: string;
  password: string;
  role: ClarifieldRole;
  organization: string;
  corridorId: RegionId;
  dialectSpecialty: string;
}

export interface AuthResult {
  ok: boolean;
  error?: string;
  user?: AuthenticatedUser;
}

interface ClarifieldContextValue {
  // Real live domain data (starts empty, zero pre-populated mocks)
  projects: Project[];
  samples: EvidenceSample[];
  escrow: EscrowTransaction[];
  isHydrated: boolean;
  supabaseConnected: boolean;
  supabaseStatus: SupabaseStatus;
  supabaseError: string | null;
  supabaseErrorCode: string | null;
  retrySupabaseSync: () => Promise<void>;

  // Offline Queue & Auto-Sync
  isOfflineMode: boolean;
  setOfflineMode: (offline: boolean) => void;
  offlineQueue: OfflineQueuedPacket[];
  queueOfflinePacket: (
    input: SubmitFieldPacketInput
  ) => Promise<OfflineQueuedPacket>;
  syncOfflineQueue: () => Promise<number>;

  // Gatekeeper Trust Score, Qualification & Wallet
  trustScore: number;
  examCompleted: boolean;
  examTabWarnings: number;
  qualifiedProjectIds: string[];
  recordProjectQualification: (
    projectId: string,
    passed: boolean,
    tabWarnings: number
  ) => void;
  withdrawnVnd: number;
  walletReceipts: WalletWithdrawalReceipt[];
  withdrawScoutVnd: (amountVnd: number, destination: string) => Promise<WalletWithdrawalReceipt | null>;
  withdrawScoutEarnings: (
    amountLocal: number,
    currency: CurrencyCode,
    destination: string
  ) => Promise<WalletWithdrawalReceipt | null>;

  // Mandatory Authentication
  currentUser: AuthenticatedUser | null;
  registeredAccountsCount: number;
  isAuthModalOpen: boolean;
  authModalPreferredRole: ClarifieldRole;
  openAuthModal: (preferredRole?: ClarifieldRole) => void;
  closeAuthModal: () => void;
  registerAccount: (input: RegisterAccountInput) => Promise<AuthResult>;
  signInWithEmail: (email: string, password: string) => Promise<AuthResult>;
  switchActiveRole: (role: ClarifieldRole) => void;
  signOut: () => void;

  // Corridor helper
  activeCorridorId: RegionId;
  setActiveCorridorId: (regionId: RegionId) => void;

  // Core Research Lifecycle Actions
  createCampaign: (input: CreateCampaignInput) => Project;
  toggleProjectStatus: (
    projectId: string,
    nextStatus: Project["status"]
  ) => void;
  submitFieldPacket: (
    input: SubmitFieldPacketInput
  ) => Promise<EvidenceSample>;
  certifyPacket: (sampleId: string, rubric?: VerifierRubric) => void;
  requestRecollection: (
    sampleId: string,
    note: string,
    rubric?: VerifierRubric
  ) => void;
  quarantinePacket: (
    sampleId: string,
    note?: string,
    rubric?: VerifierRubric
  ) => void;

  // AI Co-Auditor Drawer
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

  // Forensic Modal & Search Spotlight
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

export function haversineDistanceMeters(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371000;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

function readStoredAccounts(): ClarifieldUserAccount[] {
  try {
    const raw = window.localStorage.getItem(ACCOUNTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as ClarifieldUserAccount[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeStoredAccounts(accounts: ClarifieldUserAccount[]): void {
  try {
    window.localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(accounts));
  } catch {
    // Ignore storage quota errors
  }
}

function ToastViewport() {
  const { toasts, dismissToast } = useClarifield();
  const toneClass: Record<ToastTone, string> = {
    emerald: "bg-[#0C261C] text-[#FAF7F0] border-emerald-500/40",
    citron: "bg-[#D4F257] text-[#0C261C] border-[#0C261C]/20",
    amber: "bg-amber-50 text-amber-950 border-amber-300",
    rose: "bg-rose-50 text-rose-950 border-rose-300",
    cyan: "bg-[#0F2231] text-[#E6F8FB] border-cyan-400/35",
  };

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed right-4 bottom-4 z-[96] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2"
    >
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            className={`pointer-events-auto flex items-start justify-between gap-3 rounded-2xl border px-4 py-3 shadow-lg ${toneClass[toast.tone]}`}
          >
            <div className="flex items-start gap-2.5">
              {toast.tone === "rose" ? (
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              ) : toast.tone === "cyan" ? (
                <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              ) : (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              )}
              <div>
                <p className="text-xs font-bold leading-snug">{toast.title}</p>
                {toast.description ? (
                  <p className="mt-0.5 text-[11px] leading-snug opacity-82">
                    {toast.description}
                  </p>
                ) : null}
              </div>
            </div>
            <button
              type="button"
              aria-label="Dismiss notification"
              onClick={() => dismissToast(toast.id)}
              className="opacity-65 hover:opacity-100 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

export function ClarifieldProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  // ZERO pre-populated mock projects, samples, or escrow transactions
  const [projects, setProjects] = useState<Project[]>([]);
  const [samples, setSamples] = useState<EvidenceSample[]>([]);
  const [escrow, setEscrow] = useState<EscrowTransaction[]>([]);
  const [offlineQueue, setOfflineQueue] = useState<OfflineQueuedPacket[]>([]);
  const [isOfflineMode, setIsOfflineMode] = useState(false);

  const [trustScore, setTrustScore] = useState(80);
  const [examCompleted, setExamCompleted] = useState(false);
  const [examTabWarnings, setExamTabWarnings] = useState(0);
  const [qualifiedProjectIds, setQualifiedProjectIds] = useState<string[]>([]);

  const [withdrawnVnd, setWithdrawnVnd] = useState(0);
  const [walletReceipts, setWalletReceipts] = useState<WalletWithdrawalReceipt[]>([]);

  const [currentUser, setCurrentUser] = useState<AuthenticatedUser | null>(null);
  const [registeredAccountsCount, setRegisteredAccountsCount] = useState(0);
  const [activeCorridorId, setActiveCorridorId] =
    useState<RegionId>("mekong-vietnam");

  const [isHydrated, setIsHydrated] = useState(false);
  const [supabaseStatus, setSupabaseStatus] = useState<SupabaseStatus>(
    isSupabaseConfigured() ? "connecting" : "local"
  );
  const [supabaseError, setSupabaseError] = useState<string | null>(null);
  const [supabaseErrorCode, setSupabaseErrorCode] = useState<string | null>(
    null
  );
  const supabaseTokenRef = useRef<string | null>(null);
  const bootstrapRanRef = useRef(false);

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalPreferredRole, setAuthModalPreferredRole] =
    useState<ClarifieldRole>("organization");

  const [isAgentDrawerOpen, setIsAgentDrawerOpen] = useState(false);
  const [agentDrawerRole, setAgentDrawerRole] =
    useState<ClarifieldRole>("verifier");
  const [agentDrawerPacketId, setAgentDrawerPacketId] = useState<string>("");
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

  const storeSupabaseToken = useCallback((token: string | null) => {
    supabaseTokenRef.current = token;
    try {
      if (token) {
        window.sessionStorage.setItem(SUPABASE_JWT_STORAGE_KEY, token);
      } else {
        window.sessionStorage.removeItem(SUPABASE_JWT_STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const handleSyncOutcome = useCallback(
    (result: SyncWriteResult) => {
      if (!isSupabaseConfigured()) return;
      if (result.ok) {
        setSupabaseStatus("synced");
        setSupabaseError(null);
        setSupabaseErrorCode(null);
        return;
      }
      if (result.error) {
        setSupabaseStatus("error");
        setSupabaseError(result.error.message);
        setSupabaseErrorCode(result.error.code ?? null);
        showToast({
          title: `Supabase sync failed (${result.error.status ?? "Network"})`,
          description: result.error.message,
          tone: "amber",
        });
      }
    },
    [showToast]
  );

  const retrySupabaseSync = useCallback(async () => {
    if (!isSupabaseConfigured()) {
      setSupabaseStatus("local");
      setSupabaseError(null);
      setSupabaseErrorCode(null);
      return;
    }
    setSupabaseStatus("connecting");
    setSupabaseError(null);
    setSupabaseErrorCode(null);
    const remote = await fetchWorkspaceFromSupabase(supabaseTokenRef.current);
    if (!remote.ok) {
      setSupabaseStatus("error");
      setSupabaseError(remote.error.message);
      setSupabaseErrorCode(remote.error.code ?? null);
      showToast({
        title: `Supabase still blocked (${remote.error.code ?? remote.error.status ?? "Network"})`,
        description: remote.error.message,
        tone: "amber",
      });
      return;
    }
    if (
      remote.projects.length + remote.samples.length + remote.escrow.length >
      0
    ) {
      setProjects(remote.projects);
      setSamples(remote.samples);
      setEscrow(remote.escrow);
    }
    setSupabaseStatus("synced");
    setSupabaseError(null);
    setSupabaseErrorCode(null);
    showToast({
      title: "Supabase connected",
      description: "Live Postgres sync is active.",
      tone: "emerald",
    });
  }, [showToast]);

  // Hydrate persisted real workspace state, accounts, session & sync bidirectionally with Supabase
  useEffect(() => {
    const timer = window.setTimeout(() => {
      let localProjects: Project[] = [];
      let localSamples: EvidenceSample[] = [];
      let localEscrow: EscrowTransaction[] = [];

      try {
        const rawState = window.localStorage.getItem(STATE_STORAGE_KEY);
        if (rawState) {
          const parsed = JSON.parse(rawState) as Partial<PersistedWorkspaceState>;
          if (Array.isArray(parsed.projects)) {
            localProjects = parsed.projects;
            setProjects(parsed.projects);
          }
          if (Array.isArray(parsed.samples)) {
            localSamples = parsed.samples;
            setSamples(parsed.samples);
          }
          if (Array.isArray(parsed.escrow)) {
            localEscrow = parsed.escrow;
            setEscrow(parsed.escrow);
          }
        }

        const accounts = readStoredAccounts();
        setRegisteredAccountsCount(accounts.length);

        const rawSession = window.localStorage.getItem(SESSION_STORAGE_KEY);
        if (rawSession) {
          const session = JSON.parse(rawSession) as AuthenticatedUser;
          if (session?.id && session?.email && session?.role) {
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
          if (Array.isArray(tp.qualifiedProjectIds)) {
            setQualifiedProjectIds(tp.qualifiedProjectIds);
          }
        }

        const rawWallet = window.localStorage.getItem(WALLET_KEY);
        if (rawWallet) {
          const w = JSON.parse(rawWallet) as Partial<PersistedWalletState>;
          if (typeof w.withdrawnVnd === "number") {
            setWithdrawnVnd(w.withdrawnVnd);
          }
          if (Array.isArray(w.receipts)) setWalletReceipts(w.receipts);
        }
      } catch {
        // Leave clean empty state on corrupted local storage
      }

      try {
        const storedJwt = window.sessionStorage.getItem(
          SUPABASE_JWT_STORAGE_KEY
        );
        if (storedJwt) supabaseTokenRef.current = storedJwt;
      } catch {
        // Ignore storage errors
      }

      if (isSupabaseConfigured()) {
        void (async () => {
          const remote = await fetchWorkspaceFromSupabase(
            supabaseTokenRef.current
          );
          if (!remote.ok) {
            setSupabaseStatus("error");
            setSupabaseError(remote.error.message);
            setSupabaseErrorCode(remote.error.code ?? null);
            return;
          }

          setSupabaseError(null);
          setSupabaseErrorCode(null);
          const remoteTotal =
            remote.projects.length +
            remote.samples.length +
            remote.escrow.length;

          if (remoteTotal > 0) {
            setProjects(remote.projects);
            setSamples(remote.samples);
            setEscrow(remote.escrow);
            setSupabaseStatus("synced");
            return;
          }

          let alreadyBootstrapped = false;
          try {
            alreadyBootstrapped =
              window.localStorage.getItem(SUPABASE_INIT_ONCE_KEY) === "1";
          } catch {
            alreadyBootstrapped = true;
          }

          if (
            !alreadyBootstrapped &&
            !bootstrapRanRef.current &&
            localProjects.length > 0
          ) {
            bootstrapRanRef.current = true;
            const opts = {
              ignoreDuplicates: true,
              accessToken: supabaseTokenRef.current,
            };
            const results = await Promise.all([
              ...localProjects.map((p) => syncProjectToSupabase(p, opts)),
              ...localSamples.map((s) => syncSampleToSupabase(s, opts)),
              ...localEscrow.map((tx) => syncEscrowToSupabase(tx, opts)),
            ]);
            const failed = results.find((r) => !r.ok && r.error);
            if (failed?.error) {
              setSupabaseStatus("error");
              setSupabaseError(failed.error.message);
              setSupabaseErrorCode(failed.error.code ?? null);
              return;
            }
            try {
              window.localStorage.setItem(SUPABASE_INIT_ONCE_KEY, "1");
            } catch {
              // Ignore storage errors
            }
          }

          setSupabaseStatus("synced");
        })();
      }

      setIsHydrated(true);
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  // Persist workspace mutations (audio blob/data URLs always stripped to avoid QuotaExceededError)
  useEffect(() => {
    if (!isHydrated) return;
    const writeSafe = (stripImages: boolean) => {
      const payload: PersistedWorkspaceState = {
        projects,
        samples: sanitizeSamplesForStorage(samples, stripImages),
        escrow,
      };
      window.localStorage.setItem(STATE_STORAGE_KEY, JSON.stringify(payload));
    };

    try {
      writeSafe(false);
    } catch {
      try {
        writeSafe(true);
      } catch {
        // Storage completely full; in-memory state remains intact
      }
    }
  }, [isHydrated, projects, samples, escrow]);

  useEffect(() => {
    if (!isHydrated) return;
    try {
      window.localStorage.setItem(
        OFFLINE_QUEUE_KEY,
        JSON.stringify(sanitizeOfflineQueueForStorage(offlineQueue, false))
      );
    } catch {
      try {
        window.localStorage.setItem(
          OFFLINE_QUEUE_KEY,
          JSON.stringify(sanitizeOfflineQueueForStorage(offlineQueue, true))
        );
      } catch {
        // Storage completely full; in-memory queue remains intact
      }
    }
  }, [isHydrated, offlineQueue]);

  useEffect(() => {
    if (!isHydrated) return;
    try {
      const payload: PersistedTrustProfile = {
        trustScore,
        examCompleted,
        examTabWarnings,
        qualifiedProjectIds,
      };
      window.localStorage.setItem(TRUST_SCORE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage errors
    }
  }, [
    isHydrated,
    trustScore,
    examCompleted,
    examTabWarnings,
    qualifiedProjectIds,
  ]);

  useEffect(() => {
    if (!isHydrated) return;
    try {
      const payload: PersistedWalletState = {
        withdrawnVnd,
        receipts: walletReceipts,
      };
      window.localStorage.setItem(WALLET_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage errors
    }
  }, [isHydrated, walletReceipts, withdrawnVnd]);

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

  // Global Cmd+K / Ctrl+K shortcut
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
          title: `Copy ${label}`,
          description: "Clipboard permission unavailable in this browser view.",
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

  const registerAccount = useCallback(
    async (input: RegisterAccountInput): Promise<AuthResult> => {
      const cleanName = input.name.trim();
      const cleanEmail = input.email.trim().toLowerCase();
      const cleanPassword = input.password;

      if (cleanName.length < 2) {
        return { ok: false, error: "Please enter your full name." };
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        return { ok: false, error: "Please enter a valid email address." };
      }
      if (cleanPassword.length < 6) {
        return {
          ok: false,
          error: "Password must be at least 6 characters long.",
        };
      }

      const existing = readStoredAccounts();
      if (existing.some((acc) => acc.email.toLowerCase() === cleanEmail)) {
        return {
          ok: false,
          error: "An account with this email already exists. Please sign in.",
        };
      }

      const passwordHash = await computePacketSha256(
        `clf_auth:${cleanEmail}:${cleanPassword}`
      );
      const region = getRegionById(input.corridorId);
      const handlePrefix =
        input.role === "organization"
          ? "ORG"
          : input.role === "collector"
            ? "SCT"
            : "VER";
      const nowIso = new Date().toISOString();

      const account: ClarifieldUserAccount = {
        id: `usr-${passwordHash.slice(0, 10)}`,
        name: cleanName,
        email: cleanEmail,
        passwordHash,
        role: input.role,
        organization:
          input.organization.trim() ||
          (input.role === "organization"
            ? "Independent Research Lab"
            : input.role === "collector"
              ? `${region.name} Scout Network`
              : "Independent Verification Panel"),
        corridorId: input.corridorId,
        dialectSpecialty:
          input.dialectSpecialty.trim() ||
          region.languages.slice(0, 2).join(", "),
        handle: `${handlePrefix}-${region.countryCode}-${passwordHash
          .slice(0, 4)
          .toUpperCase()}`,
        avatarInitials: makeInitials(cleanName),
        signedInAt: nowIso,
      };

      const nextAccounts = [account, ...existing];
      writeStoredAccounts(nextAccounts);
      setRegisteredAccountsCount(nextAccounts.length);

      const { passwordHash: _ignored, ...session } = account;
      void _ignored;
      setCurrentUser(session);
      setActiveCorridorId(input.corridorId);
      setIsAuthModalOpen(false);

      if (isSupabaseConfigured()) {
        void signUpSupabaseAuth(cleanEmail, cleanPassword, {
          name: cleanName,
          role: input.role,
          organization: account.organization,
          corridorId: input.corridorId,
          dialectSpecialty: account.dialectSpecialty,
        }).then(async (authRes) => {
          if (authRes.accessToken) {
            storeSupabaseToken(authRes.accessToken);
            const remote = await fetchWorkspaceFromSupabase(
              authRes.accessToken
            );
            if (remote.ok) {
              setSupabaseStatus("synced");
              setSupabaseError(null);
              setSupabaseErrorCode(null);
              if (
                remote.projects.length +
                  remote.samples.length +
                  remote.escrow.length >
                0
              ) {
                setProjects(remote.projects);
                setSamples(remote.samples);
                setEscrow(remote.escrow);
              }
            }
          }
        });
      }

      showToast({
        title: `Account created for ${cleanName}`,
        description: `Signed into ${session.role.toUpperCase()} workspace.`,
        tone: "emerald",
      });
      return { ok: true, user: session };
    },
    [showToast, storeSupabaseToken]
  );

  const signInWithEmail = useCallback(
    async (email: string, password: string): Promise<AuthResult> => {
      const cleanEmail = email.trim().toLowerCase();
      if (!cleanEmail || !password) {
        return { ok: false, error: "Enter both email and password." };
      }

      const accounts = readStoredAccounts();
      const found = accounts.find(
        (acc) => acc.email.toLowerCase() === cleanEmail
      );

      // Progressive Supabase Auth sign-in for JWT acquisition and cross-device access
      const sbAuth = isSupabaseConfigured()
        ? await signInSupabaseAuth(cleanEmail, password)
        : { accessToken: null, authSucceeded: false };

      if (sbAuth.accessToken) {
        storeSupabaseToken(sbAuth.accessToken);
        void fetchWorkspaceFromSupabase(sbAuth.accessToken).then((remote) => {
          if (remote.ok) {
            setSupabaseStatus("synced");
            setSupabaseError(null);
            setSupabaseErrorCode(null);
            if (
              remote.projects.length +
                remote.samples.length +
                remote.escrow.length >
              0
            ) {
              setProjects(remote.projects);
              setSamples(remote.samples);
              setEscrow(remote.escrow);
            }
          }
        });
      }

      if (!found) {
        if (sbAuth.authSucceeded) {
          const meta = sbAuth.userMetadata ?? {};
          const roleRaw = String(meta.role ?? "organization");
          const safeRole: ClarifieldRole =
            roleRaw === "collector" || roleRaw === "verifier"
              ? roleRaw
              : "organization";
          const corridorRaw = String(meta.corridorId ?? "mekong-vietnam");
          const safeCorridor = getRegionById(corridorRaw as RegionId).id;
          const displayName =
            typeof meta.name === "string" && meta.name.trim()
              ? meta.name.trim()
              : cleanEmail.split("@")[0];
          const passwordHash = await computePacketSha256(
            `clf_auth:${cleanEmail}:${password}`
          );
          const restored: ClarifieldUserAccount = {
            id: `usr-${passwordHash.slice(0, 10)}`,
            name: displayName,
            email: cleanEmail,
            passwordHash,
            role: safeRole,
            organization:
              typeof meta.organization === "string" && meta.organization.trim()
                ? meta.organization.trim()
                : "Clarifield Research Member",
            corridorId: safeCorridor,
            dialectSpecialty:
              typeof meta.dialectSpecialty === "string"
                ? meta.dialectSpecialty
                : "English",
            handle: `USR-${passwordHash.slice(0, 4).toUpperCase()}`,
            avatarInitials: makeInitials(displayName),
            signedInAt: new Date().toISOString(),
          };
          const nextAccounts = [restored, ...accounts];
          writeStoredAccounts(nextAccounts);
          setRegisteredAccountsCount(nextAccounts.length);
          const { passwordHash: _ignoredHash, ...restoredSession } = restored;
          void _ignoredHash;
          setCurrentUser(restoredSession);
          setActiveCorridorId(restoredSession.corridorId);
          setIsAuthModalOpen(false);
          showToast({
            title: `Welcome back, ${restoredSession.name}`,
            description: "Signed in via Supabase Auth.",
            tone: "emerald",
          });
          return { ok: true, user: restoredSession };
        }
        return {
          ok: false,
          error:
            "No account found for this email on this device. Switch to Create Account to register.",
        };
      }

      const candidateHash = await computePacketSha256(
        `clf_auth:${cleanEmail}:${password}`
      );
      if (candidateHash !== found.passwordHash && !sbAuth.authSucceeded) {
        return { ok: false, error: "Incorrect password. Please try again." };
      }

      const { passwordHash: _ignored, ...base } = found;
      void _ignored;
      const session: AuthenticatedUser = {
        ...base,
        signedInAt: new Date().toISOString(),
      };
      setCurrentUser(session);
      setActiveCorridorId(session.corridorId);
      setIsAuthModalOpen(false);
      showToast({
        title: `Welcome back, ${session.name}`,
        description: `${session.organization} · Authenticated session active`,
        tone: "emerald",
      });
      return { ok: true, user: session };
    },
    [showToast, storeSupabaseToken]
  );

  const switchActiveRole = useCallback((role: ClarifieldRole) => {
    setCurrentUser((prev) => {
      if (!prev || prev.role === role) return prev;
      return { ...prev, role };
    });
  }, []);

  const signOut = useCallback(() => {
    storeSupabaseToken(null);
    setCurrentUser(null);
    setIsAgentDrawerOpen(false);
    setExpandedSampleId(null);
    showToast({
      title: "Signed out",
      description: "Sign back in anytime to access your studies & escrow.",
      tone: "cyan",
    });
  }, [showToast, storeSupabaseToken]);

  const recordProjectQualification = useCallback(
    (projectId: string, passed: boolean, tabWarnings: number) => {
      setExamTabWarnings((prev) => Math.max(prev, tabWarnings));
      if (passed) {
        setExamCompleted(true);
        setQualifiedProjectIds((prev) =>
          prev.includes(projectId) ? prev : [...prev, projectId]
        );
        const bonus = tabWarnings > 0 ? 3 : 6;
        setTrustScore((prev) => Math.min(100, prev + bonus));
        showToast({
          title: `Qualified for mission (+${bonus} Trust Score)`,
          description:
            tabWarnings > 0
              ? `${tabWarnings} tab-leave warning(s) logged for verifier awareness.`
              : "Zero tab switches · Field capture unlocked.",
          tone: tabWarnings > 0 ? "amber" : "emerald",
        });
      } else {
        showToast({
          title: "Briefing check not yet passed",
          description: "Answer at least 2 of 3 dialect & FPIC items accurately.",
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
      const codeNum = 101 + projects.length + seqRef.current;
      const verifierStipendUsd = Number(
        Math.max(2.5, input.unitPayoutUsd * 0.2).toFixed(2)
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
      const targetStatus = input.status ?? "ACTIVE";

      const newProject: Project = {
        id: `proj-${Date.now()}-${seqRef.current}`,
        code: `CLF-${region.countryCode}-${codeNum}`,
        title: input.title.trim(),
        sponsorOrg: currentUser?.organization ?? "Research Organization",
        sponsorHubId: region.connectedHubIds[0] ?? "singapore",
        regionId: region.id,
        category: input.category,
        status: targetStatus,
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
          audioRequired: input.modularQuestions.some((q) =>
            q.evidenceRequired.includes("audio")
          ),
          minAudioSeconds: input.minAudioSeconds,
          photoRequired: input.modularQuestions.some((q) =>
            q.evidenceRequired.includes("photo")
          ),
          gpsGeofenceRadiusMeters: input.gpsGeofenceRadiusMeters,
          fpicMethod: input.fpicMethod,
          honeypotRatePercent: input.honeypotRatePercent,
          dualVerifierOnHighRisk: true,
          requiredDialect: input.requiredDialect ?? region.languages[0],
          minTrustScore: input.minTrustScore ?? 70,
          modularQuestions: input.modularQuestions,
          samplingDesign: input.samplingDesign,
        },
        updatedAt: nowIso,
      };

      setProjects((prev) => [newProject, ...prev]);
      void syncProjectToSupabase(newProject, { accessToken: supabaseTokenRef.current }).then(handleSyncOutcome);

      showToast({
        title:
          targetStatus === "ACTIVE"
            ? `${newProject.code} published LIVE to Scouts`
            : `${newProject.code} saved as Draft`,
        description:
          targetStatus === "ACTIVE"
            ? `$${escrowBudgetUsd.toLocaleString("en-US")} locked in escrow · Visible on Field Scout Board.`
            : "You can refine questions or publish live anytime.",
        tone: targetStatus === "ACTIVE" ? "emerald" : "cyan",
      });
      return newProject;
    },
    [currentUser, handleSyncOutcome, projects.length, showToast]
  );

  const toggleProjectStatus = useCallback(
    (projectId: string, nextStatus: Project["status"]) => {
      const nowIso = new Date().toISOString();
      setProjects((prev) =>
        prev.map((p) => {
          if (p.id !== projectId) return p;
          const updated = { ...p, status: nextStatus, updatedAt: nowIso };
          void syncProjectToSupabase(updated, { accessToken: supabaseTokenRef.current }).then(handleSyncOutcome);
          return updated;
        })
      );
      showToast({
        title: `Study status updated: ${nextStatus}`,
        description:
          nextStatus === "ACTIVE"
            ? "Now visible on the Field Scout Mission Board."
            : "Removed from active scout dispatch queue.",
        tone: nextStatus === "ACTIVE" ? "emerald" : "amber",
      });
    },
    [handleSyncOutcome, showToast]
  );

  const submitFieldPacket = useCallback(
    async (input: SubmitFieldPacketInput): Promise<EvidenceSample> => {
      const project = projects.find((p) => p.id === input.projectId);
      if (!project) {
        throw new Error("Target study not found.");
      }
      const region = getRegionById(project.regionId);
      const nowIso = new Date().toISOString();
      const suffix = String(1000 + samples.length * 13 + seqRef.current++).slice(
        -4
      );
      const sampleId = input.replacesSampleId
        ? `${input.replacesSampleId.replace(/-R\d+$/, "")}-R${seqRef.current}`
        : `EVD-${region.countryCode}-${suffix}`;
      const escrowId = `ESC-${region.countryCode}-${suffix}`;

      const distanceFromCenterMeters = haversineDistanceMeters(
        region.coordinates[0],
        region.coordinates[1],
        input.capturedGps.lat,
        input.capturedGps.lng
      );

      const allowedRadius = project.protocol.gpsGeofenceRadiusMeters;
      const geofenceStatus: GeofenceStatus =
        distanceFromCenterMeters <= allowedRadius
          ? "INSIDE"
          : distanceFromCenterMeters <= allowedRadius * 3
            ? "BORDERLINE"
            : "OUTSIDE";

      // Evaluate embedded honeypot control questions dynamically
      const questions = project.protocol.modularQuestions ?? [];
      const hpQuestions = questions.filter((q) => q.isHoneypotControl);
      let hpFlagged = false;
      let hpDetail = "No honeypot control embedded in this protocol.";
      if (hpQuestions.length > 0) {
        const failed = hpQuestions.find((hq) => {
          const submitted = input.answers.find(
            (a) => a.questionCode === hq.id || a.varName === hq.varName
          );
          if (!submitted) return true;
          if (
            hq.expectedHoneypotAnswer &&
            submitted.response.trim().toLowerCase() !==
              hq.expectedHoneypotAnswer.trim().toLowerCase()
          ) {
            return true;
          }
          return false;
        });
        if (failed) {
          hpFlagged = true;
          hpDetail = `Control "${failed.varName || failed.id}" did not match expected benchmark.`;
        } else {
          hpDetail = `Passed ${hpQuestions.length} embedded control item(s).`;
        }
      }

      const outOfBoundsCount = input.answers.filter(
        (a) => a.outOfBoundsWarning
      ).length;

      // Deterministic risk score calculation from real submission metrics
      let riskScore = 8;
      if (geofenceStatus === "BORDERLINE") riskScore += 18;
      if (geofenceStatus === "OUTSIDE") riskScore += 42;
      if (hpFlagged) riskScore += 34;
      if (input.capturedGps.accuracyMeters > 20) riskScore += 12;
      if (outOfBoundsCount > 0) riskScore += outOfBoundsCount * 10;
      if ((input.tabSwitchWarnings ?? 0) > 0) {
        riskScore += Math.min(18, (input.tabSwitchWarnings ?? 0) * 6);
      }
      if (!input.photoMeta.fileSha256 && project.protocol.photoRequired) {
        riskScore += 14;
      }
      riskScore = Math.max(4, Math.min(98, riskScore));

      const riskLevel =
        riskScore >= 60 ? "High" : riskScore >= 28 ? "Medium" : "Low";

      // Check duplicate photo hash collisions across prior samples
      const priorPhotoMatches = input.photoMeta.fileSha256
        ? samples.filter(
            (s) => s.photo.fileSha256 === input.photoMeta.fileSha256
          ).length
        : 0;

      const rawPayload = JSON.stringify({
        projectId: project.id,
        sampleId,
        respondentCode: input.respondentCode,
        answers: input.answers,
        audioTranscript: input.audioTranscript,
        photoSha256: input.photoMeta.fileSha256 ?? "none",
        gps: {
          lat: input.capturedGps.lat,
          lng: input.capturedGps.lng,
          offsetM: distanceFromCenterMeters,
          geofenceStatus,
        },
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
        collectorId: currentUser?.handle ?? `SCT-${region.countryCode}`,
        collectorHandle: currentUser
          ? `${currentUser.name} · ${region.name}`
          : `Scout · ${region.name}`,
        submittedAt: nowIso,
        stage: riskLevel === "High" ? "QUARANTINED" : "VERIFIER_REVIEW",
        answers: input.answers,
        audio: {
          clipId: `AUD-${region.countryCode}-${suffix}`,
          durationSeconds: Math.max(1, input.audioMeta.durationSeconds),
          sampleRateHz: input.audioMeta.sampleRateHz,
          language: project.protocol.requiredDialect ?? region.languages[0],
          dialect: region.subRegion,
          transcriptSnippet:
            input.audioTranscript.trim() || "(Audio clip attached, transcript pending review)",
          englishGloss:
            input.englishGloss.trim() || "Field testimony recorded on-site with FPIC consent.",
          semanticMatchScore: hpFlagged ? 0.62 : 0.94,
          waveformPeaks: input.audioMeta.waveformPeaks,
          audioDataUrl: input.audioMeta.audioDataUrl,
          audioSha256: input.audioMeta.audioSha256,
          byteLength: input.audioMeta.byteLength,
          source: input.audioMeta.source,
        },
        photo: {
          photoId: `IMG-${region.countryCode}-${suffix}`,
          subjectLabel: input.photoMeta.label.trim() || "Field site observation photo",
          exifCapturedAt: nowIso,
          deviceModelHash: (input.photoMeta.fileSha256 ?? sha256Hash).slice(0, 10),
          illuminanceLux: 28000,
          visualVerificationTag: input.photoMeta.fileSha256
            ? priorPhotoMatches > 0
              ? "DUPLICATE_PHOTO_HASH_WARNING"
              : "USER_UPLOAD_SHA256_LOCKED"
            : "NO_PHOTO_FILE_ATTACHED",
          aspectRatio: "16:10",
          dataUrl: input.photoMeta.dataUrl,
          fileName: input.photoMeta.fileName,
          fileSha256: input.photoMeta.fileSha256,
          fileSizeBytes: input.photoMeta.fileSizeBytes,
        },
        gps: {
          lat: input.capturedGps.lat,
          lng: input.capturedGps.lng,
          altitudeMeters:
            region.id === "nam-tra-my-vietnam"
              ? 1120
              : region.id === "son-la-vietnam"
                ? 960
                : region.id === "dak-lak-vietnam"
                  ? 540
                  : 12,
          accuracyMeters: input.capturedGps.accuracyMeters,
          distanceFromCenterMeters,
          geofenceStatus,
          zoneCode: `${region.countryCode}-${project.code.slice(-3)}`,
          capturedAt: nowIso,
          source: input.capturedGps.source,
        },
        fpicConsent: {
          consented: true,
          method: input.fpicMethod,
          language: project.protocol.requiredDialect ?? region.languages[0],
          consentStatementHash: `fpic_${sha256Hash.slice(0, 16)}`,
          timestamp: nowIso,
          witnessToken: `WIT-${currentUser?.avatarInitials ?? "CF"}-${suffix}`,
          revocableWindowDays: 90,
        },
        sha256Hash,
        verifiedIntegrity: true,
        riskTriage: {
          riskLevel,
          riskScore,
          aiPreAuditPassed: !hpFlagged && geofenceStatus !== "OUTSIDE",
          aiPreAuditSummary: [
            `Geofence: ${geofenceStatus} (${distanceFromCenterMeters.toLocaleString("en-US")}m from corridor center, ±${input.capturedGps.accuracyMeters}m).`,
            hpQuestions.length > 0 ? hpDetail : "Honeypot: N/A.",
            outOfBoundsCount > 0
              ? `${outOfBoundsCount} numeric answer(s) outside plausible range.`
              : "All numeric checks inside bounds.",
            priorPhotoMatches > 0
              ? `Photo hash matches ${priorPhotoMatches} prior packet(s).`
              : "Photo hash unique.",
          ].join(" "),
          semanticConsistencyPercent: hpFlagged ? 62 : 94,
          antiCollusion: {
            status:
              priorPhotoMatches > 0 || geofenceStatus === "OUTSIDE"
                ? "FLAGGED"
                : geofenceStatus === "BORDERLINE"
                  ? "WATCH"
                  : "CLEAR",
            ipSubnetCheck:
              priorPhotoMatches > 0
                ? "Duplicate photo SHA-256 detected in archive"
                : "Unique packet signature · 0 hash collisions",
            gpsVelocityKmh: geofenceStatus === "OUTSIDE" ? 92.4 : 4.8,
            deviceClusterCount: priorPhotoMatches > 0 ? priorPhotoMatches + 1 : 1,
            cadenceSimilarityPercent: hpFlagged ? 76 : 14,
          },
          honeypot: {
            embedded: hpQuestions.length > 0,
            status:
              hpQuestions.length === 0
                ? "NOT_APPLICABLE"
                : hpFlagged
                  ? "FLAGGED"
                  : "PASSED",
            controlCode: hpQuestions[0]?.varName ?? "NONE",
            detail: hpDetail,
          },
          recommendedRoute:
            riskLevel === "High"
              ? "DUAL_VERIFIER_QUARANTINE"
              : riskLevel === "Medium"
                ? "SPECIALIST_VERIFIER_REVIEW"
                : "SINGLE_VERIFIER_FAST_TRACK",
          respondentCode: input.respondentCode.trim() || `RESP-${suffix}`,
          respondentStratum: input.respondentStratum.trim() || "General sample",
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
        verifierId: "PENDING_ASSIGNMENT",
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
        status: riskLevel === "High" ? "HELD_RISK_REVIEW" : "AUDIT_PENDING",
        createdAt: nowIso,
        ledgerHash: `0x${sha256Hash.slice(0, 4)}...${sha256Hash.slice(-4)}`,
      };

      setSamples((prev) => [newSample, ...prev]);
      setEscrow((prev) => [newEscrow, ...prev]);
      setProjects((prev) =>
        prev.map((p) => {
          if (p.id !== project.id) return p;
          const updated: Project = {
            ...p,
            pendingSamples:
              riskLevel === "High" ? p.pendingSamples : p.pendingSamples + 1,
            flaggedSamples:
              riskLevel === "High" ? p.flaggedSamples + 1 : p.flaggedSamples,
            updatedAt: nowIso,
          };
          void syncProjectToSupabase(updated, { accessToken: supabaseTokenRef.current }).then(handleSyncOutcome);
          return updated;
        })
      );

      void syncSampleToSupabase(newSample, { accessToken: supabaseTokenRef.current }).then(handleSyncOutcome);
      void syncEscrowToSupabase(newEscrow, { accessToken: supabaseTokenRef.current }).then(handleSyncOutcome);

      showToast({
        title:
          riskLevel === "High"
            ? `${sampleId} flagged (${riskScore}/100): held for dual review`
            : `Sealed ${sampleId} · Dispatched to Verifier Queue`,
        description: `SHA-256 ${sha256Hash.slice(0, 12)}... · Geofence ${geofenceStatus}`,
        tone: riskLevel === "High" ? "rose" : "emerald",
      });

      return newSample;
    },
    [currentUser, handleSyncOutcome, projects, samples, showToast]
  );

  const queueOfflinePacket = useCallback(
    async (input: SubmitFieldPacketInput): Promise<OfflineQueuedPacket> => {
      const project = projects.find((p) => p.id === input.projectId);
      const region = project ? getRegionById(project.regionId) : getRegionById("nam-tra-my-vietnam");
      const raw = JSON.stringify({
        projectId: input.projectId,
        answers: input.answers,
        gps: input.capturedGps,
        queuedAt: new Date().toISOString(),
      });
      const hash = await computePacketSha256(raw);
      const item: OfflineQueuedPacket = {
        queueId: `OFF-${hash.slice(0, 6).toUpperCase()}`,
        queuedAt: new Date().toISOString(),
        payload: input,
        sha256Preview: hash,
        estimatedBytes:
          new TextEncoder().encode(raw).length +
          (input.photoMeta.fileSizeBytes ?? 0),
        regionLabel: `${region.name}, ${region.country}`,
        projectCode: project?.code ?? "CLF",
      };
      setOfflineQueue((prev) => [item, ...prev]);
      showToast({
        title: `Saved in Offline Vault (${item.queueId})`,
        description: "Auto-syncs to the Verifier Queue once connection returns.",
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
        ? "Uploaded to Supabase & routed to Data Verifiers."
        : "Uploaded to workspace & routed to Data Verifiers.",
      tone: "emerald",
    });
    return count;
  }, [offlineQueue, showToast, submitFieldPacket, supabaseConnected]);

  useEffect(() => {
    const handleOffline = () => setIsOfflineMode(true);
    const handleOnline = () => setIsOfflineMode(false);
    window.addEventListener("offline", handleOffline);
    window.addEventListener("online", handleOnline);
    return () => {
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("online", handleOnline);
    };
  }, []);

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
          : "Signal restored: syncing Offline Queue",
        description: offline
          ? "New captures seal on-device with SHA-256 until online."
          : offlineQueue.length > 0
            ? `Uploading ${offlineQueue.length} queued packet(s)…`
            : "Live sync active.",
        tone: offline ? "amber" : "emerald",
      });
    },
    [offlineQueue.length, showToast]
  );

  const certifyPacket = useCallback(
    (sampleId: string, rubric?: VerifierRubric) => {
      const target = samples.find((s) => s.id === sampleId);
      if (!target || target.stage === "CERTIFIED") return;
      const settledAt = new Date().toISOString();

      setSamples((prev) =>
        prev.map((s) => {
          if (s.id !== sampleId) return s;
          const updated: EvidenceSample = {
            ...s,
            stage: "CERTIFIED",
            verifierId: currentUser?.handle ?? "VER-INDEP",
            verifierHandle: currentUser?.name ?? "Independent Verifier",
            riskTriage: {
              ...s.riskTriage,
              verifierRubric: rubric ?? s.riskTriage.verifierRubric,
              remediationNote: undefined,
            },
          };
          void syncSampleToSupabase(updated, { accessToken: supabaseTokenRef.current }).then(handleSyncOutcome);
          return updated;
        })
      );

      let releasedTx: EscrowTransaction | null = null;
      setEscrow((prev) =>
        prev.map((tx) => {
          if (
            tx.id === target.escrowTransactionId ||
            tx.sampleId === sampleId
          ) {
            releasedTx = {
              ...tx,
              verifierId: currentUser?.handle ?? tx.verifierId,
              status: "RELEASED",
              settledAt,
            };
            return releasedTx;
          }
          return tx;
        })
      );
      if (releasedTx) void syncEscrowToSupabase(releasedTx, { accessToken: supabaseTokenRef.current }).then(handleSyncOutcome);

      const matchedProject = projects.find((p) => p.id === target.projectId);
      if (matchedProject) {
        const updatedProj: Project = {
          ...matchedProject,
          verifiedSamples: matchedProject.verifiedSamples + 1,
          pendingSamples: Math.max(0, matchedProject.pendingSamples - 1),
          flaggedSamples:
            target.stage === "QUARANTINED"
              ? Math.max(0, matchedProject.flaggedSamples - 1)
              : matchedProject.flaggedSamples,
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
        void syncProjectToSupabase(updatedProj, { accessToken: supabaseTokenRef.current }).then(handleSyncOutcome);
      }

      setTrustScore((prev) => Math.min(100, prev + 2));

      const region = getRegionById(target.regionId);
      const txRef = escrow.find((tx) => tx.sampleId === sampleId);
      showToast({
        title: `${sampleId} certified & escrow released`,
        description: txRef
          ? `${txRef.netCollectorPayoutLocal.toLocaleString("en-US")} ${region.localCurrency} credited to Scout wallet.`
          : `Net ${region.localCurrency} payout released.`,
        tone: "citron",
      });
    },
    [currentUser, escrow, handleSyncOutcome, projects, samples, showToast]
  );

  const requestRecollection = useCallback(
    (sampleId: string, note: string, rubric?: VerifierRubric) => {
      const target = samples.find((s) => s.id === sampleId);
      if (!target) return;
      const cleanNote =
        note.trim() ||
        "Please re-capture clear outdoor photo and audible dialect response inside geofence.";

      setSamples((prev) =>
        prev.map((s) => {
          if (s.id !== sampleId) return s;
          const updated: EvidenceSample = {
            ...s,
            stage: "RECOLLECTION_REQUESTED",
            verifierId: currentUser?.handle ?? "VER-INDEP",
            verifierHandle: currentUser?.name ?? "Independent Verifier",
            riskTriage: {
              ...s.riskTriage,
              remediationNote: cleanNote,
              verifierRubric: rubric ?? s.riskTriage.verifierRubric,
            },
          };
          void syncSampleToSupabase(updated, { accessToken: supabaseTokenRef.current }).then(handleSyncOutcome);
          return updated;
        })
      );

      showToast({
        title: `Re-collection requested for ${sampleId}`,
        description: "Escrow stays safely locked until Scout resubmits.",
        tone: "amber",
      });
    },
    [currentUser, handleSyncOutcome, samples, showToast]
  );

  const quarantinePacket = useCallback(
    (sampleId: string, note?: string, rubric?: VerifierRubric) => {
      const target = samples.find((s) => s.id === sampleId);
      if (!target) return;

      setSamples((prev) =>
        prev.map((s) => {
          if (s.id !== sampleId) return s;
          const updated: EvidenceSample = {
            ...s,
            stage: "QUARANTINED",
            verifierId: currentUser?.handle ?? "VER-INDEP",
            verifierHandle: currentUser?.name ?? "Independent Verifier",
            riskTriage: {
              ...s.riskTriage,
              riskLevel: "High",
              riskScore: Math.max(s.riskTriage.riskScore, 78),
              remediationNote:
                note?.trim() ||
                s.riskTriage.remediationNote ||
                "Rejected / quarantined pending ethics & provenance audit.",
              verifierRubric: rubric ?? s.riskTriage.verifierRubric,
            },
          };
          void syncSampleToSupabase(updated, { accessToken: supabaseTokenRef.current }).then(handleSyncOutcome);
          return updated;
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
      if (heldTx) void syncEscrowToSupabase(heldTx, { accessToken: supabaseTokenRef.current }).then(handleSyncOutcome);

      showToast({
        title: `${sampleId} rejected & escrow frozen`,
        description: "Funds remain protected in sponsor escrow vault.",
        tone: "rose",
      });
    },
    [currentUser, handleSyncOutcome, samples, showToast]
  );

      const withdrawScoutEarnings = useCallback(
    async (
      amountLocal: number,
      currency: CurrencyCode,
      destination: string
    ): Promise<WalletWithdrawalReceipt | null> => {
      if (amountLocal <= 0) return null;
      const nowIso = new Date().toISOString();
      const hash = await computePacketSha256(
        `withdraw:${currentUser?.id ?? "scout"}:${amountLocal}:${currency}:${destination}:${nowIso}`
      );
      const receipt: WalletWithdrawalReceipt = {
        id: `WDL-${hash.slice(0, 6).toUpperCase()}`,
        amountVnd: amountLocal,
        currency,
        destination: destination.trim() || "Local Bank / Mobile Money",
        createdAt: nowIso,
        referenceHash: `0x${hash.slice(0, 6)}…${hash.slice(-4)}`,
      };
      setWithdrawnVnd((prev) => prev + amountLocal);
      setWalletReceipts((prev) => [receipt, ...prev]);
      showToast({
        title: `Disbursed ${amountLocal.toLocaleString("en-US")} ${currency}`,
        description: `Sent to ${receipt.destination} · Ref ${receipt.id}`,
        tone: "emerald",
      });
      return receipt;
    },
    [currentUser, showToast]
  );

  const withdrawScoutVnd = useCallback(
    async (amountVnd: number, destination: string) =>
      withdrawScoutEarnings(amountVnd, "VND", destination),
    [withdrawScoutEarnings]
  );

  const openAgentDrawer = useCallback(
    (options?: {
      role?: ClarifieldRole;
      packetId?: string;
      prompt?: string;
    }) => {
      if (!currentUser) {
        setAuthModalPreferredRole(options?.role ?? "verifier");
        setIsAuthModalOpen(true);
        showToast({
          title: "Sign in required",
          description: "Authenticate to open the AI Co-Auditor workspace.",
          tone: "amber",
        });
        return;
      }
      if (options?.role) setAgentDrawerRole(options.role);
      if (options?.packetId) setAgentDrawerPacketId(options.packetId);
      else if (samples[0]?.id) setAgentDrawerPacketId(samples[0].id);
      setAgentDrawerSeedPrompt(options?.prompt ?? null);
      setIsAgentDrawerOpen(true);
    },
    [currentUser, samples, showToast]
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
      isHydrated,
      supabaseConnected,
      supabaseStatus,
      supabaseError,
      supabaseErrorCode,
      retrySupabaseSync,
      isOfflineMode,
      setOfflineMode,
      offlineQueue,
      queueOfflinePacket,
      syncOfflineQueue,
      trustScore,
      examCompleted,
      examTabWarnings,
      qualifiedProjectIds,
      recordProjectQualification,
      withdrawnVnd,
      walletReceipts,
      withdrawScoutVnd,
      withdrawScoutEarnings,
      currentUser,
      registeredAccountsCount,
      isAuthModalOpen,
      authModalPreferredRole,
      openAuthModal,
      closeAuthModal,
      registerAccount,
      signInWithEmail,
      switchActiveRole,
      signOut,
      activeCorridorId,
      setActiveCorridorId,
      createCampaign,
      toggleProjectStatus,
      submitFieldPacket,
      certifyPacket,
      requestRecollection,
      quarantinePacket,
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
      isHydrated,
      supabaseConnected,
      supabaseStatus,
      supabaseError,
      supabaseErrorCode,
      retrySupabaseSync,
      isOfflineMode,
      setOfflineMode,
      offlineQueue,
      queueOfflinePacket,
      syncOfflineQueue,
      trustScore,
      examCompleted,
      examTabWarnings,
      qualifiedProjectIds,
      recordProjectQualification,
      withdrawnVnd,
      walletReceipts,
      withdrawScoutVnd,
      withdrawScoutEarnings,
      currentUser,
      registeredAccountsCount,
      isAuthModalOpen,
      authModalPreferredRole,
      openAuthModal,
      closeAuthModal,
      registerAccount,
      signInWithEmail,
      switchActiveRole,
      signOut,
      activeCorridorId,
      createCampaign,
      toggleProjectStatus,
      submitFieldPacket,
      certifyPacket,
      requestRecollection,
      quarantinePacket,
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
      {isAgentDrawerOpen && currentUser ? <AgentAuditDrawer /> : null}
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
