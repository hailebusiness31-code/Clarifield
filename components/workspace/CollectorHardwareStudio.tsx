"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  FileKey2,
  LocateFixed,
  Mic,
  MicOff,
  RefreshCw,
  ShieldCheck,
  Square,
  Wifi,
  WifiOff,
} from "lucide-react";
import { useClarifield } from "@/lib/clarifield-context";
import { getRegionById } from "@/lib/clarifield-seed";
import type { FpicMethod } from "@/lib/clarifield-types";
import { KineticActionButton } from "@/components/ui/interactive-primitives";

const NAM_TRA_MY_QUESTIONS = [
  {
    id: "q1",
    prompt:
      "In the Trà Dơn journal: “Già làng ngó quanh quất rồi ngoắc tay biểu vô bếp lửa hong áo cho ráo nác.” What do those dialect phrases mean?",
    options: [
      "Looked confused — waved away — shook off mud",
      "Glanced around — beckoned us in — dried rainwater",
      "Searched for family — pointed ahead — cleared fog",
    ],
    correctIdx: 1,
  },
  {
    id: "q2",
    prompt:
      "What do “nóc” and “sạt lở đứt đàng miết” tell researchers about the site?",
    options: [
      "A communal roof hall flooded by a reservoir",
      "A central warehouse with broken power lines",
      "Traditional mountain hamlets cut off by repeated landslides",
    ],
    correctIdx: 2,
  },
  {
    id: "q3",
    prompt:
      "Which proof bundle best verifies a villager's report that traders cannot pick up cinnamon due to road cuts?",
    options: [
      "Handwritten notebook summary only",
      "GPS-tagged photo/video of the landslide + stored cinnamon + resident audio quote",
      "A letter from a lowland trader",
    ],
    correctIdx: 1,
  },
] as const;

