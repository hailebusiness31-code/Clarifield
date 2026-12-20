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
    currentUser,
    samples,
    openAgentDrawer,
    openAuthModal,
    setExpandedSampleId,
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
        title: currentUser
          ? `Signed in as ${currentUser.name}`
          : "Sign In or Create Account",
        meta: currentUser
          ? `${currentUser.organization} · ${currentUser.role}`
          : "Required to launch studies, capture field data, or verify",
        icon: UserCheck,
        action: () =>
          currentUser
            ? router.push(`/workspace/${currentUser.role}`)
            : openAuthModal("organization"),
      },
      {
        group: "Actions",
        title: "Open AI Co-Auditor",
        meta: "Multi-tool forensic verification & escrow audit",
        icon: Bot,
        action: () => openAgentDrawer({ role: currentUser?.role ?? "verifier" }),
      },
      {
        group: "Workflow",
        title: "Walk through all 10 Research Steps",
        meta: "Design → Go-Live → Scout Capture → Rubric → VND Wallet",
        icon: Sparkles,
        action: () => router.push("/#journey"),
      },
      ...ROLE_LIST.map((r) => ({
        group: "Workspaces",
        title: `${r.title} Workspace`,
        meta: r.tagline,
        icon: roleIcons[r.role],
        action: () => router.push(r.href),
      })),
      ...FIELD_REGIONS.filter((r) => r.countryCode === "VN").map((reg) => ({
        group: "Vietnam Corridors",
        title: `${reg.name}, Vietnam`,
        meta: `${reg.languages.join(" / ")} · ${reg.localCurrency}`,
        icon: Compass,
        action: () => router.push("/#journey"),
      })),
      ...samples.map((s) => ({
        group: "Live Packets",
        title: `${s.id} · ${s.audio.language} (${s.riskTriage.riskLevel} Risk)`,
        meta: `SHA-256: ${s.sha256Hash.slice(0, 14)}… · ${s.stage}`,
        icon: FileKey2,
        action: () => setExpandedSampleId(s.id),
      })),
    ];

    return items;
  }, [
    currentUser,
    openAgentDrawer,
    openAuthModal,
    router,
    samples,
    setExpandedSampleId,
  ]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return entries.slice(0, 12);
    return entries.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.meta.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q)
    );
  }, [entries, query]);

  return (
    <AnimatePresence>
      {isSearchOpen ? (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Command Spotlight Search"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeSpotlight}
          className="fixed inset-0 z-[94] flex items-start justify-center bg-[#071610]/65 px-4 pt-[12vh] backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl overflow-hidden rounded-3xl border border-[#0C261C]/15 bg-[#FAF8F3] text-[#0C261C] shadow-2xl"
          >
            <div className="flex items-center gap-3 border-b border-[#0C261C]/12 px-5 py-4">
              <Search className="h-4 w-4 text-[#0D7A5F]" aria-hidden="true" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Jump to a step, corridor, workspace, or live packet…"
                className="w-full bg-transparent text-sm outline-none placeholder:text-[#0C261C]/45"
              />
              <button
                type="button"
                onClick={closeSpotlight}
                className="rounded-md border border-[#0C261C]/15 px-2 py-0.5 font-mono text-[10px] text-[#0C261C]/60 cursor-pointer"
              >
                ESC
              </button>
            </div>

            <div className="max-h-[380px] overflow-y-auto divide-y divide-[#0C261C]/8 py-2">
              {filtered.length === 0 ? (
                <p className="px-5 py-8 text-center text-sm text-[#0C261C]/55">
                  No matching entries found.
                </p>
              ) : (
                filtered.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={`${item.group}-${item.title}`}
                      type="button"
                      onClick={() => {
                        closeSpotlight();
                        item.action();
                      }}
                      className="flex w-full items-center justify-between gap-3 px-5 py-3 text-left transition-colors hover:bg-[#E7F2EC] cursor-pointer"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <Icon
                          className="h-4 w-4 shrink-0 text-[#0D7A5F]"
                          aria-hidden="true"
                        />
                        <div className="min-w-0">
                          <div className="truncate text-sm font-semibold text-[#0C261C]">
                            {item.title}
                          </div>
                          <div className="truncate text-xs text-[#0C261C]/60">
                            {item.meta}
                          </div>
                        </div>
                      </div>
                      <ArrowUpRight
                        className="h-3.5 w-3.5 shrink-0 text-[#0C261C]/40"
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
