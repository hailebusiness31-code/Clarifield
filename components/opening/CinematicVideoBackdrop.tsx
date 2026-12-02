"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

interface CinematicVideoBackdropProps {
  videoSrc: string;
  posterSrc: string;
  dimmed?: boolean;
}

/**
 * Full-bleed real MP4 backdrop with slow Ken Burns camera motion AND
 * an always-live procedural topographic wave shader underneath so there
 * is 0% chance of a flat black screen even before video frames decode.
 */
export default function CinematicVideoBackdrop({
  videoSrc,
  posterSrc,
  dimmed = false,
}: CinematicVideoBackdropProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [videoPlaying, setVideoPlaying] = useState(false);

  // Ensure immediate autoplay on iOS Safari & Chrome mobile
  useEffect(() => {
    const videoEl = videoRef.current;
    if (!videoEl) return;
    videoEl.muted = true;
    videoEl.defaultMuted = true;
    const playPromise = videoEl.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => setVideoPlaying(true))
        .catch(() => {
          // Procedural shader canvas remains active underneath
        });
    }
  }, [videoSrc]);

  // Procedural topographic + atmospheric light wave fallback canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let width = 0;
    let height = 0;
    let rafId = 0;
    let t = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(window.innerWidth, 320);
      height = Math.max(window.innerHeight, 480);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize, { passive: true });

    const render = () => {
      ctx.fillStyle = "#09090B";
      ctx.fillRect(0, 0, width, height);

      const radial = ctx.createRadialGradient(
        width * (0.5 + Math.sin(t * 0.35) * 0.12),
        height * 0.44,
        24,
        width * 0.5,
        height * 0.5,
        Math.max(width, height) * 0.75
      );
      radial.addColorStop(0, "rgba(16, 185, 129, 0.22)");
      radial.addColorStop(0.45, "rgba(15, 23, 42, 0.42)");
      radial.addColorStop(1, "rgba(9, 9, 11, 0.98)");
      ctx.fillStyle = radial;
      ctx.fillRect(0, 0, width, height);

      for (let i = 0; i < 11; i++) {
        const yBase = height * (0.16 + i * 0.072);
        ctx.beginPath();
        for (let x = 0; x <= width; x += 18) {
          const y =
            yBase +
            Math.sin(x * 0.004 + t * 0.7 + i * 0.65) * 24 +
            Math.cos(x * 0.009 - t * 0.45 + i) * 12;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle =
          i % 3 === 0
            ? "rgba(16, 185, 129, 0.20)"
            : "rgba(148, 163, 184, 0.09)";
        ctx.lineWidth = i % 3 === 0 ? 1.25 : 0.8;
        ctx.stroke();
      }

      if (!reducedMotion) {
        t += 0.014;
        rafId = window.requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden bg-[#09090B]"
      aria-hidden="true"
    >
      {/* Always-live procedural terrain wave shader underneath */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

      {/* Slow Ken Burns camera push on real bundled 720p H.264 footage */}
      <motion.div
        initial={{ scale: 1.02 }}
        animate={{ scale: 1.14, x: [-4, 6], y: [-3, 4] }}
        transition={{
          duration: 12,
          ease: "linear",
          repeat: Infinity,
          repeatType: "mirror",
        }}
        className="absolute inset-0 h-full w-full"
      >
        <video
          ref={videoRef}
          key={videoSrc}
          src={videoSrc}
          poster={posterSrc}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          onPlaying={() => setVideoPlaying(true)}
          className={`h-full w-full object-cover transition-opacity duration-700 ${
            dimmed
              ? videoPlaying
                ? "opacity-32 saturate-75"
                : "opacity-20"
              : videoPlaying
                ? "opacity-68 saturate-95"
                : "opacity-40"
          }`}
        />
      </motion.div>

      {/* Cinema optical grade & edge vignette (strictly Obsidian + subtle Emerald) */}
      <div
        className="absolute inset-0"
        style={{
          background: dimmed
            ? "radial-gradient(circle at 50% 48%, rgba(9,9,11,0.52) 0%, rgba(9,9,11,0.88) 72%, #09090B 100%)"
            : "radial-gradient(circle at 50% 45%, rgba(9,9,11,0.22) 0%, rgba(9,9,11,0.68) 72%, rgba(9,9,11,0.95) 100%)",
        }}
      />
      <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#09090B]/90 via-[#09090B]/40 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#09090B] via-[#09090B]/70 to-transparent" />
    </div>
  );
}
