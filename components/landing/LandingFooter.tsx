import Link from "next/link";
import { Play, ShieldCheck } from "lucide-react";
import { ROLE_LIST } from "@/lib/clarifield-seed";

interface LandingFooterProps {
  onReplayIntro: () => void;
}

export function LandingFooter({ onReplayIntro }: LandingFooterProps) {
  return (
    <footer className="border-t border-slate-200 bg-[#FAF9F6] pb-[max(1.5rem,env(safe-area-inset-bottom))]">
      <div className="mx-auto flex w-full max-w-7xl flex-col items-start justify-between gap-6 px-4 py-8 sm:flex-row sm:items-center sm:px-8">
        <div className="flex items-center gap-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-slate-900 text-emerald-400">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          </div>
          <span className="text-sm font-semibold text-slate-900">
            Clarifield
          </span>
          <span className="font-mono text-[11px] text-slate-500">
            · PE · VN · KE · IN · MX
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-600">
          {ROLE_LIST.map((role) => (
            <Link
              key={role.role}
              href={role.href}
              className="transition-colors hover:text-emerald-700"
            >
              {role.shortTitle}
            </Link>
          ))}
          <button
            type="button"
            onClick={onReplayIntro}
            className="inline-flex items-center gap-1 text-slate-700 transition-colors hover:text-emerald-700 cursor-pointer"
          >
            <Play
              className="h-3 w-3 fill-emerald-600 text-emerald-600"
              aria-hidden="true"
            />
            <span>Replay Intro</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
