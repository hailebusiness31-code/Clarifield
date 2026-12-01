import { ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#FAF9F6] px-6 py-16 text-slate-900">
      <div className="w-full max-w-xl rounded-xl border border-slate-200 bg-white p-8">
        <div className="mb-4 flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 text-emerald-400">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </div>
          <span className="text-lg font-semibold tracking-tight text-slate-900">
            Clarifield
          </span>
          <Badge variant="emerald" className="ml-auto font-mono text-[11px]">
            TURN 0 · FOUNDATION READY
          </Badge>
        </div>

        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          The Global Trust Layer for Ground-Truth Field Data
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
          Next.js App Router, strict TypeScript, Enterprise Research typography
          tokens, core libraries, UI primitives, and 5 agent architecture skills
          have been initialized. Ready for feature implementation.
        </p>

        <div className="mt-6 flex flex-wrap gap-2 border-t border-slate-100 pt-4 font-mono text-[11px] text-slate-500">
          <span>.agent/skills (5)</span>
          <span>·</span>
          <span>GEMINI.md</span>
          <span>·</span>
          <span>ai + @ai-sdk/google</span>
          <span>·</span>
          <span>cobe + framer-motion + lenis</span>
        </div>
      </div>
    </main>
  );
}
