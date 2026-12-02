"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  AudioLines,
  CheckCircle2,
  Cpu,
  Globe2,
  Lock,
  MapPin,
  ShieldCheck,
  SkipForward,
  Sparkles,
  UserCheck,
  Wallet,
} from "lucide-react";
import {
  FIELD_REGIONS,
  GLOBAL_NETWORK_METRICS,
  RESEARCH_HUBS,
  ROLE_LIST,
  SEED_ESCROW_TRANSACTIONS,
  SEED_EVIDENCE_SAMPLES,
} from "@/lib/clarifield-seed";
import type { RegionId } from "@/lib/clarifield-types";

const BlindSpotBrollStage = dynamic(
  () => import("@/components/opening/BlindSpotBrollStage"),
  {
    ssr: false,
    loading: () => <div className="absolute inset-0 bg-[#09090B]" />,
  }
);

const GlobalNetworkGlobe = dynamic(
  () => import("@/components/opening/GlobalNetworkGlobe"),
  {
    ssr: false,
    loading: () => (
      <div className="flex aspect-square w-full max-w-[460px] items-center justify-center rounded-full border border-white/10 bg-[#121216]">
        <div className="flex flex-col items-center gap-2 font-mono text-xs text-zinc-400">
          <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-emerald-500" />
          <span>INITIALIZING 3D TELEMETRY GLOBE...</span>
        </div>
      </div>
    ),
  }
);

const MORPH_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface OpeningCinemaProps {
  onComplete: () => void;
}

type SceneIndex = 0 | 1 | 2 | 3;

const SCENE_META: readonly {
  code: string;
  title: string;
  shortLabel: string;
  ctaLabel: string;
}[] = [
  {
    code: "01/04",
    title: "The Blind Spot",
    shortLabel: "Blind Spot",
    ctaLabel: "Activate Global Network",
  },
  {
    code: "02/04",
    title: "The Global Network",
    shortLabel: "3D Network",
    ctaLabel: "Inspect Evidence Chain",
  },
  {
    code: "03/04",
    title: "Evidence Chain-of-Custody",
    shortLabel: "4-Lock Custody",
    ctaLabel: "Proceed to Launch Gate",
  },
  {
    code: "04/04",
    title: "Global Trust Layer Ready",
    shortLabel: "Enter Platform",
    ctaLabel: "Enter Clarifield",
  },
];

const BLIND_SPOT_DIAGNOSTICS = [
  {
    id: "budget-drain",
    stat: "40%",
    label: "Field Budget Lost to Intermediaries & Travel",
    detail:
      "International airfare, per-diems, and multi-tier local subcontracting absorb ~40% of research grants before enumerators capture a single observation.",
    telemetry: "AVG OVERHEAD: 38.4% – 44.0% OF GRANT PRINCIPAL",
  },
  {
    id: "semantic-drift",
    stat: "3.1x",
    label: "Indigenous & Local Dialect Semantic Loss",
    detail:
      "Ad-hoc translation flattens domain-critical terms in Quechua, Kalenjin, Assamese, and Southern Vietnamese into generic survey checkboxes.",
    telemetry: "UNAUDITED ORAL TRANSLATION DRIFT IN 61% OF SURVEYS",
  },
  {
    id: "custody-gap",
    stat: "0%",
    label: "Cryptographic Chain-of-Custody in Legacy CSVs",
    detail:
      "Disconnected spreadsheets detach answers from spoken audio, EXIF coordinates, and revocable FPIC respondent consent.",
    telemetry: "LEGACY BACK-CHECK WINDOW: 4–8 WEEKS POST-COLLECTION",
  },
] as const;

