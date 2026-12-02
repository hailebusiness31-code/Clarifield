import {
  Cpu,
  FileCheck2,
  Fingerprint,
  LocateFixed,
  Radar,
  Wallet,
} from "lucide-react";
import { SIX_EVIDENCE_PILLARS } from "@/lib/clarifield-seed";

const PILLAR_ICONS = [
  Fingerprint,
  LocateFixed,
  FileCheck2,
  Cpu,
  Radar,
  Wallet,
] as const;

export function SixPillarsSection() {
  return (
    <section
      id="pillars"
      className="border-t border-slate-200/80 bg-white py-16 sm:py-24"
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-8">
        <div className="max-w-3xl">
          <div className="font-mono text-xs font-medium text-emerald-700">
            ARCHITECTURE // EVIDENCE-BOUND PROTOCOL
          </div>
          <h2 className="mt-2 text-2xl font-semibold tracking-[-0.025em] text-slate-900 sm:text-4xl">
            6 Pillars of Evidence-Bound Research
          </h2>
          <p className="mt-3 text-base leading-relaxed text-slate-600">
            Every sample collected on Clarifield carries self-verifying
            cryptographic, spatial, acoustic, and ethical provenance—eliminating
            blind trust between sponsors, field collectors, and auditors.
          </p>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {SIX_EVIDENCE_PILLARS.map((pillar, index) => {
            const Icon = PILLAR_ICONS[index] ?? Fingerprint;
            return (
              <article
                key={pillar.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200/90 bg-[#FAF9F6]/65 p-6 transition-colors hover:border-slate-300 hover:bg-[#FAF9F6]"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-emerald-700">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 font-mono text-[11px] font-medium text-emerald-800">
                      {pillar.metricBadge}
                    </span>
                  </div>

                  <div className="mt-4 font-mono text-[11px] text-slate-500">
                    {pillar.indexLabel}
                  </div>
                  <h3 className="mt-1 text-base font-semibold tracking-tight text-slate-900">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {pillar.summary}
                  </p>
                </div>

                <div className="mt-5 rounded-lg border border-slate-200/80 bg-white px-3 py-2 font-mono text-[11px] text-slate-700">
                  {pillar.technicalProof}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
