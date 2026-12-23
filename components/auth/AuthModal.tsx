"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Building2,
  Compass,
  Copy,
  Database,
  Lock,
  LogIn,
  RefreshCw,
  ShieldAlert,
  UserPlus,
  X,
} from "lucide-react";
import { VIETNAM_CORRIDORS, FIELD_REGIONS } from "@/lib/clarifield-seed";
import { SUPABASE_RLS_FIX_SQL } from "@/lib/supabase-rest";
import { useClarifield } from "@/lib/clarifield-context";
import type { ClarifieldRole, RegionId } from "@/lib/clarifield-types";
import {
  KineticActionButton,
  SNAPPY_EASE,
} from "@/components/ui/interactive-primitives";

const ROLE_OPTIONS: ReadonlyArray<{
  role: ClarifieldRole;
  title: string;
  desc: string;
  icon: typeof Building2;
}> = [
  {
    role: "organization",
    title: "Research Organization",
    desc: "Design sampling, build questionnaires, fund escrow & publish studies live",
    icon: Building2,
  },
  {
    role: "collector",
    title: "Field Scout",
    desc: "Discover nearby studies across SEA & worldwide, capture offline proof & earn locally",
    icon: Compass,
  },
  {
    role: "verifier",
    title: "Data Verifier",
    desc: "Audit audio/photo/GPS blind with a 5-point rubric & release payouts",
    icon: ShieldAlert,
  },
];

