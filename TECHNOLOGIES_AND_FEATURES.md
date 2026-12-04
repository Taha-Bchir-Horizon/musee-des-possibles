# Musée des Possibles (`2006 — 2046`) — Technologies & Features Summary

Interactive 3D virtual museum built for **La Nuit de l'Info 2026 (20e édition)** combining historical technology milestones (`2006–2025`) with desirable future projections (`2026–2046`).

---

## 1. Core Technology Stack & Tooling

| Layer | Technology / Library | Details |
| :--- | :--- | :--- |
| **Framework & Runtime** | **Next.js `16.0.10`** (App Router + Turbopack), **React `19.2.1`** | Static prerendering for `/`, `/docs`, `/privacy`, `/terms`, `/icon.svg`, and `/opengraph-image`. |
| **Language & Types** | **TypeScript `5.7.3`** (`tsc --noEmit`) | Shared `@repo/types` workspace package across apps. |
| **3D Graphics Engine** | **Custom WebGL2 & GLSL ES 3.00** | Zero external 3D runtime dependencies (`three.js`-free engine in [webgl-museum.ts](apps/web/features/museum3d/webgl-museum.ts)). |
| **Styling & Fonts** | **CSS Modules**, **Tailwind CSS `v4`** (`@tailwindcss/postcss`), `next/font/google` | `Geist`, `Noto_Serif`, `Fira_Code`, and **Cairo** (`--font-arabic`) for crisp Arabic script. |
| **Icons** | **Lucide React** (`lucide-react ^0.454.0`) | Crisp accessible vector icons for HUD dock, epoch rooms, audio, and settings. |
| **Audio & Speech** | **HTML5 Audio**, **Web Audio API**, **Web Speech API (`speechSynthesis`)** | Crossfaded CC0 room tracks, synthesized Web Audio cues, and natural-ranked TTS with live captions. |
| **Monorepo & Quality** | **Turborepo `2.5.5`**, **pnpm `9.0.0`**, **Husky `9.1.7`**, **Commitlint `20.x`**, **Prettier `3.6.2`** | Monorepo structure (`apps/web`, `apps/api`, `packages/types`, `packages/database`, `packages/eslint-config`, `packages/typescript-config`). |

---

## 2. Custom WebGL2 3D Engine & Parametric Sculpting

Implemented in [webgl-museum.ts](apps/web/features/museum3d/webgl-museum.ts) (`createWebGLMuseum`):

- **Custom GLSL ES 3.00 Shaders:**
  - `archProg`: Procedural multi-material surface shading (FBM noise wood grain, veined stone, rammed-earth strata, aerospace seams, parquet herringbone, mossy pavers, quantum corridor grids, and Blinn-Phong metallic/marble specular highlights).
  - `reflFbo`: Half-resolution planar floor reflection pass with mipmapped fresnel blending.
  - `doorProg`: Shader-driven frosted & illuminated sliding double doors between epochs.
  - `haloProg`, `textProg`, and `workProg`: Radial light pools, front pedestal plaques, wall inscriptions, and framed canvas plaques.
- **Parametric 3D Sculpting Primitives:**
  - `pushParametric`, `pushLathe` (fluted revolved columns, basins, torsos), `pushEllipsoid`, `pushCapsuleLimb` (tapered articulated 3D limbs, branches, and dishes), `pushTorusRing`, and `pushHexMirror`.
- **Ray-Casting & Camera Spline Engine:**
  - Catmull-Rom / cosine-blended gallery route (`sampleRoute`) with adaptive camera look blending, focus transitions (`focus()` / `release()`), 3D bounding-box exhibit picking (`pick()`), interactive doorway picking (`pickDoor()`), and local floor click-to-walk (`walkTo()`).
- **Performance Guardrails:**
  - Adaptive frame-time resolution scaling (`resScale`), coarse-pointer DPR capping (`<= 1.35` on mobile), and `IntersectionObserver` / `ResizeObserver` lifecycle management.

---

## 3. Four 10-Year Epoch Rooms (`2006 — 2046`)

The museum spans **4 distinct, isolated rooms** separated by animated sliding portal doors (`doorZs = [-18, -46, -74]`):

1. **Salle I · `2006 — 2016` · Révolution Mobile & Tactile**
   - **Design:** Vintage studio aesthetic with oak rafters, dado wainscoting, herringbone oak parquet, CRT workstation + desktop tower, brass reading lamp, and a **fluted neoclassical marble column with brass armillary astrolabe**.
   - **Exhibits (`01–03`):**
     - Touchscreen Shift (`2006–2008` — keypad phones vs. 2007 iPhone / Android)
     - Mainstream Tipping Point (`2010–2013` — ~50% global smartphone adoption milestone)
     - Global Mobile Ubiquity (`2014–2016` — low-cost Android convergence & mobile-first web)
2. **Salle II · `2016 — 2026` · Cloud, Science & IA**
   - **Design:** Cool cyber-architectural concrete, suspended studio LED fixtures, twin illuminated server racks, and a **sculpted hyperbolic neural monolith with 6 orbiting synaptic nodes**.
   - **Exhibits (`04–06`):**
     - Cloud & Transformer Architecture (`2017`)
     - mRNA Vaccines, AlphaFold & James Webb Space Telescope (7-cell hexagonal gold mirrors + converging spider booms + double-helix model)
     - Generative AI & Inclusive Web (`2023–2026`)
