"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Building2,
  Compass,
  Database,
  ShieldAlert,
  ShieldCheck,
  UserPlus,
  X,
} from "lucide-react";
import { DEMO_PERSONAS, useClarifield } from "@/lib/clarifield-context";
import type { ClarifieldRole } from "@/lib/clarifield-types";
import { KineticActionButton, SNAPPY_EASE } from "@/components/ui/interactive-primitives";

const ROLE_META: Record<
  ClarifieldRole,
  { icon: typeof Building2; accent: string; perk: string }
> = {
  organization: {
    icon: Building2,
    accent: "border-emerald-500/40 bg-emerald-500/8 text-emerald-800",
    perk: "Launch campaigns, lock USD escrow & export verified datasets",
  },
  collector: {
    icon: Compass,
    accent: "border-amber-500/40 bg-amber-500/10 text-amber-900",
    perk: "Capture 6-part evidence, sign FPIC & seal SHA-256 packets",
  },
  verifier: {
    icon: ShieldAlert,
    accent: "border-sky-500/40 bg-sky-500/10 text-sky-900",
    perk: "Audit Risk Tiers, catch spoofs & release local payouts",
  },
};

export function AuthModal() {
  const {
    isAuthModalOpen,
    authModalPreferredRole,
    closeAuthModal,
    signInAsPersona,
    signInCustom,
    supabaseConnected,
  } = useClarifield();
  const router = useRouter();

  const [tab, setTab] = useState<"persona" | "custom">("persona");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [organization, setOrganization] = useState("");
  const [role, setRole] = useState<ClarifieldRole>(authModalPreferredRole);

  const handlePersonaEnter = (selectedRole: ClarifieldRole) => {
    signInAsPersona(selectedRole);
    router.push(`/workspace/${selectedRole}`);
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    signInCustom({
      name: name || "Clarifield Trial User",
      email: email || "evaluator@clarifield.org",
      organization: organization || "Field Trust Sandbox",
      role,
    });
    router.push(`/workspace/${role}`);
  };

  return (
    <AnimatePresence>
      {isAuthModalOpen ? (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Sign in or start free Clarifield trial"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeAuthModal}
          className="fixed inset-0 z-[88] flex items-center justify-center bg-[#070B0C]/70 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.96 }}
            transition={{ duration: 0.24, ease: SNAPPY_EASE }}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#0C261C]/15 bg-[#FAF9F6] text-[#0C261C] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-[#0C261C]/10 bg-[#0C261C] p-6 text-[#FAF7F0]">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full bg-[#D4F257] px-3 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#0C261C]">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Instant Access · Zero Wait</span>
                </div>
                <h2 className="font-display mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
                  Enter Clarifield Workspace
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#FAF7F0]/75 sm:text-sm">
                  Pick a pre-seeded persona for a 1-click tour or register your
                  own trial profile.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close sign in dialog"
                onClick={closeAuthModal}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white hover:bg-white/20 cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="p-6">
              {/* Storage Engine Status Pill */}
              <div className="mb-5 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#0C261C]/10 bg-[#F3EDE1] px-4 py-2.5 text-xs">
                <span className="inline-flex items-center gap-2 font-medium text-[#0C261C]">
                  <Database
                    className="h-3.5 w-3.5 text-emerald-700"
                    aria-hidden="true"
                  />
                  {supabaseConnected
                    ? "Supabase Postgres Sync: Connected"
                    : "Hybrid Engine: Local Persistent Vault (Supabase-ready)"}
                </span>
                <span className="font-mono text-[10px] text-[#0C261C]/65">
                  ALL ACTIONS PERSIST
                </span>
              </div>

              {/* Mode Switcher */}
              <div className="mb-6 inline-flex rounded-full border border-[#0C261C]/12 bg-white p-1">
                {(
                  [
                    { id: "persona", label: "1-Click Trial Personas" },
                    { id: "custom", label: "Sign In / Create Account" },
                  ] as const
                ).map((item) => {
                  const active = tab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setTab(item.id)}
                      className={`relative min-h-[40px] rounded-full px-4 text-xs font-bold transition-colors cursor-pointer ${
                        active ? "text-[#0C261C]" : "text-[#0C261C]/60"
                      }`}
                    >
                      {active ? (
                        <motion.span
                          layoutId="auth-modal-tab-pill"
                          transition={{
                            type: "spring",
                            stiffness: 380,
                            damping: 30,
                          }}
                          className="absolute inset-0 rounded-full bg-[#D4F257]"
                        />
                      ) : null}
                      <span className="relative z-10">{item.label}</span>
                    </button>
                  );
                })}
              </div>

              <AnimatePresence mode="wait">
                {tab === "persona" ? (
                  <motion.div
                    key="auth-personas"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.18 }}
                    className="space-y-3"
                  >
                    {(["organization", "collector", "verifier"] as const).map(
                      (r) => {
                        const p = DEMO_PERSONAS[r];
                        const meta = ROLE_META[r];
                        const Icon = meta.icon;
                        return (
                          <motion.button
                            key={r}
                            type="button"
                            whileHover={{ y: -2, scale: 1.005 }}
                            whileTap={{ scale: 0.985 }}
                            onClick={() => handlePersonaEnter(r)}
                            className="group flex min-h-[76px] w-full items-center justify-between gap-4 rounded-2xl border border-[#0C261C]/12 bg-white p-4 text-left transition-all hover:border-[#0C261C] hover:shadow-md cursor-pointer"
                          >
                            <div className="flex min-w-0 items-center gap-3.5">
                              <span
                                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border font-bold ${meta.accent}`}
                              >
                                <Icon className="h-5 w-5" aria-hidden="true" />
                              </span>
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="text-sm font-extrabold text-[#0C261C]">
                                    {p.name}
                                  </span>
                                  <span className="rounded-full bg-[#0C261C]/8 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-[#0C261C]">
                                    {r}
                                  </span>
                                </div>
                                <div className="truncate font-mono text-[11px] text-[#0C261C]/60">
                                  {p.organization}
                                </div>
                                <div className="mt-0.5 text-xs text-slate-600">
                                  {meta.perk}
                                </div>
                              </div>
                            </div>
                            <ArrowRight
                              className="h-4 w-4 shrink-0 text-[#0C261C]/45 transition-transform group-hover:translate-x-1 group-hover:text-emerald-700"
                              aria-hidden="true"
                            />
                          </motion.button>
                        );
                      }
                    )}
                  </motion.div>
                ) : (
                  <motion.form
                    key="auth-custom"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.18 }}
                    onSubmit={handleCustomSubmit}
                    className="space-y-4"
                  >
                    <div className="grid gap-3 sm:grid-cols-2">
                      <label className="block space-y-1">
                        <span className="font-mono text-[11px] font-semibold uppercase text-[#0C261C]/70">
                          Full Name
                        </span>
                        <input
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="e.g. Le Duc Hai"
                          className="h-11 w-full rounded-xl border border-[#0C261C]/18 bg-white px-3.5 text-sm outline-none focus:border-emerald-600"
                        />
                      </label>
                      <label className="block space-y-1">
                        <span className="font-mono text-[11px] font-semibold uppercase text-[#0C261C]/70">
                          Work Email
                        </span>
                        <input
                          required
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="you@organization.org"
                          className="h-11 w-full rounded-xl border border-[#0C261C]/18 bg-white px-3.5 text-sm outline-none focus:border-emerald-600"
                        />
                      </label>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <label className="block space-y-1">
                        <span className="font-mono text-[11px] font-semibold uppercase text-[#0C261C]/70">
                          Organization / Cooperative
                        </span>
                        <input
                          value={organization}
                          onChange={(e) => setOrganization(e.target.value)}
                          placeholder="e.g. Mekong Research Lab"
                          className="h-11 w-full rounded-xl border border-[#0C261C]/18 bg-white px-3.5 text-sm outline-none focus:border-emerald-600"
                        />
                      </label>
                      <label className="block space-y-1">
                        <span className="font-mono text-[11px] font-semibold uppercase text-[#0C261C]/70">
                          Starting Role
                        </span>
                        <select
                          value={role}
                          onChange={(e) =>
                            setRole(e.target.value as ClarifieldRole)
                          }
                          className="h-11 w-full rounded-xl border border-[#0C261C]/18 bg-white px-3.5 text-sm outline-none focus:border-emerald-600"
                        >
                          <option value="organization">
                            Research Organization
                          </option>
                          <option value="collector">Field Collector</option>
                          <option value="verifier">Data Verifier</option>
                        </select>
                      </label>
                    </div>

                    <KineticActionButton
                      type="submit"
                      icon={<UserPlus className="h-4 w-4" aria-hidden="true" />}
                      className="w-full bg-[#0C261C] text-[#D4F257] shadow-[4px_5px_0px_#10B981]"
                    >
                      Create Trial Account &amp; Enter Workspace
                    </KineticActionButton>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