export function AuthFormContent({
  defaultRole = "organization",
  onAuthenticated,
}: {
  defaultRole?: ClarifieldRole;
  onAuthenticated?: (role: ClarifieldRole) => void;
}) {
  const {
    registerAccount,
    signInWithEmail,
    supabaseStatus,
    supabaseError,
    supabaseErrorCode,
    retrySupabaseSync,
    copyWithToast,
  } = useClarifield();
  const [showSyncInfo, setShowSyncInfo] = useState(false);
  const [mode, setMode] = useState<"register" | "signin">("register");
  const [role, setRole] = useState<ClarifieldRole>(defaultRole);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [organization, setOrganization] = useState("");
  const [corridorId, setCorridorId] = useState<RegionId>("nam-tra-my-vietnam");
  const [dialectSpecialty, setDialectSpecialty] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const res =
        mode === "register"
          ? await registerAccount({
              name,
              email,
              password,
              role,
              organization,
              corridorId,
              dialectSpecialty,
            })
          : await signInWithEmail(email, password);

      if (!res.ok || !res.user) {
        setError(res.error ?? "Authentication failed.");
        return;
      }
      onAuthenticated?.(res.user.role);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#0C261C]/12 pb-4">
        <div className="inline-flex rounded-full border border-[#0C261C]/14 bg-[#EFECE3] p-1">
          {(
            [
              { id: "register", label: "Create Account" },
              { id: "signin", label: "Sign In" },
            ] as const
          ).map((tab) => {
            const active = mode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setError(null);
                  setMode(tab.id);
                }}
                className={`relative min-h-[38px] rounded-full px-5 text-xs font-bold transition-colors cursor-pointer ${
                  active ? "text-[#FAF9F6]" : "text-[#0C261C]/70"
                }`}
              >
                {active ? (
                  <motion.span
                    layoutId="auth-form-mode-pill"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-[#0C261C]"
                  />
                ) : null}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => {
            if (supabaseStatus === "error") setShowSyncInfo((v) => !v);
          }}
          title={supabaseError ?? undefined}
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
            supabaseStatus === "error"
              ? "cursor-pointer bg-amber-100 text-amber-900 hover:bg-amber-200/80"
              : "cursor-default text-[#0C261C]/70"
          }`}
        >
          <Database
            className={`h-3.5 w-3.5 ${
              supabaseStatus === "error" ? "text-amber-700" : "text-[#0D7A5F]"
            }`}
            aria-hidden="true"
          />
          <span>
            {supabaseStatus === "synced"
              ? "Supabase Live"
              : supabaseStatus === "error"
                ? supabaseErrorCode === "42501"
                  ? "RLS Policy Needed (42501)"
                  : "Local Vault Backup"
                : supabaseStatus === "connecting"
                  ? "Connecting..."
                  : "Local Vault"}
          </span>
        </button>
      </div>

      {supabaseStatus === "error" && (showSyncInfo || supabaseErrorCode === "42501") ? (
        <div className="space-y-2.5 rounded-2xl border border-amber-300/80 bg-amber-50/90 p-3.5 text-xs text-amber-950">
          <p className="font-semibold">
            {supabaseErrorCode === "42501"
              ? "Supabase connected, but PostgreSQL blocked anon access (42501). Your account works safely on Local Vault now."
              : "Cloud sync paused. Your account works safely on Local Vault now."}
          </p>
          {supabaseError ? (
            <p className="break-words font-mono text-[11px] text-amber-900/80">
              {supabaseError}
            </p>
          ) : null}
          <div className="flex flex-wrap items-center gap-2 pt-0.5">
            <button
              type="button"
              onClick={() =>
                void copyWithToast(SUPABASE_RLS_FIX_SQL, "Supabase RLS Fix SQL")
              }
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full bg-[#0C261C] px-3.5 text-xs font-bold text-[#D4F257] cursor-pointer"
            >
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Copy SQL Fix</span>
            </button>
            <button
              type="button"
              onClick={() => void retrySupabaseSync()}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-amber-700/30 bg-white px-3.5 text-xs font-bold text-amber-900 cursor-pointer hover:bg-amber-100/70"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Retry Sync</span>
            </button>
          </div>
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="space-y-5">
        {mode === "register" ? (
          <div className="space-y-2.5">
            <span className="block text-xs font-semibold text-[#0C261C]/60">
              Select Primary Role (switchable after sign-in)
            </span>
            <div className="divide-y divide-[#0C261C]/10 border-y border-[#0C261C]/12">
              {ROLE_OPTIONS.map((item) => {
                const Icon = item.icon;
                const active = role === item.role;
                return (
                  <button
                    key={item.role}
                    type="button"
                    onClick={() => setRole(item.role)}
                    className={`flex w-full items-center gap-3.5 py-3 px-2 text-left transition-colors cursor-pointer ${
                      active ? "bg-[#E7F2EC]/80" : "hover:bg-[#0C261C]/[0.03]"
                    }`}
                  >
                    <Icon
                      className={`h-5 w-5 shrink-0 ${
                        active ? "text-[#0D7A5F]" : "text-[#0C261C]/45"
                      }`}
                      aria-hidden="true"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-bold text-[#0C261C]">
                        {item.title}
                      </div>
                      <div className="text-xs text-[#0C261C]/65">
                        {item.desc}
                      </div>
                    </div>
                    <span
                      className={`h-3.5 w-3.5 rounded-full border-2 ${
                        active
                          ? "border-[#0D7A5F] bg-[#0D7A5F]"
                          : "border-[#0C261C]/25"
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}

        <div className="grid gap-4 sm:grid-cols-2">
          {mode === "register" ? (
            <label className="block space-y-1.5 sm:col-span-2">
              <span className="text-xs font-semibold text-[#0C261C]/65">
                Full Name
              </span>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your full name"
                className="h-11 w-full rounded-xl border border-[#0C261C]/20 bg-white px-3.5 text-sm outline-none focus:border-[#0D7A5F]"
              />
            </label>
          ) : null}

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-[#0C261C]/65">
              Email Address
            </span>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@institution.edu.vn"
              className="h-11 w-full rounded-xl border border-[#0C261C]/20 bg-white px-3.5 text-sm outline-none focus:border-[#0D7A5F]"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-[#0C261C]/65">
              Password
            </span>
            <input
              required
              type="password"
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={mode === "register" ? "Minimum 6 characters" : "Your password"}
              className="h-11 w-full rounded-xl border border-[#0C261C]/20 bg-white px-3.5 text-sm outline-none focus:border-[#0D7A5F]"
            />
          </label>
        </div>

        {mode === "register" ? (
          <div className="grid gap-4 sm:grid-cols-2">
            {role === "organization" ? (
              <label className="block space-y-1.5 sm:col-span-2">
                <span className="text-xs font-semibold text-[#0C261C]/65">
                  Institution / Research Organization
                </span>
                <input
                  required
                  value={organization}
                  onChange={(e) => setOrganization(e.target.value)}
                  placeholder="e.g. Hanoi Climate & Rural Policy Lab"
                  className="h-11 w-full rounded-xl border border-[#0C261C]/20 bg-white px-3.5 text-sm outline-none focus:border-[#0D7A5F]"
                />
              </label>
            ) : (
              <>
                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-[#0C261C]/65">
                    Operating Corridor
                  </span>
                  <select
                    value={corridorId}
                    onChange={(e) => setCorridorId(e.target.value as RegionId)}
                    className="h-11 w-full rounded-xl border border-[#0C261C]/20 bg-white px-3 text-sm outline-none focus:border-[#0D7A5F]"
                  >
                    <optgroup label="Vietnam">
                      {VIETNAM_CORRIDORS.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.name}
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label="Global">
                      {FIELD_REGIONS.filter((r) => r.countryCode !== "VN").map(
                        (r) => (
                          <option key={r.id} value={r.id}>
                            {r.name}, {r.country}
                          </option>
                        )
                      )}
                    </optgroup>
                  </select>
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-[#0C261C]/65">
                    {role === "collector"
                      ? "Spoken Dialects / Languages"
                      : "Verification Specialty & Languages"}
                  </span>
                  <input
                    value={dialectSpecialty}
                    onChange={(e) => setDialectSpecialty(e.target.value)}
                    placeholder={
                      role === "collector"
                        ? "e.g. Quảng Nam Highland, Ca Dong"
                        : "e.g. Agricultural Economics, Ê Đê"
                    }
                    className="h-11 w-full rounded-xl border border-[#0C261C]/20 bg-white px-3.5 text-sm outline-none focus:border-[#0D7A5F]"
                  />
                </label>
              </>
            )}
          </div>
        ) : null}

        {error ? (
          <p
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-800"
          >
            {error}
          </p>
        ) : null}

        <KineticActionButton
          type="submit"
          disabled={busy}
          icon={
            mode === "register" ? (
              <UserPlus className="h-4 w-4" aria-hidden="true" />
            ) : (
              <LogIn className="h-4 w-4" aria-hidden="true" />
            )
          }
          className="min-h-[50px] w-full bg-[#0C261C] text-sm font-bold text-[#D4F257]"
        >
          {busy
            ? "Verifying credentials…"
            : mode === "register"
              ? "Create Account & Enter Clarifield"
              : "Sign In to Workspace"}
        </KineticActionButton>

        <p className="flex items-center justify-center gap-1.5 text-[11px] text-[#0C261C]/58">
          <Lock className="h-3 w-3" aria-hidden="true" />
          <span>
            Credentials are hashed client-side with SHA-256. Zero mock data is
            loaded into your workspace.
          </span>
        </p>
      </form>
    </div>
  );
}

export function AuthModal() {
  const { isAuthModalOpen, authModalPreferredRole, closeAuthModal } =
    useClarifield();
  const router = useRouter();

  return (
    <AnimatePresence>
      {isAuthModalOpen ? (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Sign in or create a Clarifield account"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeAuthModal}
          className="fixed inset-0 z-[88] flex items-center justify-center bg-[#071610]/72 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.97 }}
            transition={{ duration: 0.24, ease: SNAPPY_EASE }}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-[#FAF8F3] text-[#0C261C] shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4 bg-[#0B2219] p-6 text-[#FAF7F0]">
              <div>
                <p className="text-xs font-semibold text-[#D4F257]">
                  Clarifield Access Gate
                </p>
                <h2 className="font-display mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
                  Sign in to continue
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#FAF7F0]/75 sm:text-sm">
                  Create an account or sign in to design real studies, dispatch
                  to Southeast Asia &amp; global scouts, verify submissions, and
                  release escrow.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close sign in dialog"
                onClick={closeAuthModal}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/20 text-white hover:bg-white/15 cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="p-6">
              <AuthFormContent
                defaultRole={authModalPreferredRole}
                onAuthenticated={(targetRole) => {
                  router.push(`/workspace/${targetRole}`);
                }}
              />
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
