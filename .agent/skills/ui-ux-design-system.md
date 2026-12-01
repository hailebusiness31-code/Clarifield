---
name: ui-ux-design-system
description: Enterprise Research Design System for Clarifield — dual-surface Obsidian Dark to Clean Ivory morphing, typography, semantic tokens, micro-interactions, and accessibility. Synthesized from anthropics/skills (frontend-design), nextlevelbuilder/ui-ux-pro-max-skill, and vercel-labs/agent-skills (web-design-guidelines).
---

# Clarifield Enterprise Research Design System

## 1. Visual Identity & Dual-Surface Palette

Clarifield operates across two deliberate atmospheric surfaces — never mixing them haphazardly:

| Surface | Context | Primary Background | Elevated Surface | Primary Text | Muted Text | Border / Hairline |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Obsidian Cinema** | Opening Cinema (Act 1–3) | `#09090B` | `#121216` | `#FAFAFA` | `#A1A1AA` | `rgba(255, 255, 255, 0.10)` |
| **Clean Ivory Workspace** | Main Enterprise App | `#FAF9F6` | `#FFFFFF` | `#0F172A` (Slate 900) | `#475569` (Slate 600) | `#E2E8F0` (Slate 200) |

### Semantic & Brand Accents
- **Verified Trust (Primary Brand):** Emerald `#10B981` (hover `#059669`, subtle tint `rgba(16, 185, 129, 0.10)`, text on light `#047857`).
- **Structural Neutral:** Slate `#0F172A` / `#334155` / `#64748B` / `#E2E8F0`.
- **Risk & Audit Signals (Functional Only):**
  - Low Risk / Verified: Emerald `#10B981`
  - Medium Risk / Review Needed: Amber `#D97706` (tint `#FEF3C7`)
  - High Risk / Honeypot / Collusion Flag: Rose `#E11D48` (tint `#FFE4E6`)
  - Global Telemetry / Connectivity Arcs (Globe): Cyan-Emerald `#0EA5E9` → `#10B981` (strictly reserved for geographic telemetry arcs on the dark globe, never decorative UI washes).

### Hard Aesthetic Prohibitions (Zero Tolerance)
- **FORBIDDEN:** Generic AI purple/indigo/blue-violet gradients (`from-purple-*`, `to-indigo-*`, neon violet glows, rainbow borders).
- **FORBIDDEN:** Identical heavy drop-shadow SaaS cards (`shadow-xl` everywhere), glassmorphism soup over busy backgrounds, or emojis used as UI icons (always use `lucide-react` vector icons with consistent `1.5px`–`1.75px` stroke).
- **FORBIDDEN:** Generic generated-page tells — no tracked-out ALL-CAPS eyebrows above every heading, no single-word italic/colored gimmick accents in headlines, no decorative numbering (`01 / 02 / 03`) unless the content is genuinely sequential.

## 2. Typography Architecture

Load via `next/font/google` in `app/layout.tsx` and bind to CSS variables `--font-sans` and `--font-mono`:

- **UI & Display (`Plus Jakarta Sans`):**
  - Weights: `400`, `500`, `600`, `700`.
  - Display Headlines: `-0.025em` to `-0.03em` tracking, tight leading (`1.08`–`1.15`).
  - Body Copy: `15px`–`16px` base, `1.55`–`1.6` line-height, line measure capped at `<= 75ch`.
  - Copywriting style: Active voice, plain verbs, sentence case ("Release escrow", "Inspect evidence", never vague "Submit").
- **Data, Telemetry & Cryptography (`JetBrains Mono`):**
  - Weights: `400`, `500`, `600`.
  - Strictly used for: SHA-256 hashes, GPS coordinates (`lat, lng`), currency/escrow balances (`tabular-nums`), timestamps, risk scores, IP/device fingerprints, and AI agent reasoning steps.

## 3. Elevation, Borders & Spatial Rhythm

- **8px Spacing Grid:** All paddings, gaps, and section rhythms use multiples of `4px` / `8px` (`p-4`, `p-6`, `gap-4`, `gap-6`, `space-y-8`).
- **Hairline Hierarchy:** Prefer crisp `1px` structural borders (`border-slate-200/80` on Ivory, `border-white/10` on Obsidian) with subtle hover border brightening over heavy shadows.
- **Radius Discipline:** Distinct radii by hierarchy — outer panels/cards `rounded-xl` (`12px`), controls/buttons/inputs `rounded-lg` (`8px`), compact status pills/badges `rounded-full` or `rounded-md` (`6px`).

## 4. Micro-Interactions & Responsive Ergonomics

- **Tactile Feedback (80–150ms):** Buttons and interactive rows respond immediately via subtle press physics (`whileTap={{ scale: 0.98 }}`), border/surface transitions, and crisp focus rings (`focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/70 focus-visible:ring-offset-2`). Never shift layout bounds on hover/press.
- **Contrast & Accessibility:**
  - Body text contrast `>= 4.5:1` on both Obsidian (`#09090B`) and Ivory (`#FAF9F6`).
  - Interactive touch targets `>= 44x44px` on touch/mobile viewports.
  - Meaningful standalone icons require `aria-label`; decorative icons alongside text use `aria-hidden="true"`.
  - Never rely on color alone for risk/status — always pair color with an explicit icon and clear text label.
- **Responsive Integrity:** Mobile-first breakpoints (`375px` → `768px` → `1280px` → `1536px`), zero horizontal overflow (`overflow-x-clip`), drawer/panel layouts adapt gracefully on small viewports, and `prefers-reduced-motion` is respected globally.
