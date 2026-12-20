"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AlertTriangle,
  Award,
  Camera,
  CheckCircle2,
  Compass,
  FileKey2,
  LocateFixed,
  Mic,
  RefreshCw,
  Square,
  Upload,
  Wallet,
  Wifi,
  WifiOff,
} from "lucide-react";
import {
  haversineDistanceMeters,
  useClarifield,
} from "@/lib/clarifield-context";
import { computePacketSha256 } from "@/lib/clarifield-crypto";
import { getRegionById } from "@/lib/clarifield-seed";
import type {
  EvidenceAnswerItem,
  FpicMethod,
  Project,
} from "@/lib/clarifield-types";
import { KineticActionButton } from "@/components/ui/interactive-primitives";

const MAX_AUDIO_SECONDS = 45;
const MAX_AUDIO_BYTES = 4 * 1024 * 1024; // 4 MB guard for uploaded audio files

async function hashBlobBytes(blob: Blob): Promise<string> {
  const buf = await blob.arrayBuffer();
  try {
    if (globalThis.crypto?.subtle) {
      const digest = await globalThis.crypto.subtle.digest("SHA-256", buf);
      return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
    }
  } catch {
    // Fallback below
  }
  return computePacketSha256(`blob:${blob.size}:${blob.type}`);
}

type ScoutTab = "missions" | "capture" | "wallet";

const BRIEFING_QUESTIONS = [
  {
    id: "b1",
    prompt: "Before asking Q1, what must a Scout obtain and seal first?",
    options: [
      "The respondent's informed FPIC consent using the local script",
      "A lowland trader's signature",
      "Only a blurry building photo",
    ],
    correctIdx: 0,
  },
  {
    id: "b2",
    prompt: "What happens if mobile signal drops completely in a highland hamlet?",
    options: [
      "Delete the answers and return next month",
      "Seal answers, audio, photo & GPS in the Offline Vault for auto-sync",
      "Skip GPS coordinates",
    ],
    correctIdx: 1,
  },
  {
    id: "b3",
    prompt: "Which evidence makes a field observation verifiable for researchers?",
    options: [
      "Handwritten memory summary alone",
      "Clear outdoor photo hash + live voice clip + GPS inside geofence",
      "Copied text from a previous household",
    ],
    correctIdx: 1,
  },
] as const;

async function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read image"));
    reader.onload = () => {
      const img = new window.Image();
      img.onerror = () => resolve(String(reader.result));
      img.onload = () => {
        const maxW = 640;
        const scale = img.width > maxW ? maxW / img.width : 1;
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.72));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

async function hashFileBytes(file: File): Promise<string> {
  const buf = await file.arrayBuffer();
  try {
    if (globalThis.crypto?.subtle) {
      const digest = await globalThis.crypto.subtle.digest("SHA-256", buf);
      return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
    }
  } catch {
    // Fallback below
  }
  return computePacketSha256(`${file.name}:${file.size}:${file.lastModified}`);
}

