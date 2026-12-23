"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  AlertCircle,
  ArrowLeft,
  Bot,
  Copy,
  Database,
  LogOut,
  RefreshCw,
  Search,
} from "lucide-react";
import { ROLE_LIST } from "@/lib/clarifield-seed";
import { SUPABASE_RLS_FIX_SQL } from "@/lib/supabase-rest";
import type { ClarifieldRole } from "@/lib/clarifield-types";
import { useClarifield } from "@/lib/clarifield-context";
import { useWorkspaceLenis } from "@/lib/use-workspace-lenis";
import { ClarifieldLogo } from "@/components/brand/ClarifieldLogo";
import { WorkspaceAuthGate } from "@/components/auth/WorkspaceAuthGate";
import { OrganizationResearchStudio } from "@/components/workspace/OrganizationResearchStudio";
import { ScoutFieldTerminal } from "@/components/workspace/ScoutFieldTerminal";
import { VerifierForensicWorkbench } from "@/components/workspace/VerifierForensicWorkbench";

interface WorkspaceRolePreviewProps {
  activeRole: ClarifieldRole;
}

const SHELL_THEMES: Record<
  ClarifieldRole,
  {
    headerBg: string;
    logoVariant: "dark" | "light";
    pillTrack: string;
    pillActiveBg: string;
    pillActiveText: string;
    pillInactiveText: string;
    border: string;
    text: string;
    buttonBorder: string;
    aiBg: string;
    aiText: string;
  }
> = {
  organization: {
    headerBg: "bg-[#FAF8F3]/95",
    logoVariant: "dark",
    pillTrack: "bg-[#ECE8DD] border-[#0C261C]/12",
    pillActiveBg: "bg-[#0C261C]",
    pillActiveText: "text-[#D4F257]",
    pillInactiveText: "text-[#0C261C]/70 hover:text-[#0C261C]",
    border: "border-[#0C261C]/10",
    text: "text-[#0C261C]",
    buttonBorder: "border-[#0C261C]/15 bg-white text-[#0C261C]",
    aiBg: "bg-[#0D7A5F]",
    aiText: "text-white",
  },
  collector: {
    headerBg: "bg-[#0A1B14]/95",
    logoVariant: "light",
    pillTrack: "bg-white/10 border-white/15",
    pillActiveBg: "bg-[#D4F257]",
    pillActiveText: "text-[#0C261C]",
    pillInactiveText: "text-white/75 hover:text-white",
    border: "border-white/10",
    text: "text-[#F5F8F4]",
    buttonBorder: "border-white/20 bg-white/10 text-white",
    aiBg: "bg-[#7CECC5]",
    aiText: "text-[#0C261C]",
  },
  verifier: {
    headerBg: "bg-[#091219]/95",
    logoVariant: "light",
    pillTrack: "bg-white/10 border-white/15",
    pillActiveBg: "bg-[#6EE7EE]",
    pillActiveText: "text-[#0C1720]",
    pillInactiveText: "text-white/75 hover:text-white",
    border: "border-white/10",
    text: "text-[#EAF2F7]",
    buttonBorder: "border-white/20 bg-white/10 text-white",
    aiBg: "bg-[#6EE7EE]",
    aiText: "text-[#0C1720]",
  },
};

