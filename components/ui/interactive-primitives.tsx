"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useAnimationControls,
  useInView,
} from "framer-motion";
import { Check, ChevronDown, X } from "lucide-react";
import { useClarifield } from "@/lib/clarifield-context";

export const SNAPPY_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
export const EXPO_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

/* 0. Scannable Inline Highlight (Le Duc Hai editorial mark system) */
export function Highlight({
  children,
  tone = "emerald",
  className = "",
}: {
  children: React.ReactNode;
  tone?: "citron" | "emerald" | "terracotta" | "cyan" | "amber" | "rose" | "dark";
  className?: string;
}) {
  const tones: Record<typeof tone, string> = {
    citron: "bg-[#D4F257]/90 text-[#0C261C]",
    emerald: "bg-emerald-500/18 text-emerald-900",
    terracotta: "bg-[#F3D3BE] text-[#5A190F]",
    cyan: "bg-[#5CE1E6]/22 text-[#B8F6F9]",
    amber: "bg-amber-200/80 text-amber-950",
    rose: "bg-rose-200/85 text-rose-950",
    dark: "bg-[#0C261C] text-[#D4F257]",
  };

  return (
    <mark
      className={`rounded-md px-1.5 py-0.5 font-semibold not-italic ${tones[tone]} ${className}`}
    >
      {children}
    </mark>
  );
}

/* 1. Text Reveal (Baseline mask-clip rise) */
export function TextReveal({
  children,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <span
      className={`inline-block overflow-hidden pb-[0.06em] -mb-[0.06em] align-bottom ${className}`}
    >
      <motion.span
        className="inline-block"
        initial={{ y: "105%", opacity: 0 }}
        animate={{ y: "0%", opacity: 1 }}
        transition={{ duration: 0.68, delay, ease: EXPO_EASE }}
      >
        {children}
      </motion.span>
    </span>
  );
}

