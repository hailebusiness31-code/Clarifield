import { CheckCircle2, MinusCircle, XCircle } from "lucide-react";
import { COMPARISON_ROWS } from "@/lib/clarifield-seed";

export function ComparisonMatrixSection() {
  return (
    <section
      id="comparison"
      className="border-t border-slate-200/80 bg-[#FAF9F6] py-16 sm:py-24"
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-8">
        <div className="max-w-3xl">
          <div className="font-mono text-xs font-medium text-emerald-700">
            OPERATIONAL BENCHMARK
          </div>
          <h2 className="mt-2 text-2xl font-semibold tracking-[-0.025em] text-slate-900 sm:text-4xl">
            Why Empirical Teams Replace Fly-In Agencies & Mutable Forms
          </h2>
          <p className="mt-3 text-base leading-relaxed text-slate-600">
            Side-by-side architectural comparison across budget efficiency,
            cryptographic provenance, linguistic fidelity, fraud defense, and
            collector payout settlement.
          </p>
        </div>

        {/* Desktop Precision Table (md+) */}
        <div className="mt-10 hidden overflow-hidden rounded-xl border border-slate-200 bg-white md:block">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80">
                <th className="w-[22%] px-5 py-4 font-mono text-xs font-semibold text-slate-600">
                  DIMENSION
                </th>
                <th className="w-[25%] px-5 py-4 font-mono text-xs font-semibold text-slate-600">
                  TRADITIONAL FIELD AGENCY
                </th>
                <th className="w-[25%] px-5 py-4 font-mono text-xs font-semibold text-slate-600">
                  LEGACY SURVEY TOOLS
                </th>
                <th className="w-[28%] border-l border-emerald-200/80 bg-emerald-50/50 px-5 py-4 font-mono text-xs font-semibold text-emerald-900">
                  CLARIFIELD PROTOCOL
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/80 text-sm">
              {COMPARISON_ROWS.map((row) => (
                <tr key={row.dimension} className="align-top">
                  <td className="px-5 py-4 font-semibold text-slate-900">
                    {row.dimension}
                  </td>
                  <td className="px-5 py-4 text-slate-600">
                    <div className="flex items-start gap-2">
                      <XCircle
                        className="mt-0.5 h-4 w-4 shrink-0 text-rose-500"
                        aria-hidden="true"
                      />
                      <span>{row.traditionalAgency}</span>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-slate-600">
                    <div className="flex items-start gap-2">
                      <MinusCircle
                        className="mt-0.5 h-4 w-4 shrink-0 text-amber-600"
                        aria-hidden="true"
                      />
                      <span>{row.legacySurveyTools}</span>
                    </div>
                  </td>
                  <td className="border-l border-emerald-200/80 bg-emerald-50/35 px-5 py-4 font-medium text-slate-900">
                    <div className="flex items-start gap-2">
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
                        aria-hidden="true"
                      />
                      <span>{row.clarifield}</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Zero-Overflow Cards (< md, tested down to 390px) */}
        <div className="mt-8 space-y-4 md:hidden">
          {COMPARISON_ROWS.map((row) => (
            <div
              key={row.dimension}
              className="rounded-xl border border-slate-200 bg-white p-4"
            >
              <h3 className="text-sm font-semibold text-slate-900">
                {row.dimension}
              </h3>

              <div className="mt-3 space-y-2.5 text-xs">
                <div className="rounded-lg border border-slate-200/80 bg-slate-50 p-3">
                  <div className="flex items-center gap-1.5 font-mono text-[10px] font-semibold text-rose-700">
                    <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>TRADITIONAL FIELD AGENCY</span>
                  </div>
                  <p className="mt-1 leading-relaxed text-slate-600">
                    {row.traditionalAgency}
                  </p>
                </div>

                <div className="rounded-lg border border-slate-200/80 bg-slate-50 p-3">
                  <div className="flex items-center gap-1.5 font-mono text-[10px] font-semibold text-amber-700">
                    <MinusCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>LEGACY SURVEY TOOLS</span>
                  </div>
                  <p className="mt-1 leading-relaxed text-slate-600">
                    {row.legacySurveyTools}
                  </p>
                </div>

                <div className="rounded-lg border border-emerald-200 bg-emerald-50/60 p-3">
                  <div className="flex items-center gap-1.5 font-mono text-[10px] font-semibold text-emerald-800">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>CLARIFIELD</span>
                  </div>
                  <p className="mt-1 font-medium leading-relaxed text-slate-900">
                    {row.clarifield}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
