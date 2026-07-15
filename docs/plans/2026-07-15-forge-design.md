# Forge — 3D Product Configurator: Design

Date: 2026-07-15
Status: Approved (design phase)

## Summary

An interactive 3D product configurator: a photorealistic mechanical keyboard the
user can orbit, recolor, and reconfigure in real time in the browser, with a
live-updating price and a "screenshot your build" PNG export. The keyboard is
built **procedurally from primitives** (not a downloaded glTF) so that layout,
color, and material swaps are fully controllable, licensing/download risk is
zero, and every configuration feature works reliably. Premium look comes from
lighting, an HDRI environment map, contact shadows, and a real PBR material
system.

Location: its own repo at `C:\Users\matth\Desktop\forge` (separate from other
projects). Dev server pinned to **port 5174**.

## Decisions

- **Model source:** procedural primitives, keyboard product. (Brief allowed a
  glTF with procedural fallback; we go procedural-first deliberately — see
  trade-offs below.)
- **Folder:** new sibling folder `forge`, not the current working directory.

### Why procedural over downloaded glTF

| Concern | Procedural (chosen) | Downloaded glTF |
|---|---|---|
| Layout swap (60/TKL/full) | Trivial — generate key arrays from data | Hard — separate models / hidden meshes |
| Recolor / material swap | Direct per-part material control | Depends on authoring |
| Licensing / download risk | None | High, gated in this env |
| Premium look | Lighting + HDRI + bevels | Higher ceiling but fragile |
| 60fps / weight | Instanced keycaps stay light | Draco helps, geometry unknown |

## Tech stack

React 18 + TypeScript (strict, no `any`) + Vite · React Three Fiber +
`@react-three/drei` · Zustand · Tailwind CSS · Framer Motion · drei
`Environment` (HDRI) · Vitest (pricing/config logic) · Playwright (canvas-mount
+ state smoke test). ESLint + Prettier clean.

## File structure

```
forge/
  index.html
  vite.config.ts            # server.port = 5174
  tailwind.config.ts  postcss.config.js
  tsconfig.json (strict)  .eslintrc  .prettierrc
  CLAUDE.md   README.md
  src/
    main.tsx  App.tsx  index.css
    config/
      keyboard.ts           # layout data: 60% / TKL / full key maps (row/col/width/unit)
      options.ts            # presets, colorways, switch types, material defs, base prices
    store/
      useConfigurator.ts    # Zustand: case color/material, keycap colorway, switch, layout, activeCategory, theme, price
    three/
      Scene.tsx             # Canvas, Environment (HDRI), lights, contact shadows, ground
      Keyboard.tsx          # assembles Case + Keycaps from layout data
      Case.tsx              # beveled case mesh + PBR material
      Keycaps.tsx           # InstancedMesh of keycaps, per-instance color
      SwitchAccent.tsx      # accent detail that changes with switch type
      CameraRig.tsx         # animated framing per active category; OrbitControls + limits + auto-rotate
      Loader.tsx            # <Suspense> progress UI (drei useProgress)
      captureScreenshot.ts  # canvas -> PNG download
    ui/
      ConfigPanel.tsx       # desktop side panel / mobile bottom sheet (Framer Motion)
      ColorControl / MaterialControl / OptionGroup / PresetRow / PriceTag / ThemeToggle
      WebGLFallback.tsx
    lib/pricing.ts          # pure fn: options -> price (unit-tested)
    hooks/                  # useReducedMotion, useMediaQuery
  tests/
    pricing.test.ts (Vitest)
    smoke.spec.ts   (Playwright)
```

## Procedural keyboard + materials

- **Geometry.** Case = beveled `RoundedBox`. Keycaps = a single `InstancedMesh`
  of one tapered, top-filleted cap geometry, positioned from `config/keyboard.ts`
  layout data. A layout switch (60% / TKL / full) regenerates instance
  positions/count — no separate models, no reload.
- **Colorways.** Per-instance color via `setColorAt` (base color + accent keys).
- **Materials.** `matte` (high roughness), `glossy` (low roughness + clearcoat),
  `metallic` (metalness 1) — independent from case color, both driving
  `meshPhysicalMaterial`. HDRI `Environment` makes roughness/metalness changes
  visibly alter reflections.
- **Switch type** changes the `SwitchAccent` detail (accent/emissive color).

## State, camera, pricing

- **State (Zustand).** Single store: `caseColor, caseMaterial, keycapColorway,
  switchType, layout, activeCategory, theme, price`. Slice subscriptions keep
  re-renders local. Presets set all fields at once and animate into place.
- **Camera.** `OrbitControls` with polar limits (no under-floor flip),
  pinch-zoom, auto-rotate that pauses on interaction and is disabled under
  `prefers-reduced-motion`. Clicking a category lerps the camera to frame that
  region.
- **Pricing.** `lib/pricing.ts` = pure `(options) => number`, base + per-option
  deltas, unit-tested. `PriceTag` animates the number via Framer Motion.

## Milestones (commit after each)

0. Scaffold (Vite+R3F+Tailwind, port 5174, CLAUDE.md) + spinning placeholder mesh.
1. Real (procedural) model + HDRI + lighting + shadows + orbit controls + loading UI.
2. Config panel + real-time color/material swaps.
3. Part/layout swaps + PBR material options.
4. Live price, animated camera framing, presets.
5. Screenshot export + mobile bottom-sheet UI.
6. Polish pass (all DoD items) + case-study README.

## Verification loop (every milestone, before commit)

`build + lint` (fix all warnings) → dev server on 5174 → screenshot 2+ angles and
after changing options, actually look → commit with a clear message.

## Definition of Done

60fps / instanced geometry · touch orbit+pinch + bottom-sheet panel · polished
loading state + WebGL fallback · light/dark UI theme · keyboard-operable +
labeled controls · respects `prefers-reduced-motion` · TS strict, no `any`,
ESLint/Prettier clean, zero console errors · case-study README with GIF, scene
graph / material system / camera notes, and run instructions.

## Non-goals

No cart/checkout, no backend, no accounts, no AR. One product, done beautifully.
