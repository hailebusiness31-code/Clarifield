"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import {
  Bot,
  Menu,
  Play,
  Search,
  ShieldCheck,
  UserCheck,
  X,
} from "lucide-react";
import { useClarifield } from "@/lib/clarifield-context";
import { SwapIcon, SNAPPY_EASE } from "@/components/ui/interactive-primitives";

interface LandingNavbarProps {
  onReplayIntro: () => void;
  isActiveSurface?: boolean;
}

const NAV_LINKS = [
  { href: "#story-prologue", label: "Origin" },
  { href: "#story-quest", label: "Unlock Flow" },
  { href: "#architecture", label: "Architecture" },
  { href: "/workspace/organization", label: "Workspaces", isRoute: true },
] as const;

export function LandingNavbar({
  onReplayIntro,
  isActiveSurface = true,
}: LandingNavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { currentUser, openAuthModal, openAgentDrawer, setSearchOpen } =
    useClarifield();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <>
      {/* Top chapter scroll progress rail (Le Duc Hai signature gradient) */}
      <motion.div
        style={{ scaleX, transformOrigin: "left" }}
        className="fixed top-0 right-0 left-0 z-[60] h-[3px] bg-gradient-to-r from-[#D4F257] via-[#10B981] to-[#5CE1E6]"
        aria-hidden="true"
      />

      <header className="sticky top-0 z-40 border-b border-[#0C261C]/12 bg-[#FAF9F6]/92 pt-[env(safe-area-inset-top)] backdrop-blur-md">
        <div className="mx-auto flex min-h-[70px] w-full max-w-[1320px] items-center justify-between gap-3 px-4 sm:px-8">
          <Link
            href="/"
            className="group flex items-center gap-2 whitespace-nowrap"
          >
            <motion.div
              layoutId={isActiveSurface ? "clarifield-brand-mark" : undefined}
              transition={{ duration: 0.8, ease: SNAPPY_EASE }}
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0C261C] text-[#D4F257]"
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            </motion.div>
            <span className="font-display text-base font-extrabold tracking-tight text-[#0C261C]">
              Clarifield
            </span>
            <span className="organic-shimmer hidden items-center rounded-full bg-[#D4F257] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-[#0C261C] sm:inline-flex">
              ED4C Silver
            </span>
          </Link>

          <nav
            aria-label="Primary Sections"
            className="hidden items-center gap-6 text-[13px] font-semibold text-[#0C261C]/80 lg:flex"
          >
            {NAV_LINKS.map((item) =>
              "isRoute" in item && item.isRoute ? (
                <Link
                  key={item.href}
                  href={item.href}
                  className="nav-link-line py-1.5 transition-colors hover:text-[#0C261C]"
                >
                  {item.label}
                </Link>
              ) : (
                <a
                  key={item.href}
                  href={item.href}
                  className="nav-link-line py-1.5 transition-colors hover:text-[#0C261C]"
                >
                  {item.label}
                </a>
              )
            )}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search Clarifield (Ctrl+K)"
              className="hidden min-h-[42px] items-center gap-1.5 rounded-full bg-[#0C261C]/7 px-3.5 text-xs font-semibold text-[#0C261C] transition-colors hover:bg-[#0C261C]/12 sm:inline-flex cursor-pointer"
            >
              <Search className="h-3.5 w-3.5" aria-hidden="true" />
              <kbd className="rounded bg-black/8 px-1.5 py-0.5 font-mono text-[10px]">
                ⌘K
              </kbd>
            </button>

            <button
              type="button"
              onClick={() => openAgentDrawer({ role: "verifier" })}
              className="hidden min-h-[42px] items-center gap-1.5 rounded-full border border-[#0C261C]/18 bg-white px-3.5 text-xs font-bold text-[#0C261C] transition-colors hover:border-emerald-600 hover:bg-emerald-50 md:inline-flex cursor-pointer"
            >
              <Bot className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
              <span>AI Audit</span>
            </button>

            <button
              type="button"
              onClick={onReplayIntro}
              aria-label="Replay Opening Cinema"
              className="hidden min-h-[42px] items-center gap-1.5 rounded-full border border-[#0C261C]/15 bg-white px-3 text-xs font-semibold text-[#0C261C] transition-colors hover:border-[#0C261C] sm:inline-flex cursor-pointer"
            >
              <Play
                className="h-3 w-3 fill-emerald-600 text-emerald-600"
                aria-hidden="true"
              />
              <span className="hidden xl:inline">Replay Intro</span>
            </button>

            <button
              type="button"
              onClick={() =>
                openAuthModal(currentUser?.role ?? "organization")
              }
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#0C261C] px-4 text-xs font-bold text-[#D4F257] transition-transform hover:-translate-y-0.5 cursor-pointer"
            >
              {currentUser ? (
                <>
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#D4F257] font-mono text-[10px] font-extrabold text-[#0C261C]">
                    {currentUser.avatarInitials}
                  </span>
                  <span className="hidden max-w-[96px] truncate sm:inline">
                    {currentUser.name.split(" ")[0]}
                  </span>
                </>
              ) : (
                <>
                  <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Try Free</span>
                </>
              )}
            </button>

            <button
              type="button"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((o) => !o)}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#0C261C]/15 bg-white text-[#0C261C] lg:hidden cursor-pointer"
            >
              <SwapIcon
                swapped={mobileOpen}
                defaultIcon={<Menu className="h-5 w-5" aria-hidden="true" />}
                swappedIcon={<X className="h-5 w-5" aria-hidden="true" />}
              />
            </button>
          </div>
        </div>

        {/* Mobile Menu Drawer */}
        <AnimatePresence>
          {mobileOpen ? (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.24, ease: SNAPPY_EASE }}
              className="overflow-hidden border-t border-[#0C261C]/10 bg-[#FAF9F6] lg:hidden"
            >
              <div className="mx-auto flex flex-col gap-1.5 px-4 py-4">
                {NAV_LINKS.map((item) =>
                  "isRoute" in item && item.isRoute ? (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className="flex min-h-[46px] items-center justify-between rounded-2xl px-4 text-sm font-bold text-[#0C261C] hover:bg-[#0C261C]/6"
                    >
                      <span>{item.label}</span>
                      <span className="font-mono text-xs opacity-50">→</span>
                    </Link>
                  ) : (
                    <a
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className="flex min-h-[46px] items-center justify-between rounded-2xl px-4 text-sm font-bold text-[#0C261C] hover:bg-[#0C261C]/6"
                    >
                      <span>{item.label}</span>
                      <span className="font-mono text-xs opacity-50">↓</span>
                    </a>
                  )
                )}
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      openAgentDrawer({ role: "verifier" });
                    }}
                    className="flex min-h-[46px] items-center justify-center gap-1.5 rounded-full bg-emerald-600 text-xs font-bold text-white cursor-pointer"
                  >
                    <Bot className="h-4 w-4" aria-hidden="true" />
                    <span>AI Audit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      onReplayIntro();
                    }}
                    className="flex min-h-[46px] items-center justify-center gap-1.5 rounded-full border border-[#0C261C]/18 bg-white text-xs font-bold text-[#0C261C] cursor-pointer"
                  >
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Replay Intro</span>
                  </button>
                </div>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </header>
    </>
  );
}
