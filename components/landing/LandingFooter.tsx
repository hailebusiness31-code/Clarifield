import Link from "next/link";
import { Play, ShieldCheck } from "lucide-react";
import { FIELD_REGIONS, RESEARCH_HUBS, ROLE_LIST } from "@/lib/clarifield-seed";

interface LandingFooterProps {
  onReplayIntro: () => void;
}

export function LandingFooter({ onReplayIntro }: LandingFooterProps) {
  return (
    <footer className="border-t border-slate-200 bg-[#FAF9F6]">
      <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-8 sm:py-16">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="space-y-4 md:col-span-5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-emerald-400">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              </div>
              <span className="text-base font-semibold tracking-tight text-slate-900">
                Clarifield
              </span>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-slate-600">
              The Global Trust Layer for Ground-Truth Field Data. Cryptographic
              provenance, risk-adaptive verification, and instant multi-currency
              escrow across frontier research corridors.
            </p>
            <button
              type="button"
              onClick={onReplayIntro}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-emerald-500/50 hover:text-slate-900 cursor-pointer"
            >
              <Play
                className="h-3 w-3 fill-emerald-600 text-emerald-600"
                aria-hidden="true"
              />
              <span>Replay Opening Cinema</span>
            </button>
          </div>

          <div className="space-y-3 md:col-span-3">
            <div className="font-mono text-xs font-semibold text-slate-900">
              ROLE WORKSPACES
            </div>
            <ul className="space-y-2 text-sm text-slate-600">
              {ROLE_LIST.map((role) => (
                <li key={role.role}>
                  <Link
                    href={role.href}
                    className="transition-colors hover:text-emerald-700"
                  >
                    {role.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-3 md:col-span-4">
            <div className="font-mono text-xs font-semibold text-slate-900">
              ACTIVE SEED CORRIDORS & HUBS
            </div>
            <p className="font-mono text-xs leading-relaxed text-slate-600">
              Field Regions:{" "}
              {FIELD_REGIONS.map((r) => `${r.name} (${r.countryCode})`).join(
                " · "
              )}
            </p>
            <p className="font-mono text-xs leading-relaxed text-slate-500">
              Research Hubs:{" "}
              {RESEARCH_HUBS.map((h) => h.city).join(" · ")}
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-col justify-between gap-2 border-t border-slate-200/80 pt-6 font-mono text-xs text-slate-500 sm:flex-row">
          <span>CLARIFIELD PROTOCOL · SHA-256 + FPIC CHAIN OF CUSTODY</span>
          <span>ENTERPRISE RESEARCH INFRASTRUCTURE</span>
        </div>
      </div>
    </footer>
  );
}
