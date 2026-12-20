"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { NETWORK_TRACTION_STATS } from "@/lib/clarifield-seed";
import type { ClarifieldRole } from "@/lib/clarifield-types";
import { ClarifieldLogo } from "@/components/brand/ClarifieldLogo";
import { AuthFormContent } from "@/components/auth/AuthModal";

const ROLE_CONTEXT: Record<
  ClarifieldRole,
  { heading: string; copy: string }
> = {
  organization: {
    heading: "Research Organization Studio",
    copy: "Design sampling strata, craft multi-type questionnaires with honeypots, lock VND escrow, monitor live coordinates, and export wide-format Stata/R CSV + codebooks.",
  },
  collector: {
    heading: "Field Scout Dispatch & Capture Terminal",
    copy: "Browse live Vietnam studies by province & dialect, pass the anti-tab-switch briefing check, record FPIC/audio/photo/GPS offline, and withdraw settled VND.",
  },
  verifier: {
    heading: "Independent Verifier Forensic Workbench",
    copy: "Review anonymized field submissions side-by-side against dialect audio, GPS offsets, and honeypot controls—scoring a 5-point rubric before escrow payout.",
  },
};

export function WorkspaceAuthGate({
  requestedRole,
}: {
  requestedRole: ClarifieldRole;
}) {
  const router = useRouter();
  const info = ROLE_CONTEXT[requestedRole];

  return (
    <div className="grid min-h-screen lg:grid-cols-12">
      {/* Left Narrative Column — Deep Forest Editorial */}
      <aside className="flex flex-col justify-between bg-[#0B2219] px-6 py-10 text-[#FAF7F0] sm:px-12 lg:col-span-5 lg:py-14">
        <div className="space-y-8">
          <div className="flex items-center justify-between gap-4">
            <Link href="/" aria-label="Clarifield Home">
              <ClarifieldLogo variant="light" size="md" />
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FAF7F0]/75 hover:text-[#D4F257]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back to walkthrough
            </Link>
          </div>

          <div className="space-y-4 pt-6 lg:pt-12">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-widest text-[#D4F257]">
              Authenticated Research Environment
            </p>
            <h1 className="font-display text-3xl font-extrabold leading-[1.08] tracking-tight sm:text-4xl">
              {info.heading}
            </h1>
            <p className="max-w-md text-[15px] leading-relaxed text-[#FAF7F0]/78">
              {info.copy}
            </p>
          </div>
        </div>

        <dl className="mt-12 grid grid-cols-3 gap-4 border-t border-white/15 pt-6">
          <div>
            <dt className="text-[11px] text-[#FAF7F0]/60">Organizations</dt>
            <dd className="font-display mt-0.5 text-2xl font-extrabold text-[#D4F257]">
              {NETWORK_TRACTION_STATS.researchOrganizations}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] text-[#FAF7F0]/60">SEA &amp; Global Scouts</dt>
            <dd className="font-display mt-0.5 text-2xl font-extrabold text-[#FAF7F0]">
              {NETWORK_TRACTION_STATS.vietnamScouts}+
            </dd>
          </div>
          <div>
            <dt className="text-[11px] text-[#FAF7F0]/60">Verifiers</dt>
            <dd className="font-display mt-0.5 text-2xl font-extrabold text-[#7CECC5]">
              {NETWORK_TRACTION_STATS.independentVerifiers}
            </dd>
          </div>
        </dl>
      </aside>

      {/* Right Embedded Sign-In / Registration Column — Open Warm Ivory */}
      <main className="flex items-center justify-center bg-[#FAF8F3] px-5 py-12 text-[#0C261C] sm:px-10 lg:col-span-7">
        <div className="w-full max-w-xl space-y-6">
          <div>
            <h2 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
              Sign in or create your account
            </h2>
            <p className="mt-1 text-sm text-[#0C261C]/68">
              Every project, field capture, rubric score, and payout starts from
              your own authenticated session—no pre-loaded mock samples.
            </p>
          </div>

          <AuthFormContent
            defaultRole={requestedRole}
            onAuthenticated={(role) => {
              if (role !== requestedRole) {
                router.push(`/workspace/${role}`);
              }
            }}
          />
        </div>
      </main>
    </div>
  );
}
