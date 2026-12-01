---
name: interactive-cinema-motion
description: Multi-act Opening Cinema, interactive 3D Cobe Globe with globalization light arcs, seamless Obsidian-to-Ivory Theme Morphing with Framer Motion shared layoutId, and Lenis smooth scroll orchestration for Clarifield.
---

# Interactive Cinema & Motion Engineering

## 1. Multi-Act Opening Cinema (`Obsidian #09090B`)

Before entering the Workspace, first-time visitors (or users clicking **`Replay Intro`**) experience an interactive, user-paced multi-act Opening Cinema rendered on `#09090B`:

- **State Machine & Transitions:** Orchestrate acts via `framer-motion` `<AnimatePresence mode="wait">`. Users advance acts intentionally via click, wheel/scroll intent (debounced threshold), or keyboard (`Space` / `ArrowRight` / `ArrowDown`).
- **Act Sequence (Suggested 3-Act Narrative):**
  1. **Act I — Signal Blindness:** Field research globally suffers from unverifiable paper trails, opaque intermediaries, and delayed payouts. Subtle dark B-roll ambient video plays behind editorial typography.
  2. **Act II — The Global Ground-Truth Grid:** A realistic 3D WebGL Globe (`cobe`, natural daylight/earth tones — not neon purple) rotates smoothly as verified field nodes light up across continents (Nairobi, Ho Chi Minh City, Bogotá, Jakarta, Dhaka, Accra, Lima) and progressively connect via glowing emerald/cyan globalization light arcs representing real-time verified data corridors.
  3. **Act III — Cryptographic Trust & Instant Escrow:** Live evidence packet preview (`SHA-256`, `GPS`, `FPIC`, `Escrow Lock`) locks into place, priming the user to enter the Workspace.
- **Ambient B-Roll Video Contract:**
  - Lightweight MP4/WebM (or graceful CSS/Canvas fallback if offline or no `PEXELS_API_KEY`).
  - Mandatory attributes: `autoPlay`, `muted`, `loop`, `playsInline`, `preload="auto"`.
  - Low-opacity dark scrim (`opacity-20` to `opacity-30` with radial vignette to `#09090B`) so typography maintains `>= 7:1` legibility.
- **Persistent Cinema Controls:**
  - **Top-Right:** High-contrast **`Skip Intro`** button (immediately triggers the smooth morph transition into the Workspace).
  - **Bottom Edge:** Minimalist segmented progress bar showing current Act (`1 / 3`, `2 / 3`, `3 / 3`) with clickable chapter dots and subtle scroll/click cue.
  - **Inside Workspace Header:** Accessible **`Replay Intro`** button that smoothly returns the user to Act I of the Opening Cinema.

## 2. 3D Globe (`cobe`) Standards

- Always loaded via `next/dynamic(..., { ssr: false })`.
- **Natural Earth Palette:** Render the globe with realistic, restrained earth/ocean contrast (clean slate-blue oceans, crisp illuminated land dots, warm/natural lighting) — strictly avoiding neon purple/magenta tints.
- **Progressive Globalization Arcs & Markers:**
  - Combine `cobe` markers (verified hubs with pulsing emerald rings) with a synchronized lightweight SVG/Canvas overlay or shader-aligned animated emerald-cyan light arcs that progressively connect research hubs to global field hubs as the user interacts or as Act II unfolds.
- **Performance:** Cap `devicePixelRatio` to `Math.min(window.devicePixelRatio, 2)`, use `ResizeObserver` for responsive sizing, support pointer drag rotation, and call `globe.destroy()` on unmount.

## 3. Theme Morphing & Shared `layoutId` Continuity (CRITICAL)

**HARD PROHIBITION:** Never use an abrupt hard cut (`display: none` or route jump) between the Opening Cinema and the Workspace.

- **Shared `LayoutGroup`:** Wrap both the Opening Cinema and Workspace shell inside Framer Motion's `<LayoutGroup>`.
- **Shared `layoutId` Anchors:** Carry at least these elements seamlessly from Cinema → Workspace:
  - `layoutId="clarifield-brand-mark"` — Clarifield logo mark & wordmark shrinks smoothly from Cinema centerpiece/header into the Workspace top-left navbar.
  - `layoutId="global-trust-telemetry-card"` — The live verified telemetry/evidence pill or global stats card morphs directly into the Workspace summary strip.
- **Synchronized Surface Morph:**
  - Transition the root canvas background smoothly from `#09090B` (Obsidian) to `#FAF9F6` (Clean Ivory) over **`0.8s`** using the exact easing curve **`cubic-bezier(0.22, 1, 0.36, 1)`** (`[0.22, 1, 0.36, 1]`).
  - Stagger Workspace content reveal (`delay: 0.18s`, `duration: 0.55s`, `y: 12 -> 0`) once the morph begins so elements settle naturally without visual collision.

## 4. Smooth Scroll (`lenis`) Orchestration

- Enable `lenis` **only** when the user is in the **Workspace** (`mode === 'workspace'`).
- **Strictly disable / destroy `lenis`** while the Opening Cinema is active (`mode === 'cinema'`) so wheel/touch events are exclusively handled by the Act stepper without fighting scroll physics.
- Drive Lenis via `requestAnimationFrame` inside a dedicated client hook (`useWorkspaceLenis(enabled)`), and properly cancel `rafId` and call `lenis.destroy()` when switching back to Cinema (`Replay Intro`) or on unmount.
- Respect `window.matchMedia('(prefers-reduced-motion: reduce)')` — bypass Lenis smooth interpolation and simplify Cinema transitions to fast cross-fades when reduced motion is enabled.
