---
name: nextjs-vercel-architecture
description: Next.js App Router, strict TypeScript, zero-hydration-error architecture, and Vercel production performance rules for Clarifield. Synthesized from vercel-labs/agent-skills (react-best-practices, composition-patterns).
---

# Next.js & Vercel Production Architecture

## 1. Core Stack & Strict Typing

- **Framework:** Next.js App Router (`app/` directory), React 19, Tailwind CSS, TypeScript with `"strict": true` in `tsconfig.json`.
- **Zero `any` Policy:** Never use `any`, `@ts-ignore`, or unchecked type assertions. Validate all API inputs and tool payloads with `zod` and derive static types via `z.infer<typeof Schema>`.
- **Clean Module Boundaries:**
  - `app/` — Routes, layouts, API route handlers (`app/api/agent/route.ts`).
  - `components/ui/` — Reusable, accessible UI primitives (shadcn/ui conventions with `cn()` from `lib/utils.ts`).
  - `components/cinema/` — Opening Cinema acts, Globe canvas, B-roll background, skip/replay controls.
  - `components/workspace/` — Role views (Research Org, Field Collector, Data Verifier), Role Switcher, Analytics.
  - `components/agent/` — Contextual right-hand AI Drawer and Generative UI Cards.
  - `lib/` — Domain schemas, mock/seed global telemetry data, cryptographic/risk utilities, AI tool definitions.

## 2. Zero-Hydration-Error Mandate (CRITICAL)

Browser-only APIs (`window`, `document`, `WebGL`, `Canvas`, `ResizeObserver`, `AudioContext`, `Intl`/locale-dependent dates, `Math.random()`) MUST NEVER execute during SSR or cause SSR/client markup divergence:

1. **Mandatory `next/dynamic(..., { ssr: false })`:** Every component using any of the following MUST be dynamically imported with `{ ssr: false }` and a dimension-locked loading skeleton to prevent CLS:
   - 3D WebGL Globe (`cobe`)
   - Interactive Maps / Geo Visualizations
   - HTML5 Video Canvas / Ambient B-roll Controllers
   - Browser Audio Waveform / Evidence Audio Players
   - Chart containers relying on client viewport measurements (`recharts` `ResponsiveContainer` when mounted early)
2. **Deterministic Formatting:** Format timestamps, GPS coordinates, and multi-currency amounts deterministically (fixed locale `'en-US'` and explicit `timeZone: 'UTC'` or pre-formatted strings) so SSR and client output match byte-for-byte.
3. **Client-Only Storage (`localStorage` / `sessionStorage`):** Only read persisted preferences (e.g., intro seen flag, active role) inside `useEffect` or after mount — never during initial render.

## 3. Vercel Performance & Composition Rules

Derived from `vercel-labs/agent-skills`:

- **Eliminate Waterfalls (`async-parallel`):** Run independent async operations with `Promise.all()`; start promises early and `await` late in Route Handlers.
- **Server/Client Boundary (`server-serialization`):** Keep `app/layout.tsx` and static shells as Server Components. Mark interactive leaves with `'use client'` and pass minimal, serializable props across the boundary.
- **Bundle Discipline (`bundle-dynamic-imports`, `bundle-barrel-imports`):** Import icons directly from `lucide-react` and avoid heavy barrel re-exports. Lazy-load the Opening Cinema WebGL globe, Recharts analytics panels, and the AI Drawer heavy views where appropriate.
- **Composition over Boolean Props (`architecture-avoid-boolean-props`):** Prefer compound components and explicit variants (e.g., `<RiskBadge level="high" />`, `<WorkspaceShell>` slots) rather than proliferating boolean flags.
- **Render Hygiene (`rerender-derived-state-no-effect`):** Derive computed state during render (not inside `useEffect`), use functional `setState`, and keep transient animation values (scroll offsets, WebGL rotation phi/theta, Lenis instance) in `useRef`, never `useState`.
- **Clean Resource Lifecycle:** Always destroy WebGL (`globe.destroy()`), `Lenis` (`lenis.destroy()`), `ResizeObserver`, timers, and `AbortController` instances in `useEffect` cleanup functions.

## 4. Vercel Deployment & Environment Safety

- Never hardcode secrets. Server-only keys (`GOOGLE_GENERATIVE_AI_API_KEY`, `PEXELS_API_KEY`) are read exclusively inside Route Handlers / Server modules via `process.env` — never prefixed with `NEXT_PUBLIC_`.
- Ensure `.env.local` is ignored in `.gitignore` and all required variable names are documented in `.env.example`.
- Before finishing any build turn, `npm run build` MUST pass with zero TypeScript errors, zero ESLint errors, and clean static/dynamic route compilation.
