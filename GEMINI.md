# Clarifield — Agent Engineering Constitution (`GEMINI.md`)

**Project:** Clarifield — *"The Global Trust Layer for Ground-Truth Field Data"*
**Architecture:** Next.js App Router (TypeScript `strict: true`) · Tailwind CSS · Framer Motion · Cobe 3D Globe · Lenis · Recharts · Vercel AI SDK (`ai` + `@ai-sdk/google` + `zod`)

---

## 1. Mandatory Pre-Code Skill Reading Protocol

Before writing, editing, or refactoring ANY code in this repository, you **MUST** read and follow all **5 architecture & design skill files** inside `.agent/skills/`:

1. **`.agent/skills/ui-ux-design-system.md`** — Obsidian Dark (`#09090B`) Opening Cinema → Clean Ivory (`#FAF9F6`) / Slate / Emerald (`#10B981`) Workspace; `Plus Jakarta Sans` + `JetBrains Mono`; strict prohibition of generic AI purple/blue gradients; micro-interactions and WCAG contrast.
2. **`.agent/skills/nextjs-vercel-architecture.md`** — Next.js App Router conventions, TypeScript `strict: true` (zero `any`), mandatory `next/dynamic(..., { ssr: false })` for 3D (`cobe`), Map, Video Canvas, and Audio components to guarantee zero Hydration errors on Vercel.
3. **`.agent/skills/interactive-cinema-motion.md`** — Multi-act Opening Cinema (`AnimatePresence mode="wait"`), ambient B-roll (`muted`, `playsInline`, `preload="auto"`), realistic Cobe 3D Globe with progressive emerald/cyan globalization arcs, `Skip Intro` / `Replay Intro`, seamless `0.8s` `cubic-bezier(0.22, 1, 0.36, 1)` Theme Morphing via shared Framer Motion `layoutId`, and Workspace-only `lenis` smooth scroll.
4. **`.agent/skills/vercel-ai-agentic-workflow.md`** — `app/api/agent/route.ts` multi-step agentic workflow with 3 tools (`verifyEvidenceChain`, `runRiskAudit`, `calculateEscrowPayout`), Contextual Right-Hand Streaming Drawer, Smart Fallback Simulation (when `GOOGLE_GENERATIVE_AI_API_KEY` is absent), and Interactive Generative UI Cards with visible step-by-step agent reasoning.
5. **`.agent/skills/clarifield-global-domain.md`** — 3-role ecosystem with instant navbar Role Switcher (Research Organization, Field Collector, Data Verifier), 6-part Evidence Chain-of-Custody (`Answer + Audio + Photo + GPS + FPIC + SHA-256`), Risk-Adaptive Validation (`AI Pre-Audit -> Low/Medium/High Risk -> Anti-Collusion -> Honeypot Trap`), and Multi-Currency Escrow.

---

## 2. Non-Negotiable Build & Quality Gates

- **100% Green Build Gate:** On every implementation turn, you **MUST** execute `npm run build` (and `npm run lint` when modifying lint-sensitive files) and verify **0 TypeScript errors, 0 ESLint errors, and 0 Next.js build/prerender errors** before reporting the turn as complete.
- **Zero Hydration Mismatch Guarantee:** Never access `window`, `document`, WebGL, `AudioContext`, `Math.random()`, or locale-ambiguous date formatting during SSR. Wrap all browser-only visuals (`cobe`, maps, video canvas, audio players) with `next/dynamic(..., { ssr: false })`.
- **Environment & Secret Hygiene:**
  - `.env.local` **MUST** remain listed in `.gitignore` and must NEVER be committed to Git.
  - Never expose `GOOGLE_GENERATIVE_AI_API_KEY` or `PEXELS_API_KEY` with a `NEXT_PUBLIC_` prefix.
  - Always keep `.env.example` updated when adding new environment variables.
- **No Shortcuts:** Never silence compiler or linter rules with `@ts-ignore`, `eslint-disable`, or `any` unless strictly unavoidable and documented.