export default function CollectorHardwareStudio() {
  const {
    projects,
    isOfflineMode,
    setOfflineMode,
    offlineQueue,
    queueOfflinePacket,
    syncOfflineQueue,
    submitFieldPacket,
    setExpandedSampleId,
    trustScore,
    examCompleted,
    examTabWarnings,
    recordExamResult,
    showToast,
  } = useClarifield();

  const [activeTab, setActiveTab] = useState<"capture" | "exam" | "queue">(
    "capture"
  );

  // Capture form state
  const [selectedProjectId, setSelectedProjectId] = useState<string>(
    projects[0]?.id ?? "proj-nam-tra-my-00"
  );
  const selectedProject = useMemo(
    () => projects.find((p) => p.id === selectedProjectId) ?? projects[0],
    [projects, selectedProjectId]
  );
  const region = getRegionById(selectedProject.regionId);

  const [answerText, setAnswerText] = useState(
    "Foot trail only — landslide cut slope 1.2km above Trà Dơn junction"
  );
  const [dialectTerm, setDialectTerm] = useState("Sạt lở đứt đàng miết");
  const [audioTranscript, setAudioTranscript] = useState(
    "Mùa bẻ búp quế đường sá cách trở quá nên thương lái nỏ chịu lên thu mua."
  );
  const [photoLabel, setPhotoLabel] = useState(
    "Landslide Trail & Drying Cinnamon Rack"
  );
  const [fpicMethod, setFpicMethod] = useState<FpicMethod>("VOICE_SIGNATURE");
  const [simulateSpoof, setSimulateSpoof] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // REAL MICROPHONE state
  const [micStatus, setMicStatus] = useState<
    "idle" | "recording" | "recorded" | "fallback"
  >("idle");
  const [recordedAudioUrl, setRecordedAudioUrl] = useState<string | null>(null);
  const [recordedSeconds, setRecordedSeconds] = useState(0);
  const [liveLevels, setLiveLevels] = useState<number[]>(
    Array.from({ length: 14 }, () => 0.18)
  );
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const recStartRef = useRef<number>(0);

  // REAL BROWSER GPS state
  const [gpsStatus, setGpsStatus] = useState<
    "idle" | "locating" | "locked" | "error"
  >("idle");
  const [deviceGps, setDeviceGps] = useState<{
    lat: number;
    lng: number;
    accuracyMeters: number;
    source: "DEVICE_GPS" | "TARGET_PARCEL";
  } | null>(null);

  // DUAL COMPETENCY EXAM + TAB-LEAVE ALERT state
  const [examStarted, setExamStarted] = useState(false);
  const [examAnswers, setExamAnswers] = useState<Record<string, number>>({});
  const [localWarnings, setLocalWarnings] = useState(examTabWarnings);

  // Track visibilitychange & blur strictly during active exam
  useEffect(() => {
    if (!examStarted || activeTab !== "exam") return;
    const handleLeave = () => {
      setLocalWarnings((prev) => {
        const next = prev + 1;
        showToast({
          title: `Tab-leave warning #${next}`,
          description:
            "Leaving the FPIC/Dialect assessment is logged for reviewer verification.",
          tone: "amber",
        });
        return next;
      });
    };
    const onVisibility = () => {
      if (document.hidden) handleLeave();
    };
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("blur", handleLeave);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("blur", handleLeave);
    };
  }, [activeTab, examStarted, showToast]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
      streamRef.current?.getTracks().forEach((t) => t.stop());
      if (recordedAudioUrl) URL.revokeObjectURL(recordedAudioUrl);
    };
  }, [recordedAudioUrl]);

  const stopMic = () => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    mediaRecorderRef.current?.stop();
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setRecordedSeconds(
      Math.max(1, Math.round((performance.now() - recStartRef.current) / 1000))
    );
    setMicStatus("recorded");
  };

  const startRealMic = async () => {
    if (micStatus === "recording") {
      stopMic();
      return;
    }
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error("Microphone API unavailable");
      }
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      audioChunksRef.current = [];
      recStartRef.current = performance.now();

      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) audioChunksRef.current.push(ev.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: "audio/webm" });
        const url = URL.createObjectURL(blob);
        setRecordedAudioUrl(url);
      };
      recorder.start();
      setMicStatus("recording");

      // Live frequency meter via WebAudio AnalyserNode
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        const source = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 32;
        source.connect(analyser);
        const bins = new Uint8Array(analyser.frequencyBinCount);
        const draw = () => {
          analyser.getByteFrequencyData(bins);
          setLiveLevels(
            Array.from({ length: 14 }, (_, i) =>
              Math.max(0.14, (bins[i % bins.length] ?? 0) / 255)
            )
          );
          rafRef.current = window.requestAnimationFrame(draw);
        };
        rafRef.current = window.requestAnimationFrame(draw);
      }
    } catch {
      // Graceful fallback if mic permission denied in browser
      setMicStatus("fallback");
      setRecordedSeconds(10);
      showToast({
        title: "Using sample audio clip",
        description:
          "Browser microphone permission declined. Field sample attached cleanly.",
        tone: "amber",
      });
    }
  };

  const acquireBrowserGps = () => {
    setGpsStatus("locating");
    if (!navigator.geolocation) {
      setGpsStatus("error");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setDeviceGps({
          lat: Number(pos.coords.latitude.toFixed(4)),
          lng: Number(pos.coords.longitude.toFixed(4)),
          accuracyMeters: Math.max(1, Number(pos.coords.accuracy.toFixed(1))),
          source: "DEVICE_GPS",
        });
        setGpsStatus("locked");
        showToast({
          title: "Real device GPS locked",
          description: `Accuracy ±${pos.coords.accuracy.toFixed(1)}m · Role mode calibrated.`,
          tone: "emerald",
        });
      },
      () => {
        setGpsStatus("error");
        showToast({
          title: "GPS permission blocked",
          description: "Click 'Use Target Parcel' to lock corridor coordinates.",
          tone: "amber",
        });
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handleSubmitPacket = async () => {
    setSubmitting(true);
    const payload = {
      projectId: selectedProject.id,
      questionPrompt:
        selectedProject.protocol.modularQuestions?.[0]?.prompt ??
        "Field measurement & local observation",
      answerText,
      dialectTerm,
      audioTranscript,
      englishGloss:
        "Live testimony captured with hardware mic, device GPS, and spoken FPIC consent.",
      audioDurationSeconds: recordedSeconds || 28,
      photoLabel,
      fpicMethod,
      simulateSpoof,
      capturedGps: deviceGps ?? undefined,
      recordedAudioMeta: {
        durationSeconds: recordedSeconds || 28,
        sampleRateHz: 48000,
        source: micStatus === "recorded" ? ("LIVE_MIC" as const) : ("SCRIPT_SAMPLE" as const),
      },
      tabSwitchWarnings: localWarnings,
    };

    if (isOfflineMode) {
      await queueOfflinePacket(payload);
      setActiveTab("queue");
    } else {
      const created = await submitFieldPacket(payload);
      setExpandedSampleId(created.id);
    }
    setSubmitting(false);
  };

  const handleGradeExam = () => {
    const score = NAM_TRA_MY_QUESTIONS.filter(
      (q) => examAnswers[q.id] === q.correctIdx
    ).length;
    recordExamResult(score >= 2, localWarnings);
    setExamStarted(false);
  };

  return (
    <div className="space-y-5">
      {/* Hardware & Connectivity Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#0C261C]/12 bg-white px-5 py-3.5">
        <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 ${
              isOfflineMode
                ? "bg-amber-100 text-amber-900"
                : "bg-emerald-100 text-emerald-900"
            }`}
          >
            {isOfflineMode ? (
              <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Wifi className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {isOfflineMode ? "Offline (Highland No-Signal)" : "Online · Auto-Sync On"}
          </span>

          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0C261C] px-3 py-1 font-mono text-[11px] font-bold text-[#D4F257]">
            <Award className="h-3.5 w-3.5" aria-hidden="true" />
            Trust Score: {trustScore}/100
          </span>
        </div>

        <button
          type="button"
          onClick={() => setOfflineMode(!isOfflineMode)}
          className={`min-h-[38px] rounded-full border px-4 text-xs font-bold transition-colors cursor-pointer ${
            isOfflineMode
              ? "border-emerald-600 bg-emerald-600 text-white"
              : "border-amber-400 bg-amber-50 text-amber-950"
          }`}
        >
          {isOfflineMode
            ? "Restore Signal & Auto-Sync"
            : "Simulate Offline (No Signal)"}
        </button>
      </div>

      {/* Mode Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: "capture", label: "Field Capture (Mic + GPS)" },
            {
              id: "exam",
              label: examCompleted
                ? "Dialect & FPIC Exam (Passed)"
                : "Dialect & FPIC Exam (Khảo thí)",
            },
            { id: "queue", label: `Offline Queue (${offlineQueue.length})` },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`min-h-[42px] rounded-full px-4 text-xs font-bold transition-colors cursor-pointer ${
              activeTab === tab.id
                ? "bg-[#0C261C] text-[#D4F257]"
                : "border border-[#0C261C]/15 bg-white text-[#0C261C] hover:border-[#0C261C]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: LIVE CAPTURE STUDIO (REAL MIC + REAL GPS) */}
      {activeTab === "capture" ? (
        <div className="rounded-3xl bg-[#0D241B] p-6 text-[#FAF7F0] shadow-xl">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/12 pb-4">
            <div>
              <h2 className="font-display text-2xl font-extrabold">
                6-Part Evidence Capture
              </h2>
              <p className="text-xs text-white/70">
                Real microphone recording, browser GPS lock &amp; offline SHA-256
                sealing.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSimulateSpoof((s) => !s)}
              className={`min-h-[38px] rounded-full px-3.5 text-[11px] font-bold cursor-pointer ${
                simulateSpoof
                  ? "bg-rose-500 text-white"
                  : "border border-white/20 bg-white/10 text-white"
              }`}
            >
              {simulateSpoof ? "Spoof Test: ON" : "Test Fraud Trap"}
            </button>
          </div>

          <div className="mt-5 space-y-4">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#D4F257]">
                Assigned mission
              </span>
              <select
                value={selectedProjectId}
                onChange={(e) => setSelectedProjectId(e.target.value)}
                className="h-11 w-full rounded-xl border border-white/15 bg-[#143326] px-3 text-sm text-white outline-none"
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.code} — {p.title.slice(0, 56)} (
                    {p.unitPayoutLocal.toLocaleString("en-US")} {p.localCurrency})
                  </option>
                ))}
              </select>
            </label>

            {/* Hardware Row: Real Mic + Real GPS */}
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-white/12 bg-[#143326] p-4 space-y-3">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="inline-flex items-center gap-1.5 text-[#D4F257]">
                    <Mic className="h-4 w-4" aria-hidden="true" />
                    Real Microphone
                  </span>
                  <span className="font-mono text-[10px] text-white/70">
                    {micStatus === "recording"
                      ? "RECORDING..."
                      : micStatus === "recorded"
                        ? `${recordedSeconds}s WAV/WebM`
                        : micStatus === "fallback"
                          ? "Sample Ready"
                          : "Idle"}
                  </span>
                </div>

                {/* Live level visualizer */}
                <div className="flex h-8 items-center gap-1" aria-hidden="true">
                  {liveLevels.map((lvl, idx) => (
                    <motion.span
                      key={idx}
                      animate={{ height: `${Math.round(lvl * 100)}%` }}
                      transition={{ duration: 0.1 }}
                      className={`flex-1 rounded-full ${
                        micStatus === "recording"
                          ? "bg-[#D4F257]"
                          : "bg-emerald-400/50"
                      }`}
                    />
                  ))}
                </div>

                {recordedAudioUrl ? (
                  <audio controls src={recordedAudioUrl} className="h-8 w-full" />
                ) : null}

                <button
                  type="button"
                  onClick={() => void startRealMic()}
                  className={`inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-full text-xs font-bold cursor-pointer ${
                    micStatus === "recording"
                      ? "bg-rose-500 text-white"
                      : "bg-[#D4F257] text-[#0C261C]"
                  }`}
                >
                  {micStatus === "recording" ? (
                    <>
                      <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                      <span>Stop Recording</span>
                    </>
                  ) : micStatus === "fallback" ? (
                    <>
                      <MicOff className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Retry Microphone</span>
                    </>
                  ) : (
                    <>
                      <Mic className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        {micStatus === "recorded"
                          ? "Re-record Voice"
                          : "Record Live Voice"}
                      </span>
                    </>
                  )}
                </button>
              </div>

              <div className="flex flex-col justify-between rounded-2xl border border-white/12 bg-[#143326] p-4 space-y-3">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="inline-flex items-center gap-1.5 text-[#7CECC5]">
                    <LocateFixed className="h-4 w-4" aria-hidden="true" />
                    Browser GPS Lock
                  </span>
                  <span className="font-mono text-[10px] text-white/70">
                    {gpsStatus === "locked" ? "LOCKED" : gpsStatus.toUpperCase()}
                  </span>
                </div>

                {deviceGps ? (
                  <div className="font-mono text-xs space-y-0.5">
                    <div className="font-bold text-white">
                      {deviceGps.lat}°, {deviceGps.lng}°
                    </div>
                    <div className="text-[10px] text-emerald-300">
                      ±{deviceGps.accuracyMeters}m ·{" "}
                      {deviceGps.source === "DEVICE_GPS"
                        ? "Real Device Sensor"
                        : "Target Parcel Preset"}
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-white/70">
                    Capture live coordinates to confirm whether you are inside
                    the {region.name} zone.
                  </p>
                )}

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={acquireBrowserGps}
                    className="min-h-[40px] rounded-full bg-[#7CECC5] text-xs font-bold text-[#0C261C] cursor-pointer"
                  >
                    Use My GPS
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDeviceGps({
                        lat: region.coordinates[0],
                        lng: region.coordinates[1],
                        accuracyMeters: region.medianAccuracyMeters,
                        source: "TARGET_PARCEL",
                      });
                      setGpsStatus("locked");
                    }}
                    className="min-h-[40px] rounded-full border border-white/25 text-xs font-semibold text-white hover:bg-white/10 cursor-pointer"
                  >
                    Target Parcel
                  </button>
                </div>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block space-y-1">
                <span className="text-xs text-white/80">Field response</span>
                <input
                  value={answerText}
                  onChange={(e) => setAnswerText(e.target.value)}
                  className="h-11 w-full rounded-xl border border-white/15 bg-[#143326] px-3 text-sm text-white outline-none"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs text-white/80">FPIC consent method</span>
                <select
                  value={fpicMethod}
                  onChange={(e) => setFpicMethod(e.target.value as FpicMethod)}
                  className="h-11 w-full rounded-xl border border-white/15 bg-[#143326] px-3 text-sm text-white outline-none"
                >
                  <option value="VOICE_SIGNATURE">VOICE_SIGNATURE</option>
                  <option value="DIGITAL_MARK">DIGITAL_MARK</option>
                </select>
              </label>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block space-y-1">
                <span className="text-xs text-white/80">Local dialect phrase</span>
                <input
                  value={dialectTerm}
                  onChange={(e) => setDialectTerm(e.target.value)}
                  className="h-11 w-full rounded-xl border border-white/15 bg-[#143326] px-3 text-sm text-white outline-none"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs text-white/80">Photo subject label</span>
                <input
                  value={photoLabel}
                  onChange={(e) => setPhotoLabel(e.target.value)}
                  className="h-11 w-full rounded-xl border border-white/15 bg-[#143326] px-3 text-sm text-white outline-none"
                />
              </label>
            </div>

            <label className="block space-y-1">
              <span className="text-xs text-white/80">Spoken interview note</span>
              <textarea
                rows={2}
                value={audioTranscript}
                onChange={(e) => setAudioTranscript(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-[#143326] p-3 text-sm text-white outline-none"
              />
            </label>

            <KineticActionButton
              disabled={submitting}
              onClick={() => void handleSubmitPacket()}
              icon={<FileKey2 className="h-4 w-4" aria-hidden="true" />}
              className={`w-full ${
                isOfflineMode
                  ? "bg-amber-400 text-[#0C261C]"
                  : simulateSpoof
                    ? "bg-rose-500 text-white"
                    : "bg-[#D4F257] text-[#0C261C]"
              }`}
            >
              {submitting
                ? "Sealing SHA-256..."
                : isOfflineMode
                  ? "Save to Offline Queue (SHA-256)"
                  : simulateSpoof
                    ? "Submit Spoof Packet (Test Quarantine)"
                    : "Seal SHA-256 & Upload Evidence"}
            </KineticActionButton>
          </div>
        </div>
      ) : null}

      {/* TAB 2: DUAL COMPETENCY & FPIC EXAM (NAM TRÀ MY + ANTI-TAB-SWITCH) */}
      {activeTab === "exam" ? (
        <div className="space-y-5 rounded-3xl border border-[#0C261C]/12 bg-white p-6">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h2 className="font-display text-2xl font-extrabold text-[#0C261C]">
                Nam Trà My Dialect &amp; FPIC Check
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                Staying inside this tab is monitored during active assessment.
              </p>
            </div>
            <div className="flex items-center gap-2">
              {localWarnings > 0 ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 font-mono text-xs font-bold text-amber-900">
                  <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                  Tab leaves: {localWarnings}
                </span>
              ) : null}
              {examCompleted ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-900">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  Certified
                </span>
              ) : null}
            </div>
          </div>

          {!examStarted ? (
            <div className="space-y-4">
              <blockquote className="rounded-2xl bg-[#FAF6EE] p-5 font-editorial text-lg italic leading-relaxed text-[#0C261C]">
                &ldquo;Bữa ni trời mưa dầm dề miết, đường lên mấy cái nóc ở Trà
                Leng trơn trượt khó đi dữ tợn. Bà con mình ưng cái bụng nói thiệt
                cái cảnh khó nghen, chớ giấu giếm mần chi!&rdquo;
              </blockquote>
              <KineticActionButton
                onClick={() => {
                  setExamAnswers({});
                  setExamStarted(true);
                }}
                icon={<CheckCircle2 className="h-4 w-4" aria-hidden="true" />}
                className="bg-[#0C261C] text-[#D4F257]"
              >
                {examCompleted ? "Retake Assessment" : "Start Monitored Check"}
              </KineticActionButton>
            </div>
          ) : (
            <div className="space-y-5">
              {NAM_TRA_MY_QUESTIONS.map((q, idx) => (
                <div
                  key={q.id}
                  className="space-y-2.5 rounded-2xl border border-slate-200 bg-[#FAF9F6] p-4"
                >
                  <p className="text-sm font-bold text-[#0C261C]">
                    {idx + 1}. {q.prompt}
                  </p>
                  <div className="space-y-1.5">
                    {q.options.map((opt, optIdx) => {
                      const picked = examAnswers[q.id] === optIdx;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() =>
                            setExamAnswers((prev) => ({
                              ...prev,
                              [q.id]: optIdx,
                            }))
                          }
                          className={`flex min-h-[44px] w-full items-center rounded-xl border px-4 py-2 text-left text-xs font-medium transition-colors cursor-pointer ${
                            picked
                              ? "border-[#0C261C] bg-[#0C261C] text-[#D4F257] font-bold"
                              : "border-slate-200 bg-white text-slate-800 hover:border-[#0C261C]"
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}

              <KineticActionButton
                onClick={handleGradeExam}
                icon={<ShieldCheck className="h-4 w-4" aria-hidden="true" />}
                className="bg-emerald-600 text-white"
              >
                Submit &amp; Score Assessment
              </KineticActionButton>
            </div>
          )}
        </div>
      ) : null}

      {/* TAB 3: OFFLINE STORAGE & AUTO-SYNC QUEUE */}
      {activeTab === "queue" ? (
        <div className="space-y-4 rounded-3xl border border-[#0C261C]/12 bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl font-extrabold text-[#0C261C]">
                Offline Sync Queue
              </h2>
              <p className="text-xs text-slate-600">
                Packets sealed while offline stay persisted on-device and upload
                automatically when signal returns.
              </p>
            </div>
            <button
              type="button"
              disabled={offlineQueue.length === 0}
              onClick={() => {
                setOfflineMode(false);
                void syncOfflineQueue();
              }}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-emerald-600 px-5 text-xs font-bold text-white disabled:opacity-40 cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sync Now ({offlineQueue.length})</span>
            </button>
          </div>

          {offlineQueue.length === 0 ? (
            <div className="rounded-2xl bg-[#FAF6EE] p-8 text-center text-sm text-slate-600">
              Queue is clear. Toggle &ldquo;Simulate Offline&rdquo; above and
              save a packet to test auto-sync recovery.
            </div>
          ) : (
            <div className="space-y-2.5">
              {offlineQueue.map((item) => (
                <div
                  key={item.queueId}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50/70 p-4"
                >
                  <div>
                    <div className="font-mono text-xs font-bold text-[#0C261C]">
                      {item.queueId} · {item.regionLabel}
                    </div>
                    <div className="font-mono text-[10px] text-slate-600">
                      SHA-256: {item.sha256Preview.slice(0, 22)}... ·{" "}
                      {(item.estimatedBytes / 1024).toFixed(1)} KB
                    </div>
                  </div>
                  <span className="rounded-full bg-amber-200 px-3 py-1 font-mono text-[10px] font-bold text-amber-950">
                    WAITING FOR SIGNAL
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