/* 2. Shutter Reveal (clip-path editorial aperture reveal) */
export function ShutterReveal({
  children,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ clipPath: "inset(0 0 100% 0)", opacity: 0.6 }}
      whileInView={{ clipPath: "inset(0 0 0% 0)", opacity: 1 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.72, delay, ease: SNAPPY_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/* 3. Number Pop-In (SSR-safe deterministic initial format + spring pop & count-up) */
export function NumberPopIn({
  value,
  prefix = "",
  suffix = "",
  decimals = 0,
  className = "",
}: {
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const isInView = useInView(ref, { once: true, amount: 0.35 });
  const [display, setDisplay] = useState<number>(value);

  useEffect(() => {
    if (!isInView) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const duration = 760;
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay(value * eased);
      if (p < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        setDisplay(value);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [isInView, value]);

  const formatted =
    decimals > 0
      ? display.toFixed(decimals)
      : Math.round(display).toLocaleString("en-US");

  return (
    <motion.span
      ref={ref}
      initial={false}
      animate={isInView ? { scale: [0.92, 1.04, 1], opacity: 1 } : undefined}
      transition={{ duration: 0.45, ease: SNAPPY_EASE }}
      className={`inline-block font-mono-data tabular-nums ${className}`}
    >
      {prefix}
      {formatted}
      {suffix}
    </motion.span>
  );
}

/* 4. Icon Swap */
export function SwapIcon({
  swapped,
  defaultIcon,
  swappedIcon,
  className = "",
}: {
  swapped: boolean;
  defaultIcon: React.ReactNode;
  swappedIcon: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={`relative inline-flex h-4 w-4 shrink-0 items-center justify-center ${className}`}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={swapped ? "swapped" : "default"}
          initial={{ scale: 0.55, opacity: 0, rotate: -16 }}
          animate={{ scale: 1, opacity: 1, rotate: 0 }}
          exit={{ scale: 0.55, opacity: 0, rotate: 16 }}
          transition={{ duration: 0.16, ease: SNAPPY_EASE }}
          className="inline-flex items-center justify-center"
        >
          {swapped ? swappedIcon : defaultIcon}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/* 5. Kinetic Action Button — Anticipation Wind-Up + Squash & Stretch + Follow-Through */
export function KineticActionButton({
  children,
  activeLabel,
  icon,
  activeIcon = <Check className="h-4 w-4" aria-hidden="true" />,
  onClick,
  disabled = false,
  className = "",
  type = "button",
}: {
  children: React.ReactNode;
  activeLabel?: string;
  icon?: React.ReactNode;
  activeIcon?: React.ReactNode;
  onClick?: () => void | Promise<void>;
  disabled?: boolean;
  className?: string;
  type?: "button" | "submit";
}) {
  const controls = useAnimationControls();
  const [swapped, setSwapped] = useState(false);
  const [rippleKey, setRippleKey] = useState(0);

  const handlePress = async () => {
    if (disabled) return;
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    setRippleKey((k) => k + 1);

    if (!reduced) {
      // Anticipation wind-up -> Squash & Stretch impact -> Elastic settle
      await controls.start({
        scaleX: [1, 0.94, 1.06, 0.985, 1],
        scaleY: [1, 0.94, 0.93, 1.02, 1],
        x: [0, -2, 1, 0, 0],
        transition: {
          duration: 0.36,
          times: [0, 0.22, 0.48, 0.74, 1],
          ease: SNAPPY_EASE,
        },
      });
    }

    await onClick?.();

    if (activeLabel) {
      setSwapped(true);
      window.setTimeout(() => setSwapped(false), 1800);
    }
  };

  return (
    <motion.button
      type={type}
      disabled={disabled}
      animate={controls}
      whileHover={disabled ? undefined : { y: -2, scale: 1.015 }}
      whileTap={disabled ? undefined : { scaleX: 1.03, scaleY: 0.94 }}
      onClick={() => void handlePress()}
      className={`relative inline-flex min-h-[48px] items-center justify-center gap-2 overflow-hidden rounded-full px-6 py-2.5 text-sm font-bold transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-55 ${className}`}
    >
      {/* Follow-through shockwave ring on click */}
      {rippleKey > 0 ? (
        <motion.span
          key={rippleKey}
          initial={{ scale: 0.35, opacity: 0.45 }}
          animate={{ scale: 2.1, opacity: 0 }}
          transition={{ duration: 0.48, ease: "easeOut" }}
          className="pointer-events-none absolute inset-0 rounded-full border-2 border-current"
          aria-hidden="true"
        />
      ) : null}

      {icon ? (
        <SwapIcon
          swapped={swapped}
          defaultIcon={icon}
          swappedIcon={activeIcon}
        />
      ) : null}

      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={swapped && activeLabel ? activeLabel : "idle"}
          initial={{ y: 6, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -6, opacity: 0 }}
          transition={{ duration: 0.14 }}
          className="relative z-10 inline-flex items-center gap-1.5"
        >
          {swapped && activeLabel ? activeLabel : children}
        </motion.span>
      </AnimatePresence>
    </motion.button>
  );
}

/* 6. Text State Swap + Icon Swap Utility Button */
export function TextStateButton({
  idleLabel,
  activeLabel,
  idleIcon,
  activeIcon = <Check className="h-4 w-4" aria-hidden="true" />,
  onAction,
  className = "",
}: {
  idleLabel: string;
  activeLabel: string;
  idleIcon: React.ReactNode;
  activeIcon?: React.ReactNode;
  onAction: () => void | Promise<boolean | void>;
  className?: string;
}) {
  const [swapped, setSwapped] = useState(false);

  const handleClick = async () => {
    await onAction();
    setSwapped(true);
    window.setTimeout(() => setSwapped(false), 2000);
  };

  return (
    <button
      type="button"
      onClick={() => void handleClick()}
      className={`inline-flex min-h-[44px] items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-all active:scale-[0.97] cursor-pointer ${className}`}
    >
      <SwapIcon
        swapped={swapped}
        defaultIcon={idleIcon}
        swappedIcon={activeIcon}
      />
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={swapped ? activeLabel : idleLabel}
          initial={{ y: 5, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -5, opacity: 0 }}
          transition={{ duration: 0.14 }}
        >
          {swapped ? activeLabel : idleLabel}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}

/* 7. Accessible Custom Dropdown List */
export interface DropdownOption {
  id: string;
  label: string;
  meta?: string;
  icon?: React.ReactNode;
  onSelect: () => void;
}

export function CustomDropdown({
  triggerLabel,
  options,
  selectedId,
  align = "right",
  triggerClassName = "",
  menuClassName = "",
}: {
  triggerLabel: string;
  options: DropdownOption[];
  selectedId?: string;
  align?: "left" | "right";
  triggerClassName?: string;
  menuClassName?: string;
}) {
  const [open, setOpen] = useState(false);
  const [focusIdx, setFocusIdx] = useState(0);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (!open) return;
      if (e.key === "Escape") setOpen(false);
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setFocusIdx((i) => (i + 1) % options.length);
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setFocusIdx((i) => (i - 1 + options.length) % options.length);
      }
      if (e.key === "Enter") {
        e.preventDefault();
        options[focusIdx]?.onSelect();
        setOpen(false);
      }
    };
    window.addEventListener("mousedown", onOutside);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mousedown", onOutside);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, focusIdx, options]);

  return (
    <div ref={wrapRef} className="relative inline-block text-left">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={`inline-flex min-h-[44px] items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-all cursor-pointer ${triggerClassName}`}
      >
        <span className="truncate max-w-[180px]">{triggerLabel}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
          aria-hidden="true"
        />
      </button>

      <AnimatePresence>
        {open ? (
          <motion.div
            role="menu"
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 5, scale: 0.96 }}
            transition={{ duration: 0.16, ease: SNAPPY_EASE }}
            className={`absolute z-50 mt-2 w-72 max-w-[calc(100vw-2rem)] rounded-2xl border border-[#0C261C]/15 bg-[#FAF9F6] p-1.5 text-[#0C261C] shadow-2xl ${
              align === "right" ? "right-0" : "left-0"
            } ${menuClassName}`}
          >
            {options.map((opt, idx) => {
              const isSelected = selectedId === opt.id;
              const isFocused = idx === focusIdx;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="menuitem"
                  onMouseEnter={() => setFocusIdx(idx)}
                  onClick={() => {
                    opt.onSelect();
                    setOpen(false);
                  }}
                  className={`flex min-h-[44px] w-full items-center justify-between gap-2.5 rounded-xl px-3 py-2 text-left transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-[#D4F257]/55 font-bold"
                      : isFocused
                        ? "bg-[#0C261C]/8"
                        : "hover:bg-[#0C261C]/6"
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    {opt.icon ? (
                      <span className="shrink-0 text-[#0C261C]/70">
                        {opt.icon}
                      </span>
                    ) : null}
                    <div className="min-w-0">
                      <div className="truncate text-xs font-semibold">
                        {opt.label}
                      </div>
                      {opt.meta ? (
                        <div className="truncate font-mono text-[10px] text-[#0C261C]/60">
                          {opt.meta}
                        </div>
                      ) : null}
                    </div>
                  </div>
                  {isSelected ? (
                    <Check
                      className="h-3.5 w-3.5 shrink-0 text-emerald-700"
                      aria-hidden="true"
                    />
                  ) : null}
                </button>
              );
            })}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

/* 8. Curved SVG Arc Connector (Moving in Arcs) */
export function ArcPathConnector({
  active,
  className = "",
}: {
  active: boolean;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 64 24"
      className={`h-6 w-12 shrink-0 overflow-visible ${className}`}
      aria-hidden="true"
    >
      <path
        d="M 2 18 Q 32 -2 62 18"
        fill="none"
        stroke="currentColor"
        strokeOpacity="0.18"
        strokeWidth="2"
        strokeDasharray="3 3"
      />
      <motion.path
        d="M 2 18 Q 32 -2 62 18"
        fill="none"
        stroke="#10B981"
        strokeWidth="2.4"
        strokeLinecap="round"
        initial={false}
        animate={{ pathLength: active ? 1 : 0 }}
        transition={{ duration: 0.55, ease: SNAPPY_EASE }}
      />
      {active ? (
        <motion.circle
          r="3.2"
          fill="#D4F257"
          initial={{ offsetDistance: "0%", opacity: 1 }}
          animate={{ offsetDistance: "100%", opacity: [1, 1, 0.2] }}
          transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
          style={{ offsetPath: "path('M 2 18 Q 32 -2 62 18')" }}
        />
      ) : null}
    </svg>
  );
}

/* 9. Editorial Toast Stack (Matches Le Duc Hai dark pine + countdown bar) */
export function ToastViewport() {
  const { toasts, dismissToast } = useClarifield();

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed right-4 bottom-4 z-[95] flex w-[min(360px,calc(100vw-2rem))] flex-col gap-2.5"
    >
      <AnimatePresence>
        {toasts.map((toast) => {
          const dotColor =
            toast.tone === "citron"
              ? "bg-[#D4F257]"
              : toast.tone === "amber"
                ? "bg-amber-400"
                : toast.tone === "rose"
                  ? "bg-rose-400"
                  : toast.tone === "cyan"
                    ? "bg-[#5CE1E6]"
                    : "bg-emerald-400";

          const barColor =
            toast.tone === "rose"
              ? "bg-rose-400/80"
              : toast.tone === "amber"
                ? "bg-amber-400/80"
                : "bg-[#D4F257]/80";

          return (
            <motion.div
              key={toast.id}
              layout
              initial={{ opacity: 0, y: 22, scale: 0.93 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: 42, scale: 0.92 }}
              transition={{ type: "spring", stiffness: 360, damping: 28 }}
              className="pointer-events-auto relative overflow-hidden rounded-2xl border border-white/15 bg-[#091E16] p-4 text-[#FAF7F0] shadow-2xl"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <span
                    className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${dotColor}`}
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold leading-snug">
                      {toast.title}
                    </p>
                    {toast.description ? (
                      <p className="mt-1 text-xs leading-relaxed text-[#FAF7F0]/78">
                        {toast.description}
                      </p>
                    ) : null}
                  </div>
                </div>
                <button
                  type="button"
                  aria-label="Close notification"
                  onClick={() => dismissToast(toast.id)}
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#FAF7F0]/70 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <motion.div
                initial={{ scaleX: 1 }}
                animate={{ scaleX: 0 }}
                transition={{ duration: 4.1, ease: "linear" }}
                style={{ transformOrigin: "left" }}
                className={`absolute right-0 bottom-0 left-0 h-[2.5px] ${barColor}`}
              />
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
