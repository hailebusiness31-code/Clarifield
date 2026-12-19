"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  Bot,
  Building2,
  Compass,
  FileKey2,
  Search,
  ShieldAlert,
  Sparkles,
  UserCheck,
} from "lucide-react";
import { useClarifield } from "@/lib/clarifield-context";
import { FIELD_REGIONS, ROLE_LIST } from "@/lib/clarifield-seed";

interface SpotlightEntry {
  group: string;
  title: string;
  meta: string;
  icon: typeof Search;
  action: () => void;
}

export function CommandSpotlight() {
  const {
    isSearchOpen,
    setSearchOpen,
    samples,
    openAgentDrawer,
    openAuthModal,
    setExpandedSampleId,
    unlockAllChapters,
  } = useClarifield();
  const [query, setQuery] = useState("");
  const router = useRouter();

  const closeSpotlight = () => {
    setQuery("");
    setSearchOpen(false);
  };

  useEffect(() => {
    if (!isSearchOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setQuery("");
        setSearchOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isSearchOpen, setSearchOpen]);

  const entries = useMemo<SpotlightEntry[]>(() => {
    const roleIcons = {
      organization: Building2,
      collector: Compass,
      verifier: ShieldAlert,
    };

    const items: SpotlightEntry[] = [
      {
        group: "Actions",
        title: "Sign In or Start Free Trial Persona",
        meta: "Organization · Collector · Verifier",
        icon: UserCheck,
        action: () => openAuthModal("organization"),
      },
      {
        group: "Actions",
        title: "Open AI Co-Auditor Streaming Drawer",
        meta: "Multi-tool forensic verification & escrow payout",
        icon: Bot,
        action: () => openAgentDrawer({ role: "verifier" }),
      },
      {
        group: "Story",
        title: "Unlock All 4 Storytelling Chapters",
        meta: "Protocol -> Capture -> Forensic AI -> Escrow",
        icon: Sparkles,
        action: () => {
          unlockAllChapters();
          router.push("/#story-quest");
        },
      },
      ...ROLE_LIST.map((r) => ({
        group: "Workspaces",
        title: `${r.title} Workspace`,
        meta: r.primaryMetricValue,
        icon: roleIcons[r.role],
        action: () => router.push(r.href),
      })),
      ...FIELD_REGIONS.map((reg) => ({
        group: "Corridors",
        title: `${reg.name}, ${reg.country}`,
        meta: `${reg.localCurrency} · ${reg.languages[0]} · ±${reg.medianAccuracyMeters}m`,
        icon: Compass,
        action: () => router.push("/#story-quest"),
      })),
      ...samples.map((s) => ({
        group: "Evidence Packets",
        title: `${s.id} · ${s.audio.language} (${s.riskTriage.riskLevel} Risk)`,
        meta: `SHA-256: ${s.sha256Hash.slice(0, 14)}... · ${s.stage}`,
        icon: FileKey2,
        action: () => setExpandedSampleId(s.id),
      })),
    ];

    return items;
  }, [
    openAgentDrawer,
    openAuthModal,
    router,
    samples,
    setExpandedSampleId,
    unlockAllChapters,
  ]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return entries.slice(0, 11);
    return entries.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q) ||
        item.meta.toLowerCase().includes(q)
    );
  }, [entries, query]);

  return (
    <AnimatePresence>
      {isSearchOpen ? (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Search Clarifield"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeSpotlight}
          className="fixed inset-0 z-[90] flex items-start justify-center bg-[#070B0C]/65 px-4 pt-16 backdrop-blur-sm sm:pt-24"
        >
          <motion.div
            initial={{ opacity: 0, y: -14, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.97 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl overflow-hidden rounded-3xl border border-[#0C261C]/15 bg-[#FAF7F0] text-[#0C261C] shadow-2xl"
          >
            <div className="flex items-center gap-3 border-b border-[#0C261C]/12 px-5 py-4">
              <Search
                className="h-4 w-4 shrink-0 text-[#0C261C]/60"
                aria-hidden="true"
              />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search packets, Mekong, escrow, AI audit, workspaces..."
                className="w-full bg-transparent text-sm font-medium outline-none placeholder:text-[#0C261C]/45"
              />
              <button
                type="button"
                onClick={closeSpotlight}
                className="rounded-full border border-[#0C261C]/15 px-2.5 py-1 font-mono text-[11px] font-semibold cursor-pointer"
              >
                Esc
              </button>
            </div>

            <div className="max-h-[58vh] overflow-y-auto p-2">
              {filtered.length === 0 ? (
                <p className="p-6 text-center text-sm text-[#0C261C]/60">
                  No matching packets, corridors, or workspaces.
                </p>
              ) : (
                filtered.map((item, idx) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={`${item.group}-${item.title}-${idx}`}
                      type="button"
                      onClick={() => {
                        closeSpotlight();
                        item.action();
                      }}
                      className="flex min-h-[50px] w-full items-center justify-between gap-3 rounded-2xl px-4 py-2.5 text-left transition-colors hover:bg-[#D4F257]/45 cursor-pointer"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#0C261C]/8 text-[#0C261C]">
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                          <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0C261C]/55">
                            {item.group}
                          </div>
                          <div className="truncate text-sm font-semibold">
                            {item.title}
                          </div>
                          <div className="truncate font-mono text-[11px] text-[#0C261C]/60">
                            {item.meta}
                          </div>
                        </div>
                      </div>
                      <ArrowUpRight
                        className="h-4 w-4 shrink-0 opacity-60"
                        aria-hidden="true"
                      />
                    </button>
                  );
                })
              )}
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
