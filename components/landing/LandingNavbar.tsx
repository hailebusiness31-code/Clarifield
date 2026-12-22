"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { Bot, Menu, Search, UserCheck, X } from "lucide-react";
import { useClarifield } from "@/lib/clarifield-context";
import { ClarifieldLogo } from "@/components/brand/ClarifieldLogo";
import { SNAPPY_EASE, SwapIcon } from "@/components/ui/interactive-primitives";

const NAV_LINKS = [
  { href: "#journey", label: "How It Works" },
  { href: "#architecture", label: "Proof & Data" },
  { href: "/workspace/organization", label: "Research Team", isRoute: true },
  { href: "/workspace/collector", label: "Field Scout", isRoute: true },
  { href: "/workspace/verifier", label: "Reviewer", isRoute: true },
] as const;

export function LandingNavbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [pastOpening, setPastOpening] = useState(false);
  const { currentUser, openAuthModal, openAgentDrawer, setSearchOpen } =
    useClarifield();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  useEffect(() => {
    const onScroll = () => {
      const heroEl = document.getElementById("top-hero");
      if (heroEl) {
        const rect = heroEl.getBoundingClientRect();
        setPastOpening(rect.top <= 160);
        setScrolled(rect.top <= -48);
      } else {
        setPastOpening(true);
        setScrolled(window.scrollY > 56);
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <motion.div
        style={{ scaleX, transformOrigin: "left" }}
        className="fixed top-0 right-0 left-0 z-[60] h-[3px] bg-gradient-to-r from-[#D4F257] via-[#10B981] to-[#5CE1E6]"
        aria-hidden="true"
      />

      <header
        className={`fixed top-0 right-0 left-0 z-40 pt-[env(safe-area-inset-top)] transition-all duration-300 ${
          !pastOpening
            ? "pointer-events-none -translate-y-4 opacity-0"
            : scrolled
              ? "translate-y-0 opacity-100 border-b border-[#0C261C]/12 bg-[#FAF8F3]/95 text-[#0C261C] shadow-xs backdrop-blur-md"
              : "translate-y-0 opacity-100 bg-gradient-to-b from-[#071A12]/72 via-[#071A12]/28 to-transparent text-[#FAF7F0]"
        }`}
      >
        <div className="mx-auto flex min-h-[72px] w-full max-w-[1320px] items-center justify-between gap-3 px-5 sm:px-8">
          <Link href="/" className="group flex items-center whitespace-nowrap">
            <ClarifieldLogo variant={scrolled ? "dark" : "light"} size="md" />
          </Link>

          <nav
            aria-label="Primary Navigation"
            className="hidden items-center gap-7 text-[13.5px] font-semibold lg:flex"
          >
            {NAV_LINKS.map((item) =>
              "isRoute" in item && item.isRoute ? (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`nav-link-line py-1 transition-opacity ${
                    scrolled
                      ? "text-[#0C261C]/80 hover:text-[#0C261C]"
                      : "text-[#FAF7F0]/90 hover:text-white"
                  }`}
                >
                  {item.label}
                </Link>
              ) : (
                <a
                  key={item.href}
                  href={item.href}
                  className={`nav-link-line py-1 transition-opacity ${
                    scrolled
                      ? "text-[#0C261C]/80 hover:text-[#0C261C]"
                      : "text-[#FAF7F0]/90 hover:text-white"
                  }`}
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
              className={`hidden min-h-[40px] items-center gap-1.5 rounded-full px-3 text-xs font-medium transition-colors sm:inline-flex cursor-pointer ${
                scrolled
                  ? "bg-[#0C261C]/6 text-[#0C261C] hover:bg-[#0C261C]/12"
                  : "bg-white/14 text-white backdrop-blur-sm hover:bg-white/24"
              }`}
            >
              <Search className="h-3.5 w-3.5" aria-hidden="true" />
              <kbd className="font-mono text-[10px] opacity-80">⌘K</kbd>
            </button>

            <button
              type="button"
              onClick={() => openAgentDrawer({ role: currentUser?.role ?? "verifier" })}
              className={`hidden min-h-[40px] items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold transition-colors md:inline-flex cursor-pointer ${
                scrolled
                  ? "border border-[#0C261C]/15 bg-white text-[#0C261C] hover:border-emerald-700"
                  : "border border-white/25 bg-white/12 text-white backdrop-blur-sm hover:bg-white/22"
              }`}
            >
              <Bot className="h-3.5 w-3.5" aria-hidden="true" />
              <span>AI Helper</span>
            </button>

            <button
              type="button"
              onClick={() => openAuthModal(currentUser?.role ?? "organization")}
              className={`inline-flex min-h-[42px] items-center gap-2 rounded-full px-4 text-xs font-bold transition-transform hover:-translate-y-0.5 cursor-pointer ${
                scrolled
                  ? "bg-[#0C261C] text-[#D4F257]"
                  : "bg-[#D4F257] text-[#0C261C]"
              }`}
            >
              {currentUser ? (
                <>
                  <span
                    className={`flex h-6 w-6 items-center justify-center rounded-full font-mono text-[10px] font-extrabold ${
                      scrolled
                        ? "bg-[#D4F257] text-[#0C261C]"
                        : "bg-[#0C261C] text-[#D4F257]"
                    }`}
                  >
                    {currentUser.avatarInitials}
                  </span>
                  <span className="hidden max-w-[96px] truncate sm:inline">
                    {currentUser.name.split(" ")[0]}
                  </span>
                </>
              ) : (
                <>
                  <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Sign In</span>
                </>
              )}
            </button>

            <button
              type="button"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((o) => !o)}
              className={`inline-flex h-11 w-11 items-center justify-center rounded-full lg:hidden cursor-pointer ${
                scrolled
                  ? "border border-[#0C261C]/15 bg-white text-[#0C261C]"
                  : "border border-white/25 bg-white/14 text-white backdrop-blur-sm"
              }`}
            >
              <SwapIcon
                swapped={mobileOpen}
                defaultIcon={<Menu className="h-5 w-5" aria-hidden="true" />}
                swappedIcon={<X className="h-5 w-5" aria-hidden="true" />}
              />
            </button>
          </div>
        </div>

        <AnimatePresence>
          {mobileOpen ? (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.24, ease: SNAPPY_EASE }}
              className="overflow-hidden border-t border-[#0C261C]/12 bg-[#FAF8F3] text-[#0C261C] lg:hidden"
            >
              <div className="flex flex-col gap-1 px-5 py-4">
                {NAV_LINKS.map((item) =>
                  "isRoute" in item && item.isRoute ? (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className="flex min-h-[46px] items-center justify-between rounded-2xl px-4 text-sm font-semibold hover:bg-[#0C261C]/6"
                    >
                      <span>{item.label}</span>
                      <span className="opacity-45">→</span>
                    </Link>
                  ) : (
                    <a
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className="flex min-h-[46px] items-center justify-between rounded-2xl px-4 text-sm font-semibold hover:bg-[#0C261C]/6"
                    >
                      <span>{item.label}</span>
                      <span className="opacity-45">↓</span>
                    </a>
                  )
                )}
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    openAgentDrawer({ role: currentUser?.role ?? "verifier" });
                  }}
                  className="mt-2 flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-[#0C261C] text-xs font-bold text-[#D4F257] cursor-pointer"
                >
                  <Bot className="h-4 w-4" aria-hidden="true" />
                  <span>Open AI Helper</span>
                </button>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </header>
    </>
  );
}
