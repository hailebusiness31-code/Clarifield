"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Pause, Play, Volume2 } from "lucide-react";
import type { AudioEvidenceMetadata } from "@/lib/clarifield-types";

export default function AudioWaveformSynthesizer({
  audio,
}: {
  audio: AudioEvidenceMetadata;
}) {
  const [playing, setPlaying] = useState(false);
  const timerRef = useRef<number | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      if (ctxRef.current) {
        void ctxRef.current.close().catch(() => undefined);
      }
    };
  }, []);

  const togglePlayback = () => {
    if (playing) {
      setPlaying(false);
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      return;
    }

    setPlaying(true);
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        ctxRef.current = ctx;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(220, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(330, ctx.currentTime + 0.18);
        gain.gain.setValueAtTime(0.035, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.28);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.3);
      }
    } catch {
      // Visual playback continues cleanly if WebAudio is blocked
    }

    timerRef.current = window.setTimeout(() => {
      setPlaying(false);
      timerRef.current = null;
    }, 3200);
  };

  return (
    <div className="rounded-2xl border border-[#0C261C]/12 bg-[#FAF7F0] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-wider text-[#0C261C]">
          <Volume2 className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
          <span>
            2 · {audio.language} ({audio.durationSeconds}s · {audio.sampleRateHz / 1000}kHz)
          </span>
        </div>
        <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 font-mono text-[10px] font-bold text-emerald-800">
          {Math.round(audio.semanticMatchScore * 100)}% Match
        </span>
      </div>

      <div className="mt-3 flex items-center gap-3">
        <button
          type="button"
          onClick={togglePlayback}
          aria-label={playing ? "Pause audio preview" : "Play audio preview"}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#0C261C] text-[#D4F257] transition-transform hover:scale-105 active:scale-95 cursor-pointer"
        >
          {playing ? (
            <Pause className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Play className="ml-0.5 h-4 w-4" aria-hidden="true" />
          )}
        </button>

        <div className="flex h-12 flex-1 items-center gap-1" aria-hidden="true">
          {audio.waveformPeaks.map((peak, i) => (
            <motion.span
              key={`${audio.clipId}-${i}`}
              animate={
                playing
                  ? {
                      height: [
                        `${Math.max(20, peak * 38)}%`,
                        `${Math.max(28, peak * 100)}%`,
                        `${Math.max(20, peak * 46)}%`,
                      ],
                    }
                  : { height: `${Math.max(22, peak * 78)}%` }
              }
              transition={{
                duration: 0.65 + (i % 4) * 0.12,
                repeat: playing ? Infinity : 0,
                ease: "easeInOut",
              }}
              className={`flex-1 rounded-full transition-colors ${
                playing ? "bg-emerald-600" : "bg-[#0C261C]/55"
              }`}
            />
          ))}
        </div>
      </div>

      <div className="mt-3 space-y-1 border-t border-[#0C261C]/10 pt-2.5 text-xs">
        <p className="font-editorial italic text-[#0C261C]/85">
          &ldquo;{audio.transcriptSnippet}&rdquo;
        </p>
        <p className="text-[11px] text-slate-600">
          Gloss: {audio.englishGloss}
        </p>
      </div>
    </div>
  );
}
