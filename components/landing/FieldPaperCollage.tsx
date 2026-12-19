"use client";

import { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Award, MapPin, Mic, Pause, Play, ShieldCheck } from "lucide-react";
import { useClarifield } from "@/lib/clarifield-context";
import { SNAPPY_EASE } from "@/components/ui/interactive-primitives";

interface FieldPaperCollageProps {
  activeArtifactId: string;
  onFocusArtifact: (id: string) => void;
}

const MINI_BARS = [0.35, 0.72, 0.94, 0.56, 0.85, 0.62, 0.9, 0.44, 0.78, 0.5];

export function FieldPaperCollage({
  activeArtifactId,
  onFocusArtifact,
}: FieldPaperCollageProps) {
  const { setExpandedSampleId } = useClarifield();
  const [stampPaused, setStampPaused] = useState(false);

  const isFocused = (id: string) => activeArtifactId === id;
  const dimClass = (id: string) =>
    activeArtifactId && activeArtifactId !== id
      ? "opacity-55 saturate-75 sm:scale-[0.97]"
      : "opacity-100 scale-100";

  return (
    <div className="relative mx-auto grid w-full max-w-[540px] select-none grid-cols-1 gap-4 sm:grid-cols-2 lg:block lg:h-[510px]">
      {/* Subtle editorial serif watermark */}
      <span
        aria-hidden="true"
        className="font-editorial pointer-events-none hidden lg:block absolute -top-12 -right-3 text-[320px] leading-none italic text-[#0C261C]/[0.045]"
      >
        C
      </span>

      {/* Element 1: Taped Paper-Wrap Field Certificate Card (ED4C Silver Award) */}
      <motion.button
        type="button"
        initial={{ opacity: 0, y: 24, rotate: 0 }}
        animate={{ opacity: 1, y: 0, rotate: 0 }}
        transition={{ duration: 0.72, ease: SNAPPY_EASE }}
        whileHover={{ rotate: 1, y: -5, scale: 1.02 }}
        onMouseEnter={() => onFocusArtifact("award")}
        onClick={() => setExpandedSampleId("EVD-VN-7729")}
        className={`group relative cursor-pointer rounded-2xl border-[6px] border-[#FFFDF8] bg-[#FFFDF8] p-2 text-left shadow-[8px_10px_0px_#0C261C] transition-all duration-300 lg:absolute lg:top-4 lg:right-2 lg:z-20 lg:w-[60%] lg:rotate-3 ${
          isFocused("award")
            ? "lg:z-30 lg:rotate-1 ring-2 ring-[#D9482B]"
            : ""
        } ${dimClass("award")}`}
      >
        {/* Masking tape strip */}
        <span
          aria-hidden="true"
          className="hidden lg:block absolute -top-4 left-1/2 h-6 w-24 -translate-x-1/2 -rotate-2 bg-[#E9DFC8]/95 shadow-xs transition-transform group-hover:-translate-y-0.5"
        />
        <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-[#F3EDE1]">
          <Image
            src="/images/ed4c-silver.jpg"
            alt="ED4C 2026 Silver Award Certificate for Clarifield"
            fill
            sizes="(max-width: 1024px) 100vw, 340px"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </div>
        <div className="flex items-center justify-between pt-2.5 px-1 text-[11px] font-bold text-[#0C261C]">
          <span className="inline-flex items-center gap-1">
            <Award className="h-3.5 w-3.5 text-[#D9482B]" aria-hidden="true" />
            ED4C SILVER · 2ND PRIZE
          </span>
          <span className="font-mono text-[#D9482B]">2026</span>
        </div>
      </motion.button>

      {/* Element 2: Dog-Ear Folded Dialect Audio Evidence Slip */}
      <motion.button
        type="button"
        initial={{ opacity: 0, y: 26 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.78, delay: 0.12, ease: SNAPPY_EASE }}
        whileHover={{ rotate: -1, y: -5, scale: 1.02 }}
        onMouseEnter={() => onFocusArtifact("capture")}
        onClick={() => setExpandedSampleId("EVD-PE-8841")}
        className={`group relative cursor-pointer overflow-hidden rounded-2xl border-[5px] border-[#E7DCC8] bg-[#0D241B] p-4 text-left text-[#FAF7F0] shadow-[6px_8px_0px_#10B981] transition-all duration-300 lg:absolute lg:bottom-8 lg:left-0 lg:z-20 lg:w-[54%] lg:-rotate-4 ${
          isFocused("capture")
            ? "lg:z-30 lg:-rotate-1 ring-2 ring-emerald-400"
            : ""
        } ${dimClass("capture")}`}
      >
        {/* Paper corner fold accent */}
        <span
          aria-hidden="true"
          className="absolute top-0 right-0 h-5 w-5 border-b border-l border-white/25 bg-[#D4F257]/85"
        />
        <div className="flex items-center justify-between font-mono text-[10px] text-[#D4F257]">
          <span className="inline-flex items-center gap-1">
            <Mic className="h-3 w-3" aria-hidden="true" />
            QUECHUA · FPIC
          </span>
          <span>±2.6m</span>
        </div>
        <div className="my-3 flex h-10 items-center gap-1" aria-hidden="true">
          {MINI_BARS.map((amp, i) => (
            <motion.span
              key={i}
              animate={{
                height: [
                  `${Math.max(22, amp * 42)}%`,
                  `${Math.max(32, amp * 100)}%`,
                  `${Math.max(22, amp * 46)}%`,
                ],
              }}
              transition={{
                duration: 0.9 + (i % 3) * 0.18,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="flex-1 rounded-full bg-emerald-400"
            />
          ))}
        </div>
        <p className="font-editorial text-sm italic text-[#FAF7F0]/90">
          &ldquo;Every voice sealed on-site.&rdquo;
        </p>
        <div className="mt-2 flex items-center justify-between font-mono text-[10px] text-emerald-300">
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3 w-3" aria-hidden="true" />
            Cusco, Peru
          </span>
          <span>Inspect →</span>
        </div>
      </motion.button>

      {/* Element 3: Organic Shimmer Citron Escrow Highlight Card */}
      <motion.div
        layoutId="global-trust-telemetry-card"
        initial={{ opacity: 0, scale: 0.92, y: 18 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{
          duration: 0.65,
          delay: 0.22,
          type: "spring",
          stiffness: 220,
          damping: 22,
        }}
        whileHover={{ y: -4, scale: 1.03 }}
        onMouseEnter={() => onFocusArtifact("escrow")}
        className={`organic-shimmer rounded-2xl border-2 border-[#0C261C] bg-[#D4F257] p-4 text-[#0C261C] shadow-[6px_7px_0px_#0C261C] transition-all duration-300 sm:col-span-2 lg:col-span-1 lg:absolute lg:right-4 lg:bottom-4 lg:z-25 lg:w-[46%] ${
          isFocused("escrow") ? "lg:z-30 ring-2 ring-[#0C261C]" : ""
        } ${dimClass("escrow")}`}
      >
        <div className="flex items-center justify-between font-mono text-[10px] font-bold uppercase tracking-wider">
          <span>DIRECT ESCROW</span>
          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
        </div>
        <div className="font-display mt-1.5 text-3xl font-extrabold tracking-tight">
          84% <span className="text-sm font-bold">to field</span>
        </div>
        <p className="mt-1 text-[11px] font-semibold leading-snug text-[#0C261C]/80">
          Zero middleman skimming · &lt;4.5m local payout in PEN, VND, KES, INR, MXN.
        </p>
      </motion.div>

      {/* Element 4: Pausable Rotating Die-Cut SHA-256 Seal Stamp (desktop) */}
      <motion.div
        initial={{ opacity: 0, scale: 0.72 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.34, type: "spring" }}
        onMouseEnter={() => onFocusArtifact("seal")}
        className={`hidden lg:flex lg:absolute lg:top-8 lg:left-2 lg:z-25 h-32 w-32 flex-col items-center justify-center rounded-full border-2 border-dashed border-[#0C261C] bg-[#FFF8EA] text-center shadow-lg transition-all duration-300 ${
          isFocused("seal") ? "lg:z-30 scale-105 bg-[#D4F257]" : ""
        } ${dimClass("seal")}`}
      >
        <div
          data-paused={stampPaused}
          className="seal-spin flex h-full w-full flex-col items-center justify-center p-2"
        >
          <span className="font-mono text-[9px] font-bold uppercase tracking-widest text-[#D9482B]">
            SHA-256
          </span>
          <span className="font-display mt-0.5 text-sm font-extrabold leading-tight text-[#0C261C]">
            99.42%
          </span>
          <span className="font-mono text-[9px] font-semibold text-[#0C261C]/75">
            5 CORRIDORS
          </span>
        </div>
        <button
          type="button"
          aria-label={stampPaused ? "Resume seal spin" : "Pause seal spin"}
          onClick={(e) => {
            e.stopPropagation();
            setStampPaused((p) => !p);
          }}
          className="absolute -right-1 -bottom-1 flex h-8 w-8 items-center justify-center rounded-full border border-[#0C261C] bg-[#FAF9F6] text-[#0C261C] shadow cursor-pointer"
        >
          {stampPaused ? (
            <Play className="h-3 w-3" aria-hidden="true" />
          ) : (
            <Pause className="h-3 w-3" aria-hidden="true" />
          )}
        </button>
      </motion.div>
    </div>
  );
}