3. **Salle III · `2026 — 2036` · Transition Énergie & Villes**
   - **Design:** Biophilic daylight gallery with rammed-earth mineral walls, mossy stone courtyard pavers, timber louvers, stone monoliths, and a **curved lotus basin feeding twin helical bio-columns and canopy branches**.
   - **Exhibits (`07–09`):**
     - Massive Solar & Sodium-Ion Microgrids
     - Sponge Cities & Climate Digital Twins (cylindrical bio-towers, arched canal bridge, wind turbine)
     - Green Steel & Pilot Magnetic-Confinement Fusion Tokamak
4. **Salle IV · `2036 — 2046` · Régénération & Horizon 2046**
   - **Design:** Aerospace corridor geometry, glowing floor waveguides, overhead levitating quantum gyroscope, and **4 sculpted articulated android sentinel statues**.
   - **Exhibits (`10–12`):**
     - Autonomous Solar Agro-Robot & Bioacoustics
     - Targeted CRISPR Medicine & Zero-Barrier Interfaces (3D DNA double helix)
     - Lunar South-Pole Observatories & Closed-Loop Sobriety `2046` (ribbed geodesic domes, pressurized airlock, parabolic deep-space dish antenna)

---

## 4. Visual Media, Branding & Exhibits

- **Generated Real Exhibit Imagery:** All 12 exhibits load high-resolution `.jpg` artwork in [apps/web/public/exhibits/](apps/web/public/exhibits/) wired through [default-data.ts](apps/web/features/museum3d/default-data.ts).
- **Platform & In-Room Branding:**
  - Custom **Musée des Possibles** emblem (`apps/web/public/logo.png`) in the 3D HUD header ([Museum3D.tsx](apps/web/features/museum3d/Museum3D.tsx)), marketing navbar ([navbar.tsx](apps/web/components/common/navbar.tsx)), and browser icon ([icon.svg](apps/web/app/icon.svg)).
  - **Framed 3D Wall Logo Plaques:** Mounted directly onto the walls of all 4 epoch rooms in WebGL (`wallLogoTex` & `roomWallLogos`).

---

## 5. Audio, Natural TTS & Soundscape

- **Per-Epoch CC0 Soundtrack** ([useAmbientAudio.ts](apps/web/features/museum3d/useAmbientAudio.ts)):
  - `epoch-2006.mp3` — Soft Jazz Piano (*szegvari*, CC0 1.0)
  - `epoch-2016.mp3` — Soft Blues Guitar (*Ncone*, CC0 1.0)
  - `epoch-2026.mp3` — Curious Ambience (*Reg1n0ld*, CC0 1.0)
  - `epoch-2036.mp3` — Space Ambient Fragment (*Clacksberg*, CC0 1.0)
  - Smooth volume crossfades automatically when crossing between rooms, paired with **Web Audio API** door chimes and subtle selection cues.
- **Natural Voice Audio Guide & Live Captions** ([useSpeechGuide.ts](apps/web/features/museum3d/useSpeechGuide.ts)):
  - Prioritizes natural/neural/online system voices (Edge Neural, Google, Apple Enhanced/Premium, Azure) over robotic fallbacks.
  - Splits long exhibit descriptions into clause/sentence chunks with subtle breathing pauses and synchronized **live closed captions** (`captionBar`).

---

## 6. Accessibility, Multilingual (FR / EN / AR) & Mobile UX

Implemented in [Museum3D.tsx](apps/web/features/museum3d/Museum3D.tsx), [AccessibilityPanel.tsx](apps/web/features/museum3d/AccessibilityPanel.tsx), [translations.ts](apps/web/features/museum3d/translations.ts), and [Museum3D.module.css](apps/web/features/museum3d/Museum3D.module.css):

- **3 Full Languages + RTL:** Live switching between **Français (`fr`)**, **English (`en`)**, and **العربية (`ar`)** with automatic `dir="rtl"`, unbroken ligatures (`letter-spacing: 0`), and **Cairo** typography.
- **Accessibility Modes & Persistence (`localStorage`):**
  - High contrast WCAG AAA theme (`highContrast`), dyslexia-friendly spacing (`dyslexiaSpacing`), simplified plain-language mode + technical glossary (`simpleLanguage`), 3 font sizes (`1x`, `1.2x`, `1.4x`), reduced motion (`reducedMotion`), automatic exhibit narration (`autoRead`), and **2D Accessible Fallback View** (`liteMode` — grouped by epoch with keyboard & screen-reader friendly cards).
- **Navigation, Shortcuts & HUD Controls:**
  - **Interactive SVG Floor Plan** minimap showing walls, doors, pedestals, and live player heading.
  - **Room Navigation Bar & Portal Button** to jump between epochs or open doors directly.
  - **Hide / Show HUD Bars** button (`H` shortcut or eye icon) for distraction-free 3D viewing.
  - **Keyboard Shortcuts Modal** (`?` shortcut), `Alt+A` accessibility panel, `1–4` room jump, `WASD` / arrows / `Home` / `End` / `M` mute.
  - **Optional Guided Auto-Tour** (`autoTour`) immediately interruptible on manual touch, scroll, click, or stop button.
  - **Visitor Contributions Wall:** Local persistence (`museum3d-contributions-v1`) in the Contact / Contribute drawer.
- **Mobile-First & Touch Ergonomics:**
  - `viewport-fit: cover` safe-area layout ([layout.tsx](apps/web/app/layout.tsx)), single-row compact mobile top bar, horizontally scrollable single-row bottom `.epochBar` and `.motorDock`, portrait-adjusted WebGL FOV, canvas-isolated touch drag (`look` yaw/pitch & `walk` swipe), and accidental-tap protection.