export function WorkspaceRolePreview({
  activeRole,
}: WorkspaceRolePreviewProps) {
  useWorkspaceLenis(true);

  const {
    currentUser,
    isHydrated,
    supabaseStatus,
    supabaseError,
    supabaseErrorCode,
    retrySupabaseSync,
    copyWithToast,
    samples,
    openAgentDrawer,
    setSearchOpen,
    switchActiveRole,
    signOut,
  } = useClarifield();

  if (!isHydrated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAF8F3]">
        <div className="h-8 w-8 animate-pulse rounded-full bg-[#0C261C]/15" />
      </div>
    );
  }

  // Mandatory Sign-In Gate: zero unauthenticated mock access
  if (!currentUser) {
    return <WorkspaceAuthGate requestedRole={activeRole} />;
  }

  const theme = SHELL_THEMES[activeRole];
  const dbLabel =
    supabaseStatus === "synced"
      ? "Supabase Live"
      : supabaseStatus === "connecting"
        ? "Syncing..."
        : supabaseStatus === "error"
          ? supabaseErrorCode === "42501"
            ? "RLS Fix (42501)"
            : "Local Backup"
          : "Local Vault";
  const dbDotClass =
    supabaseStatus === "synced"
      ? "bg-emerald-500"
      : supabaseStatus === "connecting"
        ? "bg-amber-400 animate-pulse"
        : supabaseStatus === "error"
          ? "bg-rose-500"
          : "bg-slate-400";
  const dbTooltip =
    supabaseStatus === "error" && supabaseError
      ? supabaseError
      : supabaseStatus === "synced"
        ? "Bidirectional Supabase REST sync active (apikey header)"
        : supabaseStatus === "connecting"
          ? "Checking Supabase Postgres connection..."
          : "Running on browser persistent vault (set NEXT_PUBLIC_SUPABASE_URL & KEY to enable live sync)";

  return (
    <div className="min-h-screen w-full">
      <header
        className={`sticky top-0 z-40 border-b pt-[env(safe-area-inset-top)] backdrop-blur-md ${theme.headerBg} ${theme.border} ${theme.text}`}
      >
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-8">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition-opacity hover:opacity-80 ${theme.buttonBorder}`}
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Walkthrough</span>
            </Link>

            <Link href="/" aria-label="Clarifield Home">
              <ClarifieldLogo variant={theme.logoVariant} size="md" />
            </Link>

            <div className="group relative hidden lg:inline-flex">
              <button
                type="button"
                title={dbTooltip}
                aria-label={`${dbLabel}: ${dbTooltip}`}
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10px] font-semibold ${
                  supabaseStatus === "error"
                    ? "border-rose-400/60 bg-rose-500/12 text-rose-700"
                    : theme.buttonBorder
                }`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${dbDotClass}`} />
                {supabaseStatus === "error" ? (
                  <AlertCircle className="h-3 w-3 text-rose-500" aria-hidden="true" />
                ) : (
                  <Database className="h-3 w-3 opacity-70" aria-hidden="true" />
                )}
                {dbLabel}
              </button>
              <div
                role="tooltip"
                className="invisible absolute top-full left-0 z-50 mt-2 w-80 space-y-2.5 rounded-xl border border-[#0C261C]/15 bg-[#0C1720] p-3.5 text-xs leading-relaxed text-[#EAF2F7] opacity-0 shadow-xl transition-all group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100"
              >
                <p className="break-words font-mono text-[11px] text-[#EAF2F7]/90">
                  {dbTooltip}
                </p>
                {supabaseStatus === "error" ? (
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        void copyWithToast(
                          SUPABASE_RLS_FIX_SQL,
                          "Supabase RLS Fix SQL"
                        )
                      }
                      className="inline-flex min-h-[30px] items-center gap-1 rounded-full bg-[#D4F257] px-3 text-[11px] font-bold text-[#0C261C] cursor-pointer"
                    >
                      <Copy className="h-3 w-3" aria-hidden="true" />
                      <span>Copy SQL Fix</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void retrySupabaseSync()}
                      className="inline-flex min-h-[30px] items-center gap-1 rounded-full border border-white/25 px-3 text-[11px] font-bold text-white cursor-pointer hover:bg-white/10"
                    >
                      <RefreshCw className="h-3 w-3" aria-hidden="true" />
                      <span>Retry</span>
                    </button>
                  </div>
                ) : null}
              </div>
            </div>
          </div>

          {/* Seamless Role Switcher */}
          <nav
            aria-label="Workspace Role Switcher"
            className={`flex items-center rounded-full border p-1 ${theme.pillTrack}`}
          >
            {ROLE_LIST.map((item) => {
              const isCurrent = item.role === activeRole;
              return (
                <Link
                  key={item.role}
                  href={item.href}
                  onClick={() => switchActiveRole(item.role)}
                  aria-current={isCurrent ? "page" : undefined}
                  className={`relative rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                    isCurrent ? theme.pillActiveText : theme.pillInactiveText
                  }`}
                >
                  {isCurrent ? (
                    <motion.span
                      layoutId="workspace-role-active-pill"
                      transition={{
                        type: "spring",
                        stiffness: 380,
                        damping: 32,
                      }}
                      className={`absolute inset-0 rounded-full shadow-xs ${theme.pillActiveBg}`}
                    />
                  ) : null}
                  <span className="relative z-10">
                    {item.role === "organization"
                      ? "Research Team"
                      : item.role === "collector"
                        ? "Field Scout"
                        : "Reviewer"}
                  </span>
                </Link>
              );
            })}
          </nav>

          {/* Actions & Authenticated User */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search workspace"
              className={`hidden min-h-[38px] items-center gap-1.5 rounded-full border px-3 text-xs font-semibold md:inline-flex cursor-pointer ${theme.buttonBorder}`}
            >
              <Search className="h-3.5 w-3.5" aria-hidden="true" />
              <kbd className="font-mono text-[10px]">⌘K</kbd>
            </button>

            <button
              type="button"
              onClick={() =>
                openAgentDrawer({
                  role: activeRole,
                  packetId: samples[0]?.id,
                })
              }
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-3.5 text-xs font-bold transition-opacity hover:opacity-90 cursor-pointer ${theme.aiBg} ${theme.aiText}`}
            >
              <Bot className="h-3.5 w-3.5" aria-hidden="true" />
              <span>AI Helper</span>
            </button>

            <div
              className={`inline-flex items-center gap-1.5 rounded-full border py-1 pl-1.5 pr-2 ${theme.buttonBorder}`}
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0D7A5F] font-mono text-[10px] font-bold text-white">
                {currentUser.avatarInitials}
              </span>
              <span className="hidden max-w-[96px] truncate text-xs font-semibold lg:inline">
                {currentUser.name.split(" ")[0]}
              </span>
              <button
                type="button"
                aria-label="Sign out"
                onClick={signOut}
                className="inline-flex h-7 w-7 items-center justify-center rounded-full opacity-70 hover:text-rose-500 hover:opacity-100 cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {activeRole === "organization" ? (
        <OrganizationResearchStudio />
      ) : activeRole === "collector" ? (
        <ScoutFieldTerminal />
      ) : (
        <VerifierForensicWorkbench />
      )}
    </div>
  );
}
