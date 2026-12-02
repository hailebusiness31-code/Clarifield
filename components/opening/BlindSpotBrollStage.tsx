"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { BrollApiPayload } from "@/app/api/media/broll/route";
import { FIELD_REGIONS } from "@/lib/clarifield-seed";

interface BlindSpotBrollStageProps {
  onSourceResolved?: (label: string) => void;
}

export default function BlindSpotBrollStage({
  onSourceResolved,
}: BlindSpotBrollStageProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [videoCandidates, setVideoCandidates] = useState<string[]>([]);
  const [candidateIndex, setCandidateIndex] = useState(0);
  const [videoReady, setVideoReady] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function loadBroll() {
      try {
        const res = await fetch("/api/media/broll", {
          signal: controller.signal,
        });
        if (!res.ok) return;
        const data = (await res.json()) as BrollApiPayload;
        const urls = [data.primaryVideoUrl, ...data.backupVideoUrls].filter(
          Boolean
        );
        setVideoCandidates(urls);
        setCandidateIndex(0);
        onSourceResolved?.(data.attribution);
      } catch {
        onSourceResolved?.("Procedural Topographic Telemetry Active");
      }
    }

    void loadBroll();
    return () => controller.abort();
  }, [onSourceResolved]);

  // Procedural topographic + GPS telemetry canvas guarantees 0% black screen on Frame 1
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let width = 0;
    let height = 0;
    let rafId = 0;
    let phase = 0;

    const updateSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      width = Math.max(rect.width, 320);
      height = Math.max(rect.height, 320);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    updateSize();
    const resizeObserver = new ResizeObserver(updateSize);
    resizeObserver.observe(canvas);

    const beacons = [
      { xRatio: 0.19, yRatio: 0.66, label: "CUSCO · -13.53°" },
      { xRatio: 0.78, yRatio: 0.56, label: "MEKONG · 10.04°" },
      { xRatio: 0.54, yRatio: 0.59, label: "RIFT VALLEY · -0.30°" },
      { xRatio: 0.72, yRatio: 0.39, label: "ASSAM · 26.14°" },
      { xRatio: 0.24, yRatio: 0.44, label: "OAXACA · 17.07°" },
    ];

    const renderFrame = () => {
      ctx.fillStyle = "#09090B";
      ctx.fillRect(0, 0, width, height);

      // Subtle emerald atmospheric depth (no purple/indigo)
      const glow = ctx.createRadialGradient(
        width * 0.62,
        height * 0.45,
        20,
        width * 0.55,
        height * 0.5,
        Math.max(width, height) * 0.68
      );
      glow.addColorStop(0, "rgba(16, 185, 129, 0.13)");
      glow.addColorStop(0.45, "rgba(15, 23, 42, 0.28)");
      glow.addColorStop(1, "rgba(9, 9, 11, 0.96)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

      // Drifting GPS degree grid
      const gridStep = 72;
      const driftX = (phase * 14) % gridStep;
      const driftY = (phase * 7) % gridStep;

      ctx.strokeStyle = "rgba(255, 255, 255, 0.045)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = -gridStep + driftX; x < width + gridStep; x += gridStep) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
      }
      for (let y = -gridStep + driftY; y < height + gridStep; y += gridStep) {
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
      }
      ctx.stroke();

      // Procedural topographic contour lines representing remote field terrain
      for (let band = 0; band < 9; band++) {
        const baseY = height * (0.18 + band * 0.082);
        ctx.beginPath();
        for (let x = 0; x <= width; x += 16) {
          const waveA = Math.sin(x * 0.0045 + phase * 0.55 + band * 0.7) * 22;
          const waveB = Math.cos(x * 0.011 - phase * 0.3 + band * 1.1) * 11;
          const y = baseY + waveA + waveB;
          if (x === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }
        ctx.strokeStyle =
          band % 3 === 0
            ? "rgba(16, 185, 129, 0.14)"
            : "rgba(148, 163, 184, 0.08)";
        ctx.lineWidth = band % 3 === 0 ? 1.2 : 0.85;
        ctx.stroke();
      }

      // Beacon nodes with subtle radar rings
      beacons.forEach((beacon, idx) => {
        const bx = width * beacon.xRatio;
        const by = height * beacon.yRatio;
        const pulse = ((phase * 0.8 + idx * 0.37) % 1) * 26;

        ctx.beginPath();
        ctx.arc(bx, by, 4 + pulse, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(16, 185, 129, ${Math.max(0, 0.28 - pulse / 95)})`;
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(bx, by, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(16, 185, 129, 0.85)";
        ctx.fill();
      });

      if (!prefersReduced) {
        phase += 0.012;
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    renderFrame();

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
    };
  }, []);

  const activeVideoUrl = videoCandidates[candidateIndex] ?? null;

  const gpsTickerItems = useMemo(
    () =>
      FIELD_REGIONS.map(
        (region) =>
          `${region.countryCode} // ${region.name.toUpperCase()} [${region.coordinates[0].toFixed(4)}, ${region.coordinates[1].toFixed(4)}]`
      ),
    []
  );

  const handleVideoError = () => {
    setVideoReady(false);
    if (candidateIndex + 1 < videoCandidates.length) {
      setCandidateIndex((prev) => prev + 1);
    }
  };

  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden bg-[#09090B]"
      aria-hidden="true"
    >
      {/* Layer 1: Deterministic Procedural Topographic Canvas (Always live on frame 0) */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

      {/* Layer 2: Real Ambient Field B-Roll Video (fades in smoothly over topography) */}
      {activeVideoUrl ? (
        <video
          key={activeVideoUrl}
          src={activeVideoUrl}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          onCanPlay={() => setVideoReady(true)}
          onError={handleVideoError}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${
            videoReady ? "opacity-28 mix-blend-screen" : "opacity-0"
          }`}
        />
      ) : null}

      {/* Layer 3: Editorial Obsidian Vignette Scrim for >= 7:1 Contrast */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 68% 42%, rgba(9,9,11,0.38) 0%, rgba(9,9,11,0.82) 62%, #09090B 100%)",
        }}
      />
      <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#09090B] to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-[#09090B] via-[#09090B]/85 to-transparent" />

      {/* Layer 4: Subtle GPS Coordinate Reticle Strip */}
      <div className="absolute right-6 top-20 hidden flex-col items-end gap-1.5 font-mono text-[10px] tracking-wider text-zinc-500/80 lg:flex">
        {gpsTickerItems.map((line) => (
          <div key={line} className="flex items-center gap-2">
            <span className="h-1 w-1 rounded-full bg-emerald-500/70" />
            <span>{line}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
