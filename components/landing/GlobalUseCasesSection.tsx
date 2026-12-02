import Link from "next/link";
import {
  ArrowUpRight,
  BarChart3,
  Check,
  Database,
  GraduationCap,
  Sprout,
} from "lucide-react";
import { FIELD_REGIONS, GLOBAL_USE_CASES } from "@/lib/clarifield-seed";
import type { UseCaseCategory } from "@/lib/clarifield-types";

const USE_CASE_ICONS: Record<UseCaseCategory, typeof GraduationCap> = {
  "Academic/NGO M&E": GraduationCap,
  "Low-Resource AI Datasets": Database,
  "Climate/ESG MRV": Sprout,
  "Emerging-Market Intelligence": BarChart3,
};

export function GlobalUseCasesSection() {
  return (
    <section
      id="use-cases"
      className="border-t border-slate-200/80 bg-white py-16 sm:py-24"
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-8">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <div className="font-mono text-xs font-medium text-emerald-700">
              GLOBAL DEPLOYMENT DOMAINS
            </div>
            <h2 className="mt-2 text-2xl font-semibold tracking-[-0.025em] text-slate-900 sm:text-4xl">
              Four High-Trust Global Use Cases
            </h2>
            <p className="mt-3 text-base leading-relaxed text-slate-600">
              From IRB-reviewed maternal health evaluations to low-resource
              speech AI and Article 6 mangrove carbon MRV, Clarifield adapts
              evidence requirements to the exact scientific stake of each study.
            </p>
          </div>

          <Link
            href="/workspace/organization"
            className="inline-flex min-h-[42px] items-center gap-2 self-start rounded-lg border border-slate-200 bg-[#FAF9F6] px-4 py-2 text-xs font-semibold text-slate-900 transition-colors hover:border-emerald-500/60 hover:bg-emerald-50/40 lg:self-auto"
          >
            <span>Explore Live Seed Campaigns</span>
            <ArrowUpRight className="h-4 w-4 text-emerald-600" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {GLOBAL_USE_CASES.map((useCase) => {
            const Icon = USE_CASE_ICONS[useCase.category];
            const region = FIELD_REGIONS.find(
              (r) => r.id === useCase.featuredRegionId
            );

            return (
              <article
                key={useCase.category}
                className="flex flex-col justify-between rounded-xl border border-slate-200/90 bg-[#FAF9F6]/70 p-6 sm:p-7"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="inline-flex items-center gap-2.5">
                      <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-900">
                        <Icon className="h-5 w-5 text-emerald-700" aria-hidden="true" />
                      </span>
                      <span className="font-mono text-xs font-semibold text-slate-800">
                        {useCase.category}
                      </span>
                    </div>

                    <span className="rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1 font-mono text-[11px] font-medium text-emerald-800">
                      {useCase.impactStat}
                    </span>
                  </div>

                  <h3 className="mt-5 text-xl font-semibold tracking-tight text-slate-900">
                    {useCase.headline}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {useCase.description}
                  </p>

                  <ul className="mt-5 space-y-2">
                    {useCase.deliverables.map((deliverable) => (
                      <li
                        key={deliverable}
                        className="flex items-start gap-2 text-xs leading-relaxed text-slate-700 sm:text-sm"
                      >
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
                          aria-hidden="true"
                        />
                        <span>{deliverable}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/80 pt-4 font-mono text-[11px] text-slate-600">
                  <span>
                    SEED CORRIDOR: {region?.name.toUpperCase()} ({region?.countryCode})
                  </span>
                  <span className="text-slate-800">
                    {useCase.featuredProjectCode}
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