export function ScoutFieldTerminal() {
  const {
    currentUser,
    projects,
    samples,
    escrow,
    isOfflineMode,
    setOfflineMode,
    offlineQueue,
    queueOfflinePacket,
    syncOfflineQueue,
    submitFieldPacket,
    trustScore,
    qualifiedProjectIds,
    recordProjectQualification,
    withdrawnVnd,
    walletReceipts,
    withdrawScoutEarnings,
    setExpandedSampleId,
    showToast,
  } = useClarifield();

  const liveProjects = useMemo(
    () => projects.filter((p) => p.status === "ACTIVE"),
    [projects]
  );

  const [tab, setTab] = useState<ScoutTab>("missions");
  const [selectedProjectId, setSelectedProjectId] = useState<string>(
    liveProjects[0]?.id ?? ""
  );
  const [replacesSampleId, setReplacesSampleId] = useState<string | undefined>(
    undefined
  );

  const activeProject: Project | null = useMemo(() => {
    if (selectedProjectId) {
      const found = liveProjects.find((p) => p.id === selectedProjectId);
      if (found) return found;
    }
    return liveProjects[0] ?? null;
  }, [liveProjects, selectedProjectId]);

  const activeRegion = activeProject
    ? getRegionById(activeProject.regionId)
    : getRegionById(currentUser?.corridorId ?? "nam-tra-my-vietnam");

  // Qualification gate (anti-tab-switch)
  const [quizProjectId, setQuizProjectId] = useState<string | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [tabWarnings, setTabWarnings] = useState(0);

  useEffect(() => {
    if (!quizProjectId || tab !== "missions") return;
    const onLeave = () => {
      setTabWarnings((prev) => {
        const next = prev + 1;
        showToast({
          title: `Tab-leave warning #${next}`,
          description: "Leaving the briefing quiz is logged for verifier review.",
          tone: "amber",
        });
        return next;
      });
    };
    const onVis = () => {
      if (document.hidden) onLeave();
    };
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("blur", onLeave);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("blur", onLeave);
    };
  }, [quizProjectId, showToast, tab]);

  // 4-step Capture Runner state
  const [captureStep, setCaptureStep] = useState<1 | 2 | 3 | 4>(1);
  const [fpicConfirmed, setFpicConfirmed] = useState(false);
  const [fpicMethod, setFpicMethod] = useState<FpicMethod>("VOICE_SIGNATURE");
  const [respondentCode, setRespondentCode] = useState("");
  const [respondentStratum, setRespondentStratum] = useState("");
  const [answersMap, setAnswersMap] = useState<Record<string, string>>({});
  const [multiMap, setMultiMap] = useState<Record<string, string[]>>({});
  const [audioTranscript, setAudioTranscript] = useState("");
  const [englishGloss, setEnglishGloss] = useState("");

  // Real Audio Recording / Upload
  const [audioStatus, setAudioStatus] = useState<
    "idle" | "recording" | "ready"
  >("idle");
  const [audioSource, setAudioSource] = useState<"LIVE_MIC" | "AUDIO_FILE">(
    "LIVE_MIC"
  );
  const [audioDataUrl, setAudioDataUrl] = useState<string | undefined>(
    undefined
  );
  const [audioSha256, setAudioSha256] = useState<string | undefined>(undefined);
  const [audioBytes, setAudioBytes] = useState<number | undefined>(undefined);
  const [audioSeconds, setAudioSeconds] = useState(0);
  const [recordingElapsed, setRecordingElapsed] = useState(0);
  const [liveLevels, setLiveLevels] = useState<number[]>(
    Array.from({ length: 14 }, () => 0.16)
  );
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioObjectUrlRef = useRef<string | null>(null);
  const maxRecTimerRef = useRef<number | null>(null);
  const elapsedTimerRef = useRef<number | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const rafRef = useRef<number | null>(null);
  const recStartRef = useRef<number>(0);

  // Real Photo File Upload + SHA-256
  const [photoLabel, setPhotoLabel] = useState("");
  const [photoDataUrl, setPhotoDataUrl] = useState<string | undefined>(
    undefined
  );
  const [photoFileName, setPhotoFileName] = useState<string | undefined>(
    undefined
  );
  const [photoSha256, setPhotoSha256] = useState<string | undefined>(undefined);
  const [photoSizeBytes, setPhotoSizeBytes] = useState<number | undefined>(
    undefined
  );

  // Real GPS or explicit manual field coordinates
  const [gpsStatus, setGpsStatus] = useState<
    "idle" | "locating" | "locked" | "error"
  >("idle");
  const [capturedGps, setCapturedGps] = useState<{
    lat: number;
    lng: number;
    accuracyMeters: number;
    source: "DEVICE_GPS" | "MANUAL_COORDS";
  } | null>(null);
  const [manualLat, setManualLat] = useState("");
  const [manualLng, setManualLng] = useState("");
  const [sealing, setSealing] = useState(false);

  // Wallet withdrawal
  const [bankDest, setBankDest] = useState("");

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
      if (maxRecTimerRef.current !== null) {
        window.clearTimeout(maxRecTimerRef.current);
      }
      if (elapsedTimerRef.current !== null) {
        window.clearInterval(elapsedTimerRef.current);
      }
      streamRef.current?.getTracks().forEach((t) => t.stop());
      if (audioObjectUrlRef.current) {
        URL.revokeObjectURL(audioObjectUrlRef.current);
        audioObjectUrlRef.current = null;
      }
    };
  }, []);

  const walletCurrency = activeRegion.localCurrency;

  const settledLocal = escrow
    .filter(
      (tx) => tx.status === "RELEASED" && tx.localCurrency === walletCurrency
    )
    .reduce((sum, tx) => sum + tx.netCollectorPayoutLocal, 0);
  const pendingLocal = escrow
    .filter(
      (tx) =>
        (tx.status === "AUDIT_PENDING" || tx.status === "HELD_RISK_REVIEW") &&
        tx.localCurrency === walletCurrency
    )
    .reduce((sum, tx) => sum + tx.netCollectorPayoutLocal, 0);
  const availableLocal = Math.max(0, settledLocal - withdrawnVnd);
  const walletStats = { settledLocal, pendingLocal, availableLocal };

  const liveOffsetMeters = useMemo(() => {
    if (!capturedGps || !activeProject) return null;
    const reg = getRegionById(activeProject.regionId);
    return haversineDistanceMeters(
      reg.coordinates[0],
      reg.coordinates[1],
      capturedGps.lat,
      capturedGps.lng
    );
  }, [activeProject, capturedGps]);

  const stopActiveRecording = () => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (maxRecTimerRef.current !== null) {
      window.clearTimeout(maxRecTimerRef.current);
      maxRecTimerRef.current = null;
    }
    if (elapsedTimerRef.current !== null) {
      window.clearInterval(elapsedTimerRef.current);
      elapsedTimerRef.current = null;
    }
    if (recorderRef.current && recorderRef.current.state !== "inactive") {
      recorderRef.current.stop();
    }
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setAudioSeconds(
      Math.min(
        MAX_AUDIO_SECONDS,
        Math.max(1, Math.round((performance.now() - recStartRef.current) / 1000))
      )
    );
    setAudioStatus("ready");
  };

  const startOrStopMic = async () => {
    if (audioStatus === "recording") {
      stopActiveRecording();
      return;
    }

    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error("Mic unavailable");
      }
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];
      recStartRef.current = performance.now();
      setRecordingElapsed(0);

      let recorder: MediaRecorder;
      try {
        recorder = new MediaRecorder(stream, { audioBitsPerSecond: 32000 });
      } catch {
        recorder = new MediaRecorder(stream);
      }
      recorderRef.current = recorder;
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, {
          type: recorder.mimeType || "audio/webm",
        });
        if (audioObjectUrlRef.current) {
          URL.revokeObjectURL(audioObjectUrlRef.current);
        }
        // Lightweight ephemeral Object URL (never Base64 into localStorage)
        const objUrl = URL.createObjectURL(blob);
        audioObjectUrlRef.current = objUrl;
        setAudioDataUrl(objUrl);
        setAudioBytes(blob.size);
        setAudioSource("LIVE_MIC");
        void hashBlobBytes(blob).then((digest) => setAudioSha256(digest));
      };
      recorder.start();
      setAudioStatus("recording");

      // Live elapsed timer + hard 45s auto-stop cap
      elapsedTimerRef.current = window.setInterval(() => {
        const secs = Math.min(
          MAX_AUDIO_SECONDS,
          Math.floor((performance.now() - recStartRef.current) / 1000)
        );
        setRecordingElapsed(secs);
      }, 500);
      maxRecTimerRef.current = window.setTimeout(() => {
        stopActiveRecording();
        showToast({
          title: `Auto-stopped at ${MAX_AUDIO_SECONDS}s limit`,
          description: "Clip hashed with SHA-256 and ready for verifier review.",
          tone: "cyan",
        });
      }, MAX_AUDIO_SECONDS * 1000);

      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        const src = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 32;
        src.connect(analyser);
        const bins = new Uint8Array(analyser.frequencyBinCount);
        const tick = () => {
          analyser.getByteFrequencyData(bins);
          setLiveLevels(
            Array.from({ length: 14 }, (_, i) =>
              Math.max(0.14, (bins[i % bins.length] ?? 0) / 255)
            )
          );
          rafRef.current = window.requestAnimationFrame(tick);
        };
        rafRef.current = window.requestAnimationFrame(tick);
      }
    } catch {
      showToast({
        title: "Microphone permission unavailable",
        description:
          "Use the Upload Audio button right beside Record to attach a real voice file (≤4 MB).",
        tone: "amber",
      });
    }
  };

  const handleAudioFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > MAX_AUDIO_BYTES) {
      showToast({
        title: "Audio file exceeds 4 MB cap",
        description:
          "Trim clip to ≤45s (4 MB max) so offline storage stays fast and reliable.",
        tone: "rose",
      });
      e.target.value = "";
      return;
    }

    if (audioObjectUrlRef.current) {
      URL.revokeObjectURL(audioObjectUrlRef.current);
    }
    const objUrl = URL.createObjectURL(file);
    audioObjectUrlRef.current = objUrl;
    const digest = await hashFileBytes(file);
    setAudioDataUrl(objUrl);
    setAudioSha256(digest);
    setAudioBytes(file.size);
    setAudioSource("AUDIO_FILE");
    setAudioSeconds(Math.min(MAX_AUDIO_SECONDS, Math.max(5, Math.round(file.size / 8000))));
    setAudioStatus("ready");
    showToast({
      title: `Audio hashed (${file.name})`,
      description: `${(file.size / 1024).toFixed(0)} KB · SHA-256 ${digest.slice(0, 12)}…`,
      tone: "emerald",
    });
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const [hash, dataUrl] = await Promise.all([
        hashFileBytes(file),
        compressImageToDataUrl(file),
      ]);
      setPhotoFileName(file.name);
      setPhotoSizeBytes(file.size);
      setPhotoSha256(hash);
      setPhotoDataUrl(dataUrl);
      if (!photoLabel) setPhotoLabel(file.name.replace(/\.[^.]+$/, ""));
      showToast({
        title: "Photo hashed with SHA-256",
        description: `${file.name} · ${hash.slice(0, 12)}…`,
        tone: "emerald",
      });
    } catch {
      showToast({
        title: "Could not process photo file",
        tone: "rose",
      });
    }
  };

  const requestDeviceGps = () => {
    setGpsStatus("locating");
    if (!navigator.geolocation) {
      setGpsStatus("error");
      showToast({
        title: "Browser GPS unavailable",
        description: "Enter verified field coordinates manually below.",
        tone: "amber",
      });
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(5));
        const lng = Number(pos.coords.longitude.toFixed(5));
        setCapturedGps({
          lat,
          lng,
          accuracyMeters: Math.max(1, Number(pos.coords.accuracy.toFixed(1))),
          source: "DEVICE_GPS",
        });
        setManualLat(String(lat));
        setManualLng(String(lng));
        setGpsStatus("locked");
      },
      () => {
        setGpsStatus("error");
        showToast({
          title: "Location permission denied",
          description:
            "Enter coordinates manually or use the target corridor pin helper.",
          tone: "amber",
        });
      },
      { enableHighAccuracy: true, timeout: 9000 }
    );
  };

  const applyManualCoords = (latVal?: string, lngVal?: string) => {
    const la = Number(latVal ?? manualLat);
    const ln = Number(lngVal ?? manualLng);
    if (!Number.isFinite(la) || !Number.isFinite(ln) || (la === 0 && ln === 0)) {
      showToast({
        title: "Enter valid latitude & longitude",
        tone: "rose",
      });
      return;
    }
    setCapturedGps({
      lat: Number(la.toFixed(5)),
      lng: Number(ln.toFixed(5)),
      accuracyMeters: 4.2,
      source: "MANUAL_COORDS",
    });
    setGpsStatus("locked");
  };

  const handleSubmitQualification = (projectId: string) => {
    const correct = BRIEFING_QUESTIONS.filter(
      (q) => quizAnswers[q.id] === q.correctIdx
    ).length;
    const passed = correct >= 2;
    recordProjectQualification(projectId, passed, tabWarnings);
    if (passed) {
      setSelectedProjectId(projectId);
      setQuizProjectId(null);
      setTab("capture");
      setCaptureStep(1);
    }
  };

  const handleSealPacket = async () => {
    if (!activeProject) return;
    if (!fpicConfirmed) {
      showToast({
        title: "Confirm FPIC consent first",
        tone: "rose",
      });
      setCaptureStep(1);
      return;
    }
    if (!capturedGps) {
      showToast({
        title: "Lock GPS coordinates before sealing",
        tone: "rose",
      });
      setCaptureStep(3);
      return;
    }

    const structuredAnswers: EvidenceAnswerItem[] = (
      activeProject.protocol.modularQuestions ?? []
    ).map((q) => {
      const rawVal =
        q.inputType === "MULTI_CHOICE"
          ? (multiMap[q.id] ?? []).join("; ")
          : (answersMap[q.id] ?? "").trim();
      let numericValue: number | undefined;
      let outOfBoundsWarning = false;
      if (q.inputType === "NUMERIC" && rawVal !== "") {
        const num = Number(rawVal);
        if (Number.isFinite(num)) {
          numericValue = num;
          if (
            (q.minVal !== undefined && num < q.minVal) ||
            (q.maxVal !== undefined && num > q.maxVal)
          ) {
            outOfBoundsWarning = true;
          }
        }
      }
      return {
        questionCode: q.id,
        varName: q.varName,
        prompt: q.prompt,
        response: rawVal || "(unanswered)",
        numericValue,
        isHoneypotControl: q.isHoneypotControl,
        outOfBoundsWarning,
      };
    });

    const payload = {
      projectId: activeProject.id,
      respondentCode: respondentCode.trim() || `RESP-${Date.now().toString().slice(-4)}`,
      respondentStratum: respondentStratum.trim() || "Field household",
      answers: structuredAnswers,
      audioTranscript,
      englishGloss,
      audioMeta: {
        durationSeconds: Math.max(1, audioSeconds),
        sampleRateHz: 48000,
        waveformPeaks: liveLevels.map((v) => Number(v.toFixed(2))),
        audioDataUrl,
        audioSha256,
        byteLength: audioBytes,
        source: audioSource,
      },
      photoMeta: {
        label: photoLabel.trim() || "Field site observation photo",
        dataUrl: photoDataUrl,
        fileName: photoFileName,
        fileSha256: photoSha256,
        fileSizeBytes: photoSizeBytes,
      },
      fpicMethod,
      capturedGps,
      tabSwitchWarnings: tabWarnings,
      replacesSampleId,
    };

    setSealing(true);
    try {
      if (isOfflineMode) {
        await queueOfflinePacket(payload);
      } else {
        const created = await submitFieldPacket(payload);
        setExpandedSampleId(created.id);
      }
      // Clean runner for next interview
      setFpicConfirmed(false);
      setRespondentCode("");
      setAnswersMap({});
      setMultiMap({});
      setAudioTranscript("");
      setEnglishGloss("");
      setAudioDataUrl(undefined);
      setAudioSha256(undefined);
      setAudioBytes(undefined);
      setAudioStatus("idle");
      setAudioSeconds(0);
      setRecordingElapsed(0);
      setPhotoDataUrl(undefined);
      setPhotoFileName(undefined);
      setPhotoSha256(undefined);
      setPhotoSizeBytes(undefined);
      setPhotoLabel("");
      setReplacesSampleId(undefined);
      setCaptureStep(1);
      setTab("wallet");
    } finally {
      setSealing(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F3EEE3] text-[#0C261C]">
      {/* Deep Highland Pine Field Pass Header */}
      <section className="bg-[#0E241B] text-[#F5F8F4]">
        <div className="mx-auto flex max-w-[1320px] flex-col justify-between gap-6 px-5 py-7 sm:px-8 lg:flex-row lg:items-center">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2.5 font-mono text-[11px] text-[#D4F257]">
              <Compass className="h-4 w-4" aria-hidden="true" />
              <span>FIELD SCOUT PASS · {currentUser?.handle ?? "SCOUT"}</span>
              <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-0.5 text-white">
                <Award className="h-3 w-3 text-[#7CECC5]" aria-hidden="true" />
                Trust {trustScore}/100
              </span>
            </div>
            <h1 className="font-display text-2xl font-extrabold sm:text-4xl">
              {activeRegion.name} Field Terminal
            </h1>
            <p className="text-xs text-white/70 sm:text-sm">
              Dialects: {currentUser?.dialectSpecialty || activeRegion.languages.join(", ")}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => setOfflineMode(!isOfflineMode)}
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-full px-4 text-xs font-bold transition-colors cursor-pointer ${
                isOfflineMode
                  ? "bg-amber-400 text-[#0C261C]"
                  : "border border-white/25 bg-white/10 text-white hover:bg-white/20"
              }`}
            >
              {isOfflineMode ? (
                <WifiOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Wifi className="h-4 w-4 text-[#7CECC5]" aria-hidden="true" />
              )}
              <span>
                {isOfflineMode
                  ? `Offline Vault (${offlineQueue.length})`
                  : "Online · Auto-Sync"}
              </span>
            </button>

            <div className="border-l border-white/15 pl-4">
              <div className="font-mono text-[10px] uppercase text-white/60">
                Available {walletCurrency} Wallet
              </div>
              <div className="font-display text-2xl font-extrabold text-[#D4F257]">
                {walletStats.availableLocal.toLocaleString("en-US")}{" "}
                {walletCurrency}
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1320px] space-y-8 px-5 py-7 sm:px-8">
        {/* Bold Mobile-Friendly Tab Switcher */}
        <nav className="flex flex-wrap gap-2 border-b border-[#0C261C]/15 pb-4">
          {(
            [
              {
                id: "missions",
                label: `1 · Live Mission Board (${liveProjects.length})`,
              },
              {
                id: "capture",
                label: "2 · Field Capture Runner",
              },
              {
                id: "wallet",
                label: `3 · ${walletCurrency} Wallet & Submissions (${samples.length + offlineQueue.length})`,
              },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`min-h-[44px] rounded-full px-5 text-xs font-bold transition-colors cursor-pointer ${
                tab === item.id
                  ? "bg-[#0E241B] text-[#D4F257]"
                  : "border border-[#0C261C]/18 bg-white text-[#0C261C] hover:border-[#0C261C]"
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* ============================================================
            TAB 1: LIVE VIETNAM MISSION BOARD
            ============================================================ */}
        {tab === "missions" ? (
          <div className="space-y-6">
            {liveProjects.length === 0 ? (
              <div className="space-y-4 border-y border-[#0C261C]/15 py-16 text-center">
                <Compass
                  className="mx-auto h-8 w-8 text-[#0E241B]/45"
                  aria-hidden="true"
                />
                <h2 className="font-display text-2xl font-extrabold">
                  No LIVE studies awaiting scouts yet
                </h2>
                <p className="mx-auto max-w-md text-sm text-[#0C261C]/72">
                  Studies only appear here after a Research Organization designs
                  the questionnaire, locks escrow, and clicks{" "}
                  <strong>Publish LIVE</strong>.
                </p>
                <Link
                  href="/workspace/organization"
                  className="inline-flex min-h-[48px] items-center rounded-full bg-[#0E241B] px-6 text-xs font-bold text-[#D4F257]"
                >
                  Switch to Organization Studio to Publish a Study
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-[#0C261C]/15 border-y border-[#0C261C]/15">
                {liveProjects.map((project) => {
                  const reg = getRegionById(project.regionId);
                  const qualified = qualifiedProjectIds.includes(project.id);
                  const isQuizzing = quizProjectId === project.id;
                  const remaining = Math.max(
                    0,
                    project.targetSamples - project.verifiedSamples
                  );

                  return (
                    <article key={project.id} className="space-y-4 py-7">
                      <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2.5 font-mono text-xs">
                            <span className="font-bold text-emerald-800">
                              ● LIVE · {project.code}
                            </span>
                            <span className="text-[#0C261C]/60">
                              {reg.name} ·{" "}
                              {project.protocol.requiredDialect ?? reg.languages[0]}
                            </span>
                            <span className="text-[#0C261C]/60">
                              Geofence ±{project.protocol.gpsGeofenceRadiusMeters}m
                            </span>
                          </div>
                          <h2 className="font-display text-2xl font-extrabold">
                            {project.title}
                          </h2>
                          <p className="max-w-2xl text-sm text-[#0C261C]/72">
                            {project.summary}
                          </p>
                          <p className="font-mono text-[11px] text-[#0C261C]/65">
                            {(project.protocol.modularQuestions ?? []).length}{" "}
                            questions · Min Trust{" "}
                            {project.protocol.minTrustScore ?? 70} ·{" "}
                            {remaining} quota slots open
                          </p>
                        </div>

                        <div className="flex shrink-0 flex-col items-start gap-3 lg:items-end">
                          <div className="text-left lg:text-right">
                            <div className="font-mono text-[10px] uppercase text-[#0C261C]/55">
                              Take-home bounty
                            </div>
                            <div className="font-display text-3xl font-extrabold text-[#0E241B]">
                              {project.unitPayoutLocal.toLocaleString("en-US")}{" "}
                              {project.localCurrency}
                            </div>
                          </div>

                          {qualified ? (
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedProjectId(project.id);
                                setTab("capture");
                                setCaptureStep(1);
                              }}
                              className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#0D7A5F] px-6 text-xs font-bold text-white cursor-pointer"
                            >
                              <CheckCircle2
                                className="h-4 w-4"
                                aria-hidden="true"
                              />
                              Start Field Capture
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                setQuizProjectId(
                                  isQuizzing ? null : project.id
                                );
                                setQuizAnswers({});
                                setTabWarnings(0);
                              }}
                              className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#0E241B] px-6 text-xs font-bold text-[#D4F257] cursor-pointer"
                            >
                              {isQuizzing
                                ? "Hide Briefing Check"
                                : "Pass Briefing Check & Claim"}
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Anti-tab-switch Qualification Gate */}
                      {isQuizzing ? (
                        <div className="space-y-4 border-l-4 border-[#0D7A5F] bg-white p-5 sm:p-6">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="font-mono text-xs font-bold text-[#0D7A5F]">
                              FPIC &amp; Protocol Briefing Check (2/3 to unlock)
                            </p>
                            {tabWarnings > 0 ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-0.5 font-mono text-[10px] font-bold text-amber-900">
                                <AlertTriangle
                                  className="h-3 w-3"
                                  aria-hidden="true"
                                />
                                Tab-leave warnings: {tabWarnings}
                              </span>
                            ) : (
                              <span className="font-mono text-[10px] text-[#0C261C]/55">
                                Focus monitor active
                              </span>
                            )}
                          </div>

                          <div className="space-y-4">
                            {BRIEFING_QUESTIONS.map((bq, qi) => (
                              <div key={bq.id} className="space-y-2">
                                <p className="text-sm font-bold">
                                  {qi + 1}. {bq.prompt}
                                </p>
                                <div className="flex flex-wrap gap-2">
                                  {bq.options.map((opt, oi) => (
                                    <button
                                      key={opt}
                                      type="button"
                                      onClick={() =>
                                        setQuizAnswers((prev) => ({
                                          ...prev,
                                          [bq.id]: oi,
                                        }))
                                      }
                                      className={`min-h-[40px] rounded-full px-4 text-left text-xs font-semibold transition-colors cursor-pointer ${
                                        quizAnswers[bq.id] === oi
                                          ? "bg-[#0E241B] text-[#D4F257]"
                                          : "border border-[#0C261C]/18 bg-[#F3EEE3] text-[#0C261C]"
                                      }`}
                                    >
                                      {opt}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>

                          <button
                            type="button"
                            onClick={() => handleSubmitQualification(project.id)}
                            className="inline-flex min-h-[46px] items-center rounded-full bg-[#0D7A5F] px-6 text-xs font-bold text-white cursor-pointer"
                          >
                            Verify &amp; Unlock Field Capture
                          </button>
                        </div>
                      ) : null}
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        ) : null}

        {/* ============================================================
            TAB 2: 4-STEP FIELD CAPTURE RUNNER
            ============================================================ */}
        {tab === "capture" ? (
          !activeProject ? (
            <div className="py-12 text-center text-sm">
              Publish a LIVE study in Organization Studio first to unlock the
              Field Capture Runner.
            </div>
          ) : (
            <div className="space-y-8">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#0C261C]/14 pb-4">
                <div>
                  <span className="font-mono text-xs font-bold text-emerald-800">
                    {activeProject.code} · {activeRegion.name}
                    {replacesSampleId ? ` · Re-collecting ${replacesSampleId}` : ""}
                  </span>
                  <h2 className="font-display text-2xl font-extrabold">
                    {activeProject.title}
                  </h2>
                </div>
                <div className="flex gap-1.5 font-mono text-xs">
                  {([1, 2, 3, 4] as const).map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setCaptureStep(n)}
                      className={`h-9 w-9 rounded-full font-bold cursor-pointer ${
                        captureStep === n
                          ? "bg-[#0E241B] text-[#D4F257]"
                          : "border border-[#0C261C]/20 bg-white text-[#0C261C]"
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>

              {/* STEP 1: FPIC CONSENT & RESPONDENT */}
              {captureStep === 1 ? (
                <div className="max-w-2xl space-y-6">
                  <div className="border-l-4 border-[#0D7A5F] bg-white p-5">
                    <p className="font-mono text-[10px] font-bold uppercase text-[#0D7A5F]">
                      Step 1 · Read Mandatory FPIC Consent Script
                    </p>
                    <p className="font-editorial mt-2 text-lg italic leading-relaxed text-[#0C261C]">
                      &ldquo;
                      {activeProject.protocol.samplingDesign
                        ?.fpicConsentScript ||
                        "Read the study purpose and confirm voluntary anonymous participation before beginning."}
                      &rdquo;
                    </p>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="block space-y-1">
                      <span className="font-mono text-[10px] font-bold uppercase text-[#0C261C]/65">
                        Anonymized Respondent Code
                      </span>
                      <input
                        value={respondentCode}
                        onChange={(e) => setRespondentCode(e.target.value)}
                        placeholder="e.g. RESP-TD-001"
                        className="h-12 w-full rounded-xl border border-[#0C261C]/20 bg-white px-3.5 text-sm"
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="font-mono text-[10px] font-bold uppercase text-[#0C261C]/65">
                        Quota Stratum / Hamlet
                      </span>
                      <input
                        value={respondentStratum}
                        onChange={(e) => setRespondentStratum(e.target.value)}
                        placeholder="e.g. Remote hamlet · Female smallholder"
                        className="h-12 w-full rounded-xl border border-[#0C261C]/20 bg-white px-3.5 text-sm"
                      />
                    </label>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    {(["VOICE_SIGNATURE", "DIGITAL_MARK"] as const).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setFpicMethod(m)}
                        className={`min-h-[44px] rounded-full px-5 font-mono text-xs font-bold cursor-pointer ${
                          fpicMethod === m
                            ? "bg-[#0E241B] text-[#D4F257]"
                            : "border border-[#0C261C]/20 bg-white text-[#0C261C]"
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>

                  <label className="flex min-h-[48px] items-center gap-3 text-sm font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={fpicConfirmed}
                      onChange={(e) => setFpicConfirmed(e.target.checked)}
                      className="h-5 w-5 accent-[#0D7A5F]"
                    />
                    <span>
                      Respondent verbally confirmed voluntary participation &amp;
                      90-day withdrawal right
                    </span>
                  </label>

                  <button
                    type="button"
                    onClick={() => {
                      if (!fpicConfirmed) {
                        showToast({
                          title: "Consent required before Q1",
                          tone: "rose",
                        });
                        return;
                      }
                      setCaptureStep(2);
                    }}
                    className="min-h-[48px] rounded-full bg-[#0E241B] px-7 text-xs font-bold text-[#D4F257] cursor-pointer"
                  >
                    Continue to Questionnaire →
                  </button>
                </div>
              ) : null}

              {/* STEP 2: DYNAMIC MULTI-TYPE QUESTIONNAIRE */}
              {captureStep === 2 ? (
                <div className="max-w-3xl space-y-6">
                  <div className="divide-y divide-[#0C261C]/14 border-y border-[#0C261C]/14">
                    {(activeProject.protocol.modularQuestions ?? []).map(
                      (q, idx) => {
                        const val = answersMap[q.id] ?? "";
                        const numericOut =
                          q.inputType === "NUMERIC" &&
                          val !== "" &&
                          ((q.minVal !== undefined && Number(val) < q.minVal) ||
                            (q.maxVal !== undefined && Number(val) > q.maxVal));
                        return (
                          <div key={q.id} className="space-y-3 py-5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="font-mono text-xs font-bold text-[#0D7A5F]">
                                Q{idx + 1} · {q.varName}
                              </span>
                              <span className="font-mono text-[10px] text-[#0C261C]/55">
                                {q.inputType}
                                {q.evidenceRequired.length
                                  ? ` · Proof: ${q.evidenceRequired.join(", ")}`
                                  : ""}
                              </span>
                            </div>
                            <p className="text-base font-bold text-[#0C261C]">
                              {q.prompt}
                            </p>
                            {q.skipCondition ? (
                              <p className="text-xs italic text-[#0C261C]/60">
                                Skip logic: {q.skipCondition}
                              </p>
                            ) : null}

                            {q.inputType === "SINGLE_CHOICE" ||
                            q.inputType === "LIKERT_5" ? (
                              <div className="flex flex-wrap gap-2">
                                {(q.options ?? ["1", "2", "3", "4", "5"]).map(
                                  (opt) => (
                                    <button
                                      key={opt}
                                      type="button"
                                      onClick={() =>
                                        setAnswersMap((prev) => ({
                                          ...prev,
                                          [q.id]: opt,
                                        }))
                                      }
                                      className={`min-h-[44px] rounded-full px-4 text-xs font-bold cursor-pointer ${
                                        val === opt
                                          ? "bg-[#0E241B] text-[#D4F257]"
                                          : "border border-[#0C261C]/20 bg-white text-[#0C261C]"
                                      }`}
                                    >
                                      {opt}
                                    </button>
                                  )
                                )}
                              </div>
                            ) : q.inputType === "MULTI_CHOICE" ? (
                              <div className="flex flex-wrap gap-2">
                                {(q.options ?? []).map((opt) => {
                                  const selected = (multiMap[q.id] ?? []).includes(
                                    opt
                                  );
                                  return (
                                    <button
                                      key={opt}
                                      type="button"
                                      onClick={() =>
                                        setMultiMap((prev) => {
                                          const curr = prev[q.id] ?? [];
                                          return {
                                            ...prev,
                                            [q.id]: selected
                                              ? curr.filter((x) => x !== opt)
                                              : [...curr, opt],
                                          };
                                        })
                                      }
                                      className={`min-h-[44px] rounded-full px-4 text-xs font-bold cursor-pointer ${
                                        selected
                                          ? "bg-[#0D7A5F] text-white"
                                          : "border border-[#0C261C]/20 bg-white text-[#0C261C]"
                                      }`}
                                    >
                                      {selected ? "✓ " : ""}
                                      {opt}
                                    </button>
                                  );
                                })}
                              </div>
                            ) : q.inputType === "NUMERIC" ? (
                              <div className="flex flex-wrap items-center gap-3">
                                <input
                                  type="number"
                                  value={val}
                                  onChange={(e) =>
                                    setAnswersMap((prev) => ({
                                      ...prev,
                                      [q.id]: e.target.value,
                                    }))
                                  }
                                  placeholder={`Enter value (${q.minVal ?? 0}–${q.maxVal ?? "∞"})`}
                                  className="h-12 w-52 rounded-xl border border-[#0C261C]/20 bg-white px-3.5 font-mono text-sm"
                                />
                                {q.unit ? (
                                  <span className="font-mono text-xs font-bold text-[#0C261C]/65">
                                    {q.unit}
                                  </span>
                                ) : null}
                                {numericOut ? (
                                  <span className="font-mono text-xs font-bold text-rose-700">
                                    ⚠ Outside expected bounds ({q.minVal}–{q.maxVal})
                                  </span>
                                ) : null}
                              </div>
                            ) : (
                              <textarea
                                rows={2}
                                value={val}
                                onChange={(e) =>
                                  setAnswersMap((prev) => ({
                                    ...prev,
                                    [q.id]: e.target.value,
                                  }))
                                }
                                placeholder="Write respondent's observation or dialect note..."
                                className="w-full rounded-xl border border-[#0C261C]/20 bg-white p-3.5 text-sm"
                              />
                            )}
                          </div>
                        );
                      }
                    )}
                  </div>

                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => setCaptureStep(1)}
                      className="min-h-[48px] rounded-full border border-[#0C261C]/25 px-6 text-xs font-bold cursor-pointer"
                    >
                      ← Back
                    </button>
                    <button
                      type="button"
                      onClick={() => setCaptureStep(3)}
                      className="min-h-[48px] rounded-full bg-[#0E241B] px-7 text-xs font-bold text-[#D4F257] cursor-pointer"
                    >
                      Attach Audio, Photo &amp; GPS →
                    </button>
                  </div>
                </div>
              ) : null}

              {/* STEP 3: HARDWARE SENSORS (REAL MIC / AUDIO FILE + PHOTO SHA-256 + GPS) */}
              {captureStep === 3 ? (
                <div className="grid gap-8 lg:grid-cols-3">
                  {/* Audio */}
                  <div className="space-y-4 border-t-2 border-[#0E241B] pt-4">
                    <div className="flex items-center justify-between gap-2 font-mono text-xs font-bold text-[#0D7A5F]">
                      <span className="inline-flex items-center gap-2">
                        <Mic className="h-4 w-4" aria-hidden="true" />
                        VOICE RECORDING
                      </span>
                      <span className="text-[10px] text-[#0C261C]/60">
                        {audioStatus === "recording"
                          ? `00:${String(recordingElapsed).padStart(2, "0")} / 00:${MAX_AUDIO_SECONDS}`
                          : `Max ${MAX_AUDIO_SECONDS}s · ≤4 MB`}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => void startOrStopMic()}
                        className={`inline-flex min-h-[44px] items-center gap-2 rounded-full px-4 text-xs font-bold cursor-pointer ${
                          audioStatus === "recording"
                            ? "bg-rose-600 text-white"
                            : "bg-[#0E241B] text-[#D4F257]"
                        }`}
                      >
                        {audioStatus === "recording" ? (
                          <>
                            <Square className="h-3.5 w-3.5" aria-hidden="true" />
                            Stop Recording
                          </>
                        ) : (
                          <>
                            <Mic className="h-3.5 w-3.5" aria-hidden="true" />
                            Record Live Mic
                          </>
                        )}
                      </button>

                      <label className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#0C261C]/22 bg-white px-4 text-xs font-bold cursor-pointer">
                        <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                        Upload Audio
                        <input
                          type="file"
                          accept="audio/*"
                          onChange={(e) => void handleAudioFileUpload(e)}
                          className="sr-only"
                        />
                      </label>
                    </div>

                    <div className="flex h-10 items-center gap-1">
                      {liveLevels.map((lv, i) => (
                        <span
                          key={i}
                          className="flex-1 rounded-full bg-[#0D7A5F]"
                          style={{ height: `${Math.round(lv * 100)}%` }}
                        />
                      ))}
                    </div>

                    {audioDataUrl ? (
                      <div className="space-y-1.5">
                        <audio controls src={audioDataUrl} className="w-full" />
                        {audioSha256 ? (
                          <p className="truncate font-mono text-[10px] text-[#0C261C]/65">
                            SHA-256: {audioSha256.slice(0, 18)}… ·{" "}
                            {((audioBytes ?? 0) / 1024).toFixed(0)} KB (session
                            blob, metadata persisted)
                          </p>
                        ) : null}
                      </div>
                    ) : null}

                    <textarea
                      rows={2}
                      value={audioTranscript}
                      onChange={(e) => setAudioTranscript(e.target.value)}
                      placeholder="Short native dialect transcript..."
                      className="w-full rounded-xl border border-[#0C261C]/20 bg-white p-3 text-xs"
                    />
                    <input
                      value={englishGloss}
                      onChange={(e) => setEnglishGloss(e.target.value)}
                      placeholder="Brief English summary / translation..."
                      className="h-10 w-full rounded-xl border border-[#0C261C]/20 bg-white px-3 text-xs"
                    />
                  </div>

                  {/* Photo */}
                  <div className="space-y-4 border-t-2 border-[#0E241B] pt-4">
                    <div className="flex items-center gap-2 font-mono text-xs font-bold text-[#0D7A5F]">
                      <Camera className="h-4 w-4" aria-hidden="true" />
                      SITE PHOTO &amp; SHA-256
                    </div>

                    <label className="flex min-h-[44px] w-fit items-center gap-2 rounded-full bg-[#0E241B] px-5 text-xs font-bold text-[#D4F257] cursor-pointer">
                      <Camera className="h-4 w-4" aria-hidden="true" />
                      Capture / Upload Photo
                      <input
                        type="file"
                        accept="image/*"
                        capture="environment"
                        onChange={(e) => void handlePhotoUpload(e)}
                        className="sr-only"
                      />
                    </label>

                    {photoDataUrl ? (
                      <div className="overflow-hidden rounded-xl border border-[#0C261C]/15 bg-white">
                        <Image
                          src={photoDataUrl}
                          alt={photoLabel || "Uploaded field evidence"}
                          width={420}
                          height={240}
                          unoptimized
                          className="h-40 w-full object-cover"
                        />
                        {photoSha256 ? (
                          <p className="truncate bg-[#0E241B] px-3 py-1.5 font-mono text-[10px] text-[#7CECC5]">
                            SHA-256: {photoSha256.slice(0, 26)}…
                          </p>
                        ) : null}
                      </div>
                    ) : null}

                    <input
                      value={photoLabel}
                      onChange={(e) => setPhotoLabel(e.target.value)}
                      placeholder="Describe what the photo verifies..."
                      className="h-10 w-full rounded-xl border border-[#0C261C]/20 bg-white px-3 text-xs"
                    />
                  </div>

                  {/* GPS */}
                  <div className="space-y-4 border-t-2 border-[#0E241B] pt-4">
                    <div className="flex items-center gap-2 font-mono text-xs font-bold text-[#0D7A5F]">
                      <LocateFixed className="h-4 w-4" aria-hidden="true" />
                      GNSS GEOFENCE LOCK
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={requestDeviceGps}
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#0E241B] px-4 text-xs font-bold text-[#D4F257] cursor-pointer"
                      >
                        <LocateFixed className="h-4 w-4" aria-hidden="true" />
                        {gpsStatus === "locating"
                          ? "Acquiring…"
                          : "Use Device GPS"}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const latStr = String(
                            (activeRegion.coordinates[0] + 0.0004).toFixed(5)
                          );
                          const lngStr = String(
                            (activeRegion.coordinates[1] + 0.0003).toFixed(5)
                          );
                          setManualLat(latStr);
                          setManualLng(lngStr);
                          applyManualCoords(latStr, lngStr);
                        }}
                        className="min-h-[44px] rounded-full border border-[#0C261C]/22 bg-white px-4 text-xs font-bold cursor-pointer"
                      >
                        Use Corridor Center
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <input
                        value={manualLat}
                        onChange={(e) => setManualLat(e.target.value)}
                        placeholder="Latitude"
                        className="h-10 rounded-xl border border-[#0C261C]/20 bg-white px-3 font-mono text-xs"
                      />
                      <input
                        value={manualLng}
                        onChange={(e) => setManualLng(e.target.value)}
                        placeholder="Longitude"
                        className="h-10 rounded-xl border border-[#0C261C]/20 bg-white px-3 font-mono text-xs"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => applyManualCoords()}
                      className="text-xs font-bold text-[#0D7A5F] underline underline-offset-2 cursor-pointer"
                    >
                      Apply manual coordinates
                    </button>

                    {capturedGps ? (
                      <div className="space-y-1 font-mono text-[11px]">
                        <p className="font-bold">
                          {capturedGps.lat}°, {capturedGps.lng}° (±
                          {capturedGps.accuracyMeters}m)
                        </p>
                        {liveOffsetMeters !== null ? (
                          <p
                            className={
                              liveOffsetMeters <=
                              activeProject.protocol.gpsGeofenceRadiusMeters
                                ? "text-emerald-800"
                                : "text-rose-700"
                            }
                          >
                            {liveOffsetMeters.toLocaleString("en-US")}m from
                            center (limit ±
                            {activeProject.protocol.gpsGeofenceRadiusMeters}m)
                          </p>
                        ) : null}
                      </div>
                    ) : null}
                  </div>

                  <div className="flex gap-3 lg:col-span-3">
                    <button
                      type="button"
                      onClick={() => setCaptureStep(2)}
                      className="min-h-[48px] rounded-full border border-[#0C261C]/25 px-6 text-xs font-bold cursor-pointer"
                    >
                      ← Back
                    </button>
                    <button
                      type="button"
                      onClick={() => setCaptureStep(4)}
                      className="min-h-[48px] rounded-full bg-[#0E241B] px-7 text-xs font-bold text-[#D4F257] cursor-pointer"
                    >
                      Review &amp; Seal SHA-256 →
                    </button>
                  </div>
                </div>
              ) : null}

              {/* STEP 4: SHA-256 SEAL & DISPATCH */}
              {captureStep === 4 ? (
                <div className="max-w-2xl space-y-6 border-y-2 border-[#0E241B] py-6">
                  <h3 className="font-display text-2xl font-extrabold">
                    Ready to seal cryptographic packet
                  </h3>
                  <dl className="grid grid-cols-2 gap-4 text-xs sm:grid-cols-4">
                    <div>
                      <dt className="font-mono text-[10px] uppercase text-[#0C261C]/55">
                        FPIC Consent
                      </dt>
                      <dd className="mt-1 font-bold">
                        {fpicConfirmed ? fpicMethod : "Missing"}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-mono text-[10px] uppercase text-[#0C261C]/55">
                        Audio Clip
                      </dt>
                      <dd className="mt-1 font-bold">
                        {audioDataUrl ? `${audioSeconds}s (${audioSource})` : "None attached"}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-mono text-[10px] uppercase text-[#0C261C]/55">
                        Photo Hash
                      </dt>
                      <dd className="mt-1 font-mono font-bold">
                        {photoSha256 ? `${photoSha256.slice(0, 10)}…` : "None"}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-mono text-[10px] uppercase text-[#0C261C]/55">
                        GPS Lock
                      </dt>
                      <dd className="mt-1 font-mono font-bold">
                        {capturedGps
                          ? `${liveOffsetMeters ?? 0}m offset`
                          : "Missing"}
                      </dd>
                    </div>
                  </dl>

                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => setCaptureStep(3)}
                      className="min-h-[48px] rounded-full border border-[#0C261C]/25 px-6 text-xs font-bold cursor-pointer"
                    >
                      ← Back
                    </button>
                    <KineticActionButton
                      disabled={sealing}
                      onClick={() => void handleSealPacket()}
                      icon={<FileKey2 className="h-4 w-4" aria-hidden="true" />}
                      activeLabel={isOfflineMode ? "Saved Offline!" : "Sealed!"}
                      className="min-h-[48px] bg-[#0D7A5F] px-7 text-xs font-bold text-white"
                    >
                      {sealing
                        ? "Computing SHA-256…"
                        : isOfflineMode
                          ? "Seal to Offline Vault"
                          : "Seal SHA-256 & Submit to Verifier"}
                    </KineticActionButton>
                  </div>
                </div>
              ) : null}
            </div>
          )
        ) : null}

        {/* ============================================================
            TAB 3: MULTI-CURRENCY WALLET, OFFLINE QUEUE & SUBMISSIONS
            ============================================================ */}
        {tab === "wallet" ? (
          <div className="grid gap-10 lg:grid-cols-12">
            {/* Wallet & Payout Withdrawal */}
            <section className="space-y-6 lg:col-span-5">
              <div className="space-y-4 border-y-2 border-[#0E241B] py-6">
                <div className="flex items-center gap-2 font-mono text-xs font-bold text-[#0D7A5F]">
                  <Wallet className="h-4 w-4" aria-hidden="true" />
                  SCOUT {walletCurrency} WALLET
                </div>
                <div className="font-display text-4xl font-extrabold text-[#0E241B]">
                  {walletStats.availableLocal.toLocaleString("en-US")}{" "}
                  {walletCurrency}
                </div>
                <div className="flex flex-wrap gap-6 font-mono text-xs text-[#0C261C]/70">
                  <span>
                    Pending audit:{" "}
                    {walletStats.pendingLocal.toLocaleString("en-US")}{" "}
                    {walletCurrency}
                  </span>
                  <span>
                    Withdrawn: {withdrawnVnd.toLocaleString("en-US")}{" "}
                    {walletCurrency}
                  </span>
                </div>
                <div className="flex flex-col gap-2 pt-2 sm:flex-row">
                  <input
                    value={bankDest}
                    onChange={(e) => setBankDest(e.target.value)}
                    placeholder="Local Bank / Mobile Money / QR ID"
                    className="h-11 flex-1 rounded-xl border border-[#0C261C]/20 bg-white px-3.5 text-xs"
                  />
                  <button
                    type="button"
                    disabled={walletStats.availableLocal <= 0}
                    onClick={() => {
                      void withdrawScoutEarnings(
                        walletStats.availableLocal,
                        walletCurrency,
                        bankDest
                      );
                      setBankDest("");
                    }}
                    className="min-h-[44px] rounded-full bg-[#0E241B] px-5 text-xs font-bold text-[#D4F257] disabled:opacity-45 cursor-pointer"
                  >
                    Withdraw {walletCurrency}
                  </button>
                </div>
              </div>

              {walletReceipts.length > 0 ? (
                <div className="space-y-2">
                  <h3 className="font-mono text-[10px] font-bold uppercase text-[#0C261C]/55">
                    Withdrawal Receipts
                  </h3>
                  <div className="divide-y divide-[#0C261C]/12 border-y border-[#0C261C]/12 text-xs">
                    {walletReceipts.map((r) => (
                      <div
                        key={r.id}
                        className="flex items-center justify-between py-2.5"
                      >
                        <div>
                          <div className="font-mono font-bold">{r.id}</div>
                          <div className="text-[11px] text-[#0C261C]/60">
                            {r.destination}
                          </div>
                        </div>
                        <div className="font-mono font-bold text-emerald-800">
                          {r.amountVnd.toLocaleString("en-US")}{" "}
                          {r.currency ?? walletCurrency}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}

              {/* Offline Queue */}
              {offlineQueue.length > 0 ? (
                <div className="space-y-3 border-t border-[#0C261C]/15 pt-5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-amber-800">
                      Offline Vault ({offlineQueue.length} pending)
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setOfflineMode(false);
                        void syncOfflineQueue();
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full bg-amber-400 px-3.5 py-1.5 text-xs font-bold text-[#0C261C] cursor-pointer"
                    >
                      <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                      Sync Now
                    </button>
                  </div>
                  <div className="divide-y divide-[#0C261C]/10 text-xs">
                    {offlineQueue.map((item) => (
                      <div key={item.queueId} className="py-2 font-mono">
                        {item.queueId} · {item.projectCode} ·{" "}
                        {item.sha256Preview.slice(0, 12)}…
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}
            </section>

            {/* Submission History */}
            <section className="space-y-4 lg:col-span-7">
              <h2 className="font-display text-xl font-extrabold">
                My Sealed Packets ({samples.length})
              </h2>
              {samples.length === 0 ? (
                <p className="border-y border-[#0C261C]/14 py-10 text-sm text-[#0C261C]/65">
                  No submissions recorded yet. Claim a LIVE study on the Mission
                  Board to submit your first verified packet.
                </p>
              ) : (
                <div className="divide-y divide-[#0C261C]/14 border-y border-[#0C261C]/14">
                  {samples.map((s) => (
                    <div key={s.id} className="space-y-2 py-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => setExpandedSampleId(s.id)}
                          className="text-left cursor-pointer"
                        >
                          <div className="font-mono text-xs font-extrabold text-[#0E241B]">
                            {s.id} ·{" "}
                            <span className="text-[#0D7A5F]">{s.stage}</span>
                          </div>
                          <div className="text-xs text-[#0C261C]/65">
                            {s.riskTriage.respondentCode} · Geofence{" "}
                            {s.gps.geofenceStatus}
                          </div>
                        </button>

                        {s.stage === "RECOLLECTION_REQUESTED" ? (
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedProjectId(s.projectId);
                              setReplacesSampleId(s.id);
                              setTab("capture");
                              setCaptureStep(1);
                            }}
                            className="rounded-full bg-amber-400 px-4 py-1.5 text-xs font-bold text-[#0C261C] cursor-pointer"
                          >
                            Re-collect Now →
                          </button>
                        ) : null}
                      </div>

                      {s.riskTriage.remediationNote ? (
                        <p className="border-l-2 border-amber-500 pl-3 text-xs text-amber-950">
                          Verifier note: {s.riskTriage.remediationNote}
                        </p>
                      ) : null}
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        ) : null}
      </div>
    </div>
  );
}
