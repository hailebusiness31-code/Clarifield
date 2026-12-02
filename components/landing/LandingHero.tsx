"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowRight, Building2, Compass, ShieldAlert } from "lucide-react";
import { ROLE_LIST } from "@/lib/clarifield-seed";
import type { ClarifieldRole } from "@/lib/clarifield-types";
import { LiveEvidenceVisualizer } from "@/components/landing/LiveEvidenceVisualizer";

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

const ROLE_ICONS: Record<ClarifieldRole, typeof Building2> = {
  organization: Building2,
  collector: Compass,
  verifier: ShieldAlert,
};

export function LandingHero() {
  const router = useRouter();
  const [navigatingRole, setNavigatingRole] = useState<ClarifieldRole | null>(
    null
  );

  const handleRoleNavigate = (
    role: ClarifieldRole,
    href: `/workspace/${ClarifieldRole}`
  ) => {
    setNavigatingRole(role);
    window.setTimeout(() => {
      router.push(href);
    }, 180);
  };

  return (
    <section
      id="roles"
      className="mx-auto w-full max-w-7xl px-4 pb-12 pt-6 sm:px-8 sm:pb-20 sm:pt-12"
    >
      <motion.div
        animate={
          navigatingRole
            ? { opacity: 0.72, scale: 0.99, y: -4 }
            : { opacity: 1, scale: 1, y: 0 }
        }
        transition={{ duration: 0.22, ease: EASE_OUT }}
        className="grid items-center gap-8 lg:grid-cols-12 lg:gap-10"
      >
        {/* Left: Crisp Editorial Headline + 3 Compact Role Buttons */}
        <div className="space-y-6 lg:col-span-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50/90 px-3 py-1 font-mono text-[11px] font-medium text-emerald-800">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
            5 CORRIDORS · SHA-256 + FPIC VERIFIED
          </div>

          <h1 className="text-3xl font-semibold leading-[1.08] tracking-[-0.03em] text-slate-900 sm:text-5xl lg:text-[52px]">
            The Global Trust Layer for Ground-Truth Field Data.
          </h1>

          <p className="max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">
            Direct cryptographic provenance and instant local-currency escrow
            connecting research sponsors, regional collectors, and remote
            verifiers.
          </p>

          {/* 3 Sleek Role Workspace Launchers */}
          <div className="space-y-2.5 pt-1">
            <div className="font-mono text-[11px] font-medium text-slate-500">
              ENTER BY ROLE
            </div>

            <div className="grid gap-2.5 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
              {ROLE_LIST.map((item) => {
                const Icon = ROLE_ICONS[item.role];
                const isEntering = navigatingRole === item.role;

                return (
                  <motion.button
                    key={item.role}
                    type="button"
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleRoleNavigate(item.role, item.href)}
                    className={`group flex min-h-[56px] flex-col justify-between rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                      isEntering
                        ? "border-emerald-600 bg-emerald-50/70"
                        : "border-slate-200 bg-white hover:border-emerald-500/70 hover:shadow-xs"
                    }`}
                  >
                    <div className="flex w-full items-center justify-between gap-2">
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-900 transition-colors group-hover:bg-emerald-100 group-hover:text-emerald-800">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <ArrowRight
                        className="h-3.5 w-3.5 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-emerald-600"
                        aria-hidden="true"
                      />
                    </div>

                    <div className="mt-2.5">
                      <div className="text-xs font-semibold text-slate-900 sm:text-sm">
                        {item.title}
                      </div>
                      <div className="mt-0.5 font-mono text-[10px] text-slate-500">
                        {item.primaryMetricValue}
                      </div>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Interactive Live Evidence Visualizer */}
        <div className="lg:col-span-6">
          <LiveEvidenceVisualizer />
        </div>
      </motion.div>
    </section>
  );
}
