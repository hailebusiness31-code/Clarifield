"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, MapPin } from "lucide-react";

export interface StackedPhotoItem {
  id: string;
  src: string;
  alt: string;
  location: string;
  country: string;
  caption: string;
  tag: string;
  payout?: string;
}

interface StackedPhotoDeckProps {
  items: ReadonlyArray<StackedPhotoItem>;
  tone?: "light" | "dark";
  tapeColor?: string;
}

const FAN_ROTATIONS = [0, -5.2, 4.6, -8, 7.8];
const FAN_OFFSET_X = [0, -28, 30, -48, 50];
const FAN_OFFSET_Y = [0, 12, 16, 24, 28];

export function StackedPhotoDeck({
  items,
  tone = "light",
  tapeColor = "bg-[#F6D860]/90",
}: StackedPhotoDeckProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const touchStartXRef = useRef<number | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 639px)");
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const count = items.length;
  if (count === 0) return null;

  const goNext = () => setActiveIndex((prev) => (prev + 1) % count);
  const goPrev = () => setActiveIndex((prev) => (prev - 1 + count) % count);

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartXRef.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
    const delta = endX - touchStartXRef.current;
    touchStartXRef.current = null;
    if (delta < -36) goNext();
    else if (delta > 36) goPrev();
  };

  const ordered = items.map((item, idx) => {
    const stackPos = (idx - activeIndex + count) % count;
    return { item, idx, stackPos };
  });

  const isDark = tone === "dark";

  return (
    <div className="space-y-4 sm:space-y-5">
      <div
        className="relative mx-auto h-[320px] w-full max-w-[540px] sm:h-[420px]"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {ordered.map(({ item, idx, stackPos }) => {
          const isFront = stackPos === 0;
          const clampedPos = Math.min(stackPos, FAN_ROTATIONS.length - 1);
          const mobileScale = isMobile ? 0.52 : 1;
          const spread = (isHovered ? 1.44 : 1) * mobileScale;
          const rotateDeg = isFront
            ? -0.8
            : FAN_ROTATIONS[clampedPos] * (isHovered ? 1.15 : 1);
          const offsetX = FAN_OFFSET_X[clampedPos] * spread;
          const offsetY = FAN_OFFSET_Y[clampedPos] * (isHovered ? 0.85 : 1);
          const scale = isFront ? 1 : Math.max(0.84, 1 - stackPos * 0.045);

          return (
            <motion.button
              key={item.id}
              type="button"
              onClick={() => (isFront ? goNext() : setActiveIndex(idx))}
              animate={{
                x: offsetX,
                y: offsetY,
                rotate: rotateDeg,
                scale,
                opacity: stackPos > 4 ? 0 : 1,
                zIndex: count - stackPos,
              }}
              transition={{
                type: "spring",
                stiffness: 290,
                damping: 26,
                mass: 0.75,
              }}
              whileHover={isFront ? { y: -6, scale: 1.015 } : { y: offsetY - 10 }}
              aria-label={`View photo: ${item.location}, ${item.country}`}
              className="paper-sticker absolute inset-x-3 top-2 bottom-4 flex cursor-pointer flex-col overflow-hidden text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981] sm:inset-x-8"
              style={{
                transformOrigin: "center bottom",
              }}
            >
              {isFront ? (
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute -top-2.5 left-1/2 z-20 h-5 w-24 -translate-x-1/2 -rotate-2 rounded-[2px] shadow-xs ${tapeColor}`}
                />
              ) : null}

              <div className="relative flex-1 w-full overflow-hidden rounded-[9px] bg-[#1E2924]">
                <Image
                  src={item.src}
                  alt={item.alt}
                  fill
                  sizes="(max-width: 768px) 92vw, 480px"
                  className="object-cover object-center transition-transform duration-500"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/65 via-black/20 to-transparent" />
                <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-[#FFFDF8]/92 px-3 py-1 text-xs font-bold text-[#0C261C] shadow-xs">
                  {item.tag}
                </span>
                {item.payout ? (
                  <span className="absolute top-3 right-3 rounded-full bg-[#0C261C]/88 px-3 py-1 font-mono text-xs font-bold text-[#D4F257] shadow-xs">
                    {item.payout}
                  </span>
                ) : null}
                <div className="absolute inset-x-3 bottom-2.5 flex items-center justify-between text-xs font-semibold text-white">
                  <span className="inline-flex items-center gap-1 drop-shadow-xs">
                    <MapPin className="h-3.5 w-3.5 text-[#D4F257]" aria-hidden="true" />
                    {item.location}, {item.country}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 px-2 pt-2.5 pb-1 text-[#0C261C]">
                <p className="line-clamp-1 text-xs font-semibold sm:text-sm">
                  {item.caption}
                </p>
                <span className="shrink-0 rounded-full bg-[#E5F1EA] px-2.5 py-0.5 text-xs font-bold text-[#0D7A5F]">
                  {idx + 1} / {count}
                </span>
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Controls & scrollable thumbnail strip */}
      <div className="mx-auto flex max-w-[540px] flex-wrap items-center justify-between gap-3 px-2">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {items.map((item, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`Select ${item.location}`}
                className={`relative h-9 w-11 shrink-0 overflow-hidden rounded-lg border-2 transition-all cursor-pointer sm:h-10 sm:w-12 ${
                  active
                    ? "scale-105 border-[#D4F257] shadow-md"
                    : isDark
                      ? "border-white/25 opacity-60 hover:opacity-100"
                      : "border-[#0C261C]/15 opacity-65 hover:opacity-100"
                }`}
              >
                <Image
                  src={item.src}
                  alt={item.alt}
                  fill
                  sizes="48px"
                  className="object-cover"
                />
              </button>
            );
          })}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous photo"
            className={`inline-flex h-10 w-10 items-center justify-center rounded-full border transition-colors cursor-pointer ${
              isDark
                ? "border-white/20 bg-white/10 text-white hover:bg-white/20"
                : "border-[#0C261C]/20 bg-white text-[#0C261C] hover:bg-[#0C261C] hover:text-[#D4F257]"
            }`}
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={goNext}
            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-4 text-xs font-bold transition-colors cursor-pointer ${
              isDark
                ? "bg-[#D4F257] text-[#0C261C] hover:bg-[#E1F782]"
                : "bg-[#0C261C] text-[#D4F257] hover:bg-[#143B2B]"
            }`}
          >
            <span>Next Photo</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