export function OpeningCinema({ onComplete }: OpeningCinemaProps) {
  const [scene, setScene] = useState<SceneIndex>(0);
  const [brollAttribution, setBrollAttribution] = useState<string>(
    "Synchronizing Aerial & Topographic Telemetry..."
  );
  const [activeDiagnostic, setActiveDiagnostic] = useState<number>(0);

  // Scene 2 interactive state
  const [focusedRegionId, setFocusedRegionId] = useState<RegionId | "all">(
    "all"
  );
  const [activeArcCount, setActiveArcCount] = useState<number>(2);
  const [liveSampleCounter, setLiveSampleCounter] = useState<number>(
    GLOBAL_NETWORK_METRICS.verifiedSamplesTotal
  );

  // Scene 3 interactive state (4 sequential locks + sample switcher)
  const [selectedSampleId, setSelectedSampleId] =
    useState<string>("EVD-PE-8841");
  const [activeLockStep, setActiveLockStep] = useState<0 | 1 | 2 | 3>(0);

  const advanceScene = useCallback(() => {
    if (scene < 3) {
      setScene((prev) => (prev + 1) as SceneIndex);
    } else {
      onComplete();
    }
  }, [scene, onComplete]);

  const previousScene = useCallback(() => {
    if (scene > 0) {
      setScene((prev) => (prev - 1) as SceneIndex);
    }
  }, [scene]);

  // Keyboard navigation: Space / ArrowRight advances, ArrowLeft steps back, Escape skips
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const tagName = target?.tagName;
      if (tagName === "INPUT" || tagName === "TEXTAREA") return;

      if (event.code === "Space" || event.code === "ArrowRight") {
        // Avoid double-triggering if focused on a button when pressing Space
        if (event.code === "Space" && tagName === "BUTTON") return;
        event.preventDefault();
        advanceScene();
      } else if (event.code === "ArrowLeft") {
        event.preventDefault();
        previousScene();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [advanceScene, previousScene]);

  // Progressive arc illumination & live sample pulse during Scene 2
  useEffect(() => {
    if (scene !== 1) return;

    const arcTimer = window.setInterval(() => {
      setActiveArcCount((prev) => (prev < 10 ? prev + 1 : 10));
    }, 340);

    const counterTimer = window.setInterval(() => {
      setLiveSampleCounter((prev) => (prev < 2274 ? prev + 1 : prev));
    }, 1350);

    return () => {
      window.clearInterval(arcTimer);
      window.clearInterval(counterTimer);
    };
  }, [scene]);

  const certifiedSamples = useMemo(
    () => SEED_EVIDENCE_SAMPLES.filter((s) => s.stage === "CERTIFIED"),
    []
  );

  const activeSample = useMemo(
    () =>
      certifiedSamples.find((s) => s.id === selectedSampleId) ??
      certifiedSamples[0],
    [certifiedSamples, selectedSampleId]
  );

  const activeEscrow = useMemo(
    () =>
      SEED_ESCROW_TRANSACTIONS.find(
        (tx) => tx.id === activeSample.escrowTransactionId
      ) ?? SEED_ESCROW_TRANSACTIONS[0],
    [activeSample]
  );

  const activeSampleRegion = useMemo(
    () =>
      FIELD_REGIONS.find((r) => r.id === activeSample.regionId) ??
      FIELD_REGIONS[0],
    [activeSample]
  );

  const focusedRegionDetail = useMemo(
    () =>
      focusedRegionId === "all"
        ? null
        : FIELD_REGIONS.find((r) => r.id === focusedRegionId) ?? null,
    [focusedRegionId]
  );

  const lockSteps = useMemo(
    () => [
      {
        index: 0 as const,
        code: "LOCK 01",
        title: "Field Audio + GPS + FPIC Lock",
        badge: "CAPTURED AT SOURCE",
        icon: AudioLines,
        summary: `Native ${activeSample.audio.language} (${activeSample.audio.dialect}) recording locked with ±${activeSample.gps.accuracyMeters}m GNSS fix and spoken FPIC witness token.`,
        metrics: [
          {
            label: "GNSS FIX",
            value: `${activeSample.gps.lat.toFixed(4)}, ${activeSample.gps.lng.toFixed(4)} (±${activeSample.gps.accuracyMeters}m)`,
          },
          {
            label: "AUDIO STREAM",
            value: `${activeSample.audio.durationSeconds}s · ${activeSample.audio.sampleRateHz / 1000}kHz · ${activeSample.audio.language}`,
          },
          {
            label: "FPIC CONSENT",
            value: `${activeSample.fpicConsent.method} · ${activeSample.fpicConsent.witnessToken}`,
          },
        ],
      },
      {
        index: 1 as const,
        code: "LOCK 02",
        title: "AI Pre-Audit Risk Triage",
        badge: `${activeSample.riskTriage.riskLevel.toUpperCase()} RISK (${activeSample.riskTriage.riskScore}/100)`,
        icon: Cpu,
        summary: activeSample.riskTriage.aiPreAuditSummary,
        metrics: [
          {
            label: "SEMANTIC MATCH",
            value: `${activeSample.riskTriage.semanticConsistencyPercent}% Audio-to-Answer Alignment`,
          },
          {
            label: "ANTI-COLLUSION",
            value: `${activeSample.riskTriage.antiCollusion.status} · ${activeSample.riskTriage.antiCollusion.gpsVelocityKmh} km/h transit`,
          },
          {
            label: "HONEYPOT TRAP",
            value: `${activeSample.riskTriage.honeypot.status} (${activeSample.riskTriage.honeypot.controlCode})`,
          },
        ],
      },
      {
        index: 2 as const,
        code: "LOCK 03",
        title: "Independent Remote Verifier",
        badge: "BLIND REGIONAL QA",
        icon: UserCheck,
        summary: `Anonymized packet audited remotely by ${activeSample.verifierHandle ?? "Accredited Specialist"} for indigenous terminology and visual instrument fidelity.`,
        metrics: [
          {
            label: "AUDITOR",
            value: activeSample.verifierHandle ?? "VER-REGIONAL-QA",
          },
          {
            label: "DIALECT GLOSS",
            value:
              activeSample.answers[0]?.dialectTerm ??
              "Verified native terminology",
          },
          {
            label: "PII EXPOSURE",
            value: "0% (Zero-PII Anonymized Envelope)",
          },
        ],
      },
      {
        index: 3 as const,
        code: "LOCK 04",
        title: "CERTIFIED SHA-256 + Instant Escrow Release",
        badge: "SETTLED ON LEDGER",
        icon: Wallet,
        summary: `Immutable SHA-256 digest sealed across all 6 artifacts; FX-locked payout disbursed directly in ${activeEscrow.localCurrency}.`,
        metrics: [
          {
            label: "SHA-256 DIGEST",
            value: `${activeSample.sha256Hash.slice(0, 18)}...${activeSample.sha256Hash.slice(-10)}`,
          },
          {
            label: "COLLECTOR NET",
            value: `${activeEscrow.netCollectorPayoutLocal.toLocaleString("en-US")} ${activeEscrow.localCurrency} ($${activeEscrow.netCollectorPayoutUsd.toFixed(2)} USD)`,
          },
          {
            label: "SETTLEMENT",
            value: `${activeEscrow.status} · Ledger ${activeEscrow.ledgerHash}`,
          },
        ],
      },
    ],
    [activeSample, activeEscrow]
  );

  const currentSceneMeta = SCENE_META[scene];

  return (
    <section
      aria-label="Clarifield Interactive Opening Cinema"
      className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden bg-[#09090B] text-zinc-50 selection:bg-emerald-500/30 selection:text-emerald-100"
    >
      {/* Scene 1 Ambient B-Roll + Procedural Topography Layer */}
      {scene === 0 ? (
        <BlindSpotBrollStage onSourceResolved={setBrollAttribution} />
      ) : (
        <div
          className="pointer-events-none absolute inset-0"
          aria-hidden="true"
          style={{
            background:
              "radial-gradient(circle at 50% 35%, rgba(16, 185, 129, 0.08) 0%, rgba(9, 9, 11, 0.94) 58%, #09090B 100%)",
          }}
        />
      )}

      {/* Top Cinema Control Bar */}
      <header className="relative z-20 mx-auto flex w-full max-w-7xl items-center justify-between px-4 pt-5 sm:px-8 sm:pt-6">
        <motion.div
          layoutId="clarifield-brand-mark"
          transition={{ duration: 0.8, ease: MORPH_EASE }}
          className="inline-flex items-center gap-2.5"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-emerald-500/40 bg-[#121216] text-emerald-400">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="flex flex-col">
            <span className="text-base font-semibold tracking-tight text-zinc-50">
              Clarifield
            </span>
            <span className="font-mono text-[10px] tracking-wider text-zinc-400">
              GROUND-TRUTH PROTOCOL
            </span>
          </div>
        </motion.div>

        <div className="flex items-center gap-3">
          <span className="hidden items-center gap-2 rounded-md border border-white/10 bg-[#121216]/90 px-2.5 py-1 font-mono text-[11px] text-zinc-300 md:inline-flex">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            SCENE {currentSceneMeta.code} · {currentSceneMeta.title.toUpperCase()}
          </span>

          <button
            type="button"
            onClick={onComplete}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-white/15 bg-[#121216]/90 px-4 py-2 text-xs font-medium text-zinc-100 transition-colors hover:border-emerald-400/50 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 cursor-pointer"
          >
            <span>Skip Intro</span>
            <SkipForward className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* Main Interactive 4-Scene Stage */}
      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 items-center px-4 py-6 sm:px-8 sm:py-10">
        <AnimatePresence mode="wait">
          {/* SCENE 01: THE BLIND SPOT */}
          {scene === 0 && (
            <motion.div
              key="scene-01-blind-spot"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.48, ease: MORPH_EASE }}
              className="grid w-full gap-8 lg:grid-cols-12 lg:items-center"
            >
              <div className="space-y-6 lg:col-span-7">
                <div className="inline-flex items-center gap-2 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 font-mono text-xs text-emerald-300">
                  <span>ACT 01/04 · THE FIELD RESEARCH BLIND SPOT</span>
                </div>

                <h1 className="text-3xl font-semibold leading-[1.08] tracking-[-0.03em] text-zinc-50 sm:text-5xl lg:text-[54px]">
                  40% of global field research spend evaporates before truth
                  reaches the desk.
                </h1>

                <p className="max-w-2xl text-base leading-relaxed text-zinc-300 sm:text-lg">
                  Fly-in logistics, multi-layered local intermediaries, and
                  unverified translation chains drain research capital—while
                  erasing critical local nuance in Cusco, the Mekong Delta, the
                  Rift Valley, Assam, and Oaxaca.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={advanceScene}
                    className="inline-flex min-h-[46px] items-center gap-2.5 rounded-lg bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition-all hover:bg-emerald-400 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 cursor-pointer"
                  >
                    <span>{currentSceneMeta.ctaLabel}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={advanceScene}
                    className="inline-flex min-h-[46px] items-center gap-2 rounded-lg border border-white/10 bg-[#121216]/85 px-4 py-2.5 font-mono text-xs text-zinc-300 transition-colors hover:border-white/25 hover:text-zinc-100 cursor-pointer"
                  >
                    <span>Click or press [Space] to advance</span>
                  </button>
                </div>

                <p className="font-mono text-[11px] text-zinc-500">
                  FEED // {brollAttribution}
                </p>
              </div>

              {/* Interactive Diagnostic Lenses */}
              <div className="space-y-3 lg:col-span-5">
                <div className="flex items-center justify-between font-mono text-[11px] text-zinc-400">
                  <span>STRUCTURAL FAILURE DIAGNOSTICS</span>
                  <span>SELECT TO INSPECT</span>
                </div>

                {BLIND_SPOT_DIAGNOSTICS.map((item, idx) => {
                  const isSelected = activeDiagnostic === idx;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveDiagnostic(idx)}
                      className={`w-full rounded-xl border p-4 text-left transition-all cursor-pointer ${
                        isSelected
                          ? "border-emerald-500/50 bg-[#121216]/95"
                          : "border-white/10 bg-[#121216]/65 hover:border-white/20"
                      }`}
                    >
                      <div className="flex items-baseline justify-between gap-3">
                        <span className="font-mono text-2xl font-semibold tabular-nums text-emerald-400">
                          {item.stat}
                        </span>
                        <span className="font-mono text-[10px] text-zinc-400">
                          {item.telemetry}
                        </span>
                      </div>
                      <h2 className="mt-1.5 text-sm font-semibold text-zinc-100">
                        {item.label}
                      </h2>
                      {isSelected ? (
                        <p className="mt-2 text-xs leading-relaxed text-zinc-300">
                          {item.detail}
                        </p>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}

          {/* SCENE 02: THE GLOBAL NETWORK (COBE 3D GLOBE) */}
          {scene === 1 && (
            <motion.div
              key="scene-02-global-network"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.48, ease: MORPH_EASE }}
              className="grid w-full gap-8 lg:grid-cols-12 lg:items-center"
            >
              <div className="space-y-5 lg:col-span-6">
                <div className="inline-flex items-center gap-2 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 font-mono text-xs text-emerald-300">
                  <Globe2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>ACT 02/04 · THE GLOBAL GROUND-TRUTH NETWORK</span>
                </div>

                <h2 className="text-3xl font-semibold leading-[1.1] tracking-[-0.03em] text-zinc-50 sm:text-4xl lg:text-5xl">
                  Direct telemetry corridors from remote parcels to global
                  research hubs.
                </h2>

                <p className="text-sm leading-relaxed text-zinc-300 sm:text-base">
                  Accredited local collectors capture native-dialect evidence
                  across 5 frontier regions, streaming SHA-256 sealed packets
                  directly to institutions in Geneva, London, New York, and
                  Singapore.
                </p>

                {/* Live-Count Telemetry Grid */}
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div className="rounded-xl border border-white/10 bg-[#121216] p-3.5">
                    <div className="font-mono text-[10px] text-zinc-400">
                      FIELD CORRIDORS
                    </div>
                    <div className="mt-1 font-mono text-xl font-semibold tabular-nums text-emerald-400">
                      0{GLOBAL_NETWORK_METRICS.activeRegions}
                    </div>
                    <div className="mt-0.5 text-[11px] text-zinc-400">
                      PE · VN · KE · IN · MX
                    </div>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-[#121216] p-3.5">
                    <div className="font-mono text-[10px] text-zinc-400">
                      RESEARCH HUBS
                    </div>
                    <div className="mt-1 font-mono text-xl font-semibold tabular-nums text-zinc-100">
                      0{RESEARCH_HUBS.length}
                    </div>
                    <div className="mt-0.5 text-[11px] text-zinc-400">
                      GVA · LON · NYC · SIN
                    </div>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-[#121216] p-3.5">
                    <div className="font-mono text-[10px] text-zinc-400">
                      CERTIFIED SAMPLES
                    </div>
                    <div className="mt-1 font-mono text-xl font-semibold tabular-nums text-emerald-400">
                      {liveSampleCounter.toLocaleString("en-US")}
                    </div>
                    <div className="mt-0.5 text-[11px] text-zinc-400">
                      Live telemetry count
                    </div>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-[#121216] p-3.5">
                    <div className="font-mono text-[10px] text-zinc-400">
                      CHAIN INTEGRITY
                    </div>
                    <div className="mt-1 font-mono text-xl font-semibold tabular-nums text-zinc-100">
                      {GLOBAL_NETWORK_METRICS.chainIntegrityPercent}
                    </div>
                    <div className="mt-0.5 text-[11px] text-zinc-400">
                      SHA-256 + FPIC bound
                    </div>
                  </div>
                </div>

                {/* Interactive Corridor Focus Selector */}
                <div className="space-y-2">
                  <div className="font-mono text-[11px] text-zinc-400">
                    ROTATE GLOBE OR FOCUS A FIELD CORRIDOR:
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setFocusedRegionId("all")}
                      className={`min-h-[36px] rounded-lg border px-3 py-1.5 font-mono text-xs transition-colors cursor-pointer ${
                        focusedRegionId === "all"
                          ? "border-emerald-400 bg-emerald-500/15 text-emerald-300"
                          : "border-white/10 bg-[#121216] text-zinc-300 hover:border-white/25"
                      }`}
                    >
                      All 5 Corridors
                    </button>
                    {FIELD_REGIONS.map((region) => (
                      <button
                        key={region.id}
                        type="button"
                        onClick={() => setFocusedRegionId(region.id)}
                        className={`min-h-[36px] rounded-lg border px-3 py-1.5 font-mono text-xs transition-colors cursor-pointer ${
                          focusedRegionId === region.id
                            ? "border-emerald-400 bg-emerald-500/15 text-emerald-300"
                            : "border-white/10 bg-[#121216] text-zinc-300 hover:border-white/25"
                        }`}
                      >
                        {region.name} · {region.countryCode}
                      </button>
                    ))}
                  </div>
                </div>

                {focusedRegionDetail ? (
                  <div className="rounded-xl border border-emerald-500/30 bg-[#121216] p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-zinc-100">
                        {focusedRegionDetail.name} ({focusedRegionDetail.country})
                      </span>
                      <span className="font-mono text-xs text-emerald-400">
                        {focusedRegionDetail.activeCollectors} Collectors ·{" "}
                        {focusedRegionDetail.verifiedSamples} Samples ·{" "}
                        {focusedRegionDetail.localCurrency}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-zinc-400">
                      {focusedRegionDetail.terrainSummary} · Languages:{" "}
                      {focusedRegionDetail.languages.join(", ")}
                    </p>
                  </div>
                ) : null}

                <div className="pt-1">
                  <button
                    type="button"
                    onClick={advanceScene}
                    className="inline-flex min-h-[46px] items-center gap-2.5 rounded-lg bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition-all hover:bg-emerald-400 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 cursor-pointer"
                  >
                    <span>{currentSceneMeta.ctaLabel}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* 3D Interactive Cobe Globe */}
              <div className="flex flex-col items-center justify-center lg:col-span-6">
                <GlobalNetworkGlobe
                  focusedRegionId={focusedRegionId}
                  activeArcCount={activeArcCount}
                />
                <div className="mt-2 flex items-center gap-4 font-mono text-[11px] text-zinc-400">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-emerald-400" />
                    Field Collection Corridors (5)
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-slate-200" />
                    Global Research Hubs (4)
                  </span>
                </div>
              </div>
            </motion.div>
          )}

          {/* SCENE 03: EVIDENCE CHAIN-OF-CUSTODY (4 INTERACTIVE LOCKS) */}
          {scene === 2 && (
            <motion.div
              key="scene-03-evidence-chain"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.48, ease: MORPH_EASE }}
              className="w-full space-y-6"
            >
              <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
                <div className="space-y-3">
                  <div className="inline-flex items-center gap-2 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 font-mono text-xs text-emerald-300">
                    <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>ACT 03/04 · CRYPTOGRAPHIC EVIDENCE CHAIN-OF-CUSTODY</span>
                  </div>
                  <h2 className="text-2xl font-semibold tracking-[-0.03em] text-zinc-50 sm:text-4xl">
                    Four sequential locks before a single dollar leaves escrow.
                  </h2>
                </div>

                {/* Sample Selector across Regions */}
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[11px] text-zinc-400">
                    LIVE PACKET:
                  </span>
                  {certifiedSamples.map((sample) => {
                    const reg = FIELD_REGIONS.find(
                      (r) => r.id === sample.regionId
                    );
                    const selected = sample.id === activeSample.id;
                    return (
                      <button
                        key={sample.id}
                        type="button"
                        onClick={() => setSelectedSampleId(sample.id)}
                        className={`min-h-[36px] rounded-lg border px-3 py-1 font-mono text-xs transition-colors cursor-pointer ${
                          selected
                            ? "border-emerald-400 bg-emerald-500/15 text-emerald-300"
                            : "border-white/10 bg-[#121216] text-zinc-300 hover:border-white/25"
                        }`}
                      >
                        {sample.id} ({reg?.countryCode})
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 4-Lock Interactive Pipeline */}
              <div className="grid gap-3 md:grid-cols-4">
                {lockSteps.map((step) => {
                  const Icon = step.icon;
                  const isActive = activeLockStep === step.index;
                  const isCompleted = step.index <= activeLockStep;
                  return (
                    <button
                      key={step.code}
                      type="button"
                      onClick={() => setActiveLockStep(step.index)}
                      className={`group relative flex flex-col justify-between rounded-xl border p-4 text-left transition-all cursor-pointer ${
                        isActive
                          ? "border-emerald-400 bg-[#121216] ring-1 ring-emerald-400/40"
                          : "border-white/10 bg-[#121216]/70 hover:border-white/25"
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[11px] text-emerald-400">
                            {step.code}
                          </span>
                          <span
                            className={`inline-flex h-7 w-7 items-center justify-center rounded-lg border ${
                              isCompleted
                                ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                                : "border-white/10 bg-white/5 text-zinc-400"
                            }`}
                          >
                            <Icon className="h-4 w-4" aria-hidden="true" />
                          </span>
                        </div>
                        <h3 className="mt-3 text-sm font-semibold leading-snug text-zinc-100">
                          {step.title}
                        </h3>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-2.5 font-mono text-[10px] text-zinc-400">
                        <span>{step.badge}</span>
                        <span className="text-emerald-400">
                          {isActive ? "INSPECTING" : "VIEW"}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Deep Packet Inspector Panel for Selected Lock */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${activeSample.id}-lock-${activeLockStep}`}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25 }}
                  className="grid gap-6 rounded-xl border border-white/10 bg-[#121216] p-5 lg:grid-cols-12"
                >
                  <div className="space-y-4 lg:col-span-7">
                    <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
                      <span className="rounded bg-emerald-500/15 px-2 py-0.5 text-emerald-300">
                        {lockSteps[activeLockStep].code} VERIFIED
                      </span>
                      <span className="text-zinc-400">
                        {activeSampleRegion.name}, {activeSampleRegion.country}
                      </span>
                      <span className="text-zinc-500">·</span>
                      <span className="text-zinc-300">
                        {activeSample.collectorHandle}
                      </span>
                    </div>

                    <h3 className="text-lg font-semibold text-zinc-100">
                      {lockSteps[activeLockStep].title}
                    </h3>
                    <p className="text-sm leading-relaxed text-zinc-300">
                      {lockSteps[activeLockStep].summary}
                    </p>

                    {/* Acoustic Waveform + Spoken Snippet Preview */}
                    <div className="rounded-lg border border-white/10 bg-[#09090B] p-3.5">
                      <div className="flex items-center justify-between font-mono text-[11px] text-zinc-400">
                        <span>
                          NATIVE UTTERANCE · {activeSample.audio.language.toUpperCase()}
                        </span>
                        <span className="text-emerald-400">
                          MATCH {(activeSample.audio.semanticMatchScore * 100).toFixed(0)}%
                        </span>
                      </div>
                      <div
                        className="mt-2.5 flex h-8 items-end gap-1.5"
                        aria-hidden="true"
                      >
                        {activeSample.audio.waveformPeaks.map((peak, i) => (
                          <div
                            key={`${activeSample.id}-bar-${i}`}
                            className="flex-1 rounded-xs bg-emerald-500/75"
                            style={{ height: `${Math.max(18, peak * 100)}%` }}
                          />
                        ))}
                      </div>
                      <p className="mt-2.5 font-mono text-xs text-zinc-300">
                        &ldquo;{activeSample.audio.transcriptSnippet}&rdquo;
                      </p>
                      <p className="mt-1 text-xs text-zinc-400">
                        Gloss: {activeSample.audio.englishGloss}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col justify-between gap-4 lg:col-span-5">
                    <div className="space-y-2.5">
                      {lockSteps[activeLockStep].metrics.map((metric) => (
                        <div
                          key={metric.label}
                          className="rounded-lg border border-white/10 bg-[#09090B] px-3.5 py-2.5"
                        >
                          <div className="font-mono text-[10px] text-zinc-400">
                            {metric.label}
                          </div>
                          <div className="mt-0.5 font-mono text-xs font-medium text-zinc-100">
                            {metric.value}
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() =>
                          setActiveLockStep(
                            ((activeLockStep + 1) % 4) as 0 | 1 | 2 | 3
                          )
                        }
                        className="min-h-[42px] rounded-lg border border-white/15 px-3.5 py-2 font-mono text-xs text-zinc-200 transition-colors hover:border-emerald-400/50 cursor-pointer"
                      >
                        Cycle Next Lock ({activeLockStep + 1}/4)
                      </button>

                      <button
                        type="button"
                        onClick={advanceScene}
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition-all hover:bg-emerald-400 active:scale-[0.98] cursor-pointer"
                      >
                        <span>{currentSceneMeta.ctaLabel}</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </motion.div>
          )}

          {/* SCENE 04: THEME MORPHING LAUNCH GATE */}
          {scene === 3 && (
            <motion.div
              key="scene-04-launch-gate"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.5, ease: MORPH_EASE }}
              className="mx-auto w-full max-w-4xl"
            >
              <motion.div
                layoutId="clarifield-hero-frame"
                transition={{ duration: 0.8, ease: MORPH_EASE }}
                className="rounded-2xl border border-white/15 bg-[#121216] p-6 sm:p-10"
              >
                <motion.div
                  layoutId="global-trust-telemetry-card"
                  transition={{ duration: 0.8, ease: MORPH_EASE }}
                  className="inline-flex flex-wrap items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1 font-mono text-xs text-emerald-300"
                >
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    5 REGIONS · 4 RESEARCH HUBS · SHA-256 + FPIC VERIFIED
                  </span>
                </motion.div>

                <h2 className="mt-5 text-3xl font-semibold leading-[1.08] tracking-[-0.03em] text-zinc-50 sm:text-5xl">
                  The Global Trust Layer for Ground-Truth Field Data.
                </h2>

                <p className="mt-4 max-w-2xl text-base leading-relaxed text-zinc-300">
                  Step inside the Clean Ivory research workspace—uniting
                  Research Organizations, local Field Collectors, and remote
                  Data Verifiers on a single cryptographic chain of custody.
                </p>

                <div className="mt-6 grid gap-3 sm:grid-cols-3">
                  {ROLE_LIST.map((roleItem) => (
                    <div
                      key={roleItem.role}
                      className="rounded-xl border border-white/10 bg-[#09090B]/90 p-4"
                    >
                      <div className="flex items-center justify-between font-mono text-[10px] text-emerald-400">
                        <span>{roleItem.badgeLabel}</span>
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </div>
                      <div className="mt-2 text-sm font-semibold text-zinc-100">
                        {roleItem.title}
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                        {roleItem.tagline}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <button
                    type="button"
                    onClick={onComplete}
                    className="inline-flex min-h-[50px] items-center justify-center gap-2.5 rounded-xl bg-emerald-500 px-7 py-3 text-base font-semibold text-slate-950 transition-all hover:bg-emerald-400 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 cursor-pointer"
                  >
                    <span>Enter Clarifield</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>

                  <div className="flex items-center gap-2 font-mono text-xs text-zinc-400">
                    <MapPin className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                    <span>Theme Morphing Ready · Obsidian #09090B → Ivory #FAF9F6</span>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Persistent Bottom Progress Bar (01/04 -> 04/04) */}
      <footer className="relative z-20 border-t border-white/10 bg-[#09090B]/90 backdrop-blur-xs">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs font-semibold tabular-nums text-emerald-400">
              {currentSceneMeta.code}
            </span>
            <span className="text-xs font-medium text-zinc-200">
              {currentSceneMeta.title}
            </span>
          </div>

          <div
            className="grid flex-1 grid-cols-4 gap-2 sm:max-w-md"
            role="tablist"
            aria-label="Opening Cinema Scenes"
          >
            {SCENE_META.map((item, idx) => {
              const active = idx === scene;
              const passed = idx < scene;
              return (
                <button
                  key={item.code}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setScene(idx as SceneIndex)}
                  className="group flex flex-col gap-1.5 py-1 text-left focus-visible:outline-none cursor-pointer"
                >
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        active
                          ? "w-full bg-emerald-400"
                          : passed
                            ? "w-full bg-emerald-500/50"
                            : "w-0 bg-transparent group-hover:w-1/3 group-hover:bg-white/25"
                      }`}
                    />
                  </div>
                  <span
                    className={`font-mono text-[10px] ${
                      active ? "text-zinc-100" : "text-zinc-500 group-hover:text-zinc-300"
                    }`}
                  >
                    {item.code.slice(0, 2)} · {item.shortLabel}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="hidden font-mono text-[11px] text-zinc-500 lg:block">
            [SPACE / →] NEXT · [←] PREV
          </div>
        </div>
      </footer>
    </section>
  );
}
