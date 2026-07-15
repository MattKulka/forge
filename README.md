# Forge — 3D Product Configurator

**Forge** is an interactive, photorealistic 3D configurator for a custom mechanical keyboard.
Orbit a studio-lit board, recolour the case, swap its finish between matte / glossy / metallic,
pick a keycap colourway, change switches and layout (60% / TKL / full-size), watch the price
update live, and export a PNG of your build — all rendered in real time in the browser with
[React Three Fiber](https://r3f.docs.pmnd.rs/).

![Forge — configuring a keyboard build](docs/media/forge-demo.gif)

> A configuration session: applying preset builds and a colourway swap. Colours and materials
> ease into place, the camera re-frames per category, and the price tweens — all captured
> headlessly (see [`scripts/record.mjs`](scripts/record.mjs)).

## Highlights

- **Real-time studio render** — instanced keycaps + a beveled physical-material case under a
  Lightformer softbox environment, with contact shadows and a reflective floor.
- **A material system that reads** — matte, glossy and metallic finishes with distinct PBR
  response (clearcoat, metalness, HDRI-style reflections); per-instance keycap colours.
- **Camera choreography** — the camera smoothly re-frames the relevant part of the board as you
  move between sections (case → keycaps → switch), with damping and idle auto-rotation.
- **Considered UX** — animated pricing, curated preset builds with eased colour transitions,
  a responsive desktop panel / mobile bottom sheet, light & dark themes, and a graceful
  WebGL fallback.
- **Accessible & motion-aware** — full keyboard operation (radiogroups with arrow-key
  navigation), labelled controls, and complete `prefers-reduced-motion` support (auto-rotate,
  camera easing, colour easing and the price tween all disable).

|  |  |
| --- | --- |
| ![Midnight preset — metallic case, ember keycaps](docs/media/preset-midnight.png) | ![Light theme — Cream preset](docs/media/theme-light.png) |
| **Midnight** preset: metallic case + ember keycaps, camera framed on the keycaps. | **Light theme** with the **Cream** preset (ivory matte 60% board). |

<p align="center">
  <img src="docs/media/mobile.png" alt="Mobile bottom sheet" width="280" />
  <br />
  <em>On mobile, the panel becomes a draggable bottom sheet; the board stays orbit- and pinch-able above it.</em>
</p>

## Tech stack

React 19 + TypeScript (strict) · Vite · React Three Fiber + [`@react-three/drei`](https://github.com/pmndrs/drei) (three.js) ·
Zustand · Tailwind CSS · Framer Motion · Vitest (unit) + Playwright (e2e).

## Getting started

This project uses **pnpm**.

```bash
pnpm install
pnpm dev        # dev server on http://localhost:5174
```

## Scripts

| Command | What it does |
| --- | --- |
| `pnpm dev` | Start the Vite dev server on port 5174 |
| `pnpm build` | Type-check (`tsc -b`) and build for production |
| `pnpm preview` | Preview the production build |
| `pnpm lint` | ESLint (zero warnings expected) |
| `pnpm test` | Vitest unit tests |
| `pnpm test:e2e` | Playwright smoke test (boots the dev server automatically) |
| `pnpm shot -- --out shot.png` | Headless screenshot of a scene state (for visual QA) |
| `pnpm record` | Re-render the demo GIF into `docs/media/` |

## How the build works

### Scene graph

The [`Scene`](src/three/Scene.tsx) mounts a single R3F `<Canvas>` containing:

- a **`StudioEnvironment`** built entirely from drei `<Lightformer>` softboxes — no runtime HDRI
  fetch, so lighting is deterministic and works offline while still producing premium reflections;
- three-point **`Lights`** with a shadow-casting key light;
- the **`Keyboard`** — a beveled `RoundedBox` case with a recessed inner plate, an instanced
  keycap field, and an emissive switch-accent strip;
- **`ContactShadows`** and a glossy reflective floor plane;
- the **`CameraRig`** (OrbitControls + the framing driver) and a **`RendererBridge`** that
  publishes a `{ gl, scene, camera }` handle so the DOM-side export button can read the canvas.

Every keycap of a layout is drawn as **one instanced mesh** ([`Keycaps`](src/three/Keycaps.tsx)),
allocated once for the largest layout; switching size only rewrites instance matrices and the draw
`count` rather than rebuilding GPU buffers. Per-instance colours pick base vs. accent.

### Material system

Case finishes are `meshPhysicalMaterial` presets ([`options.ts`](src/config/options.ts)) chosen to
read very differently under the softboxes: **matte** scatters light (high roughness, no clearcoat),
**glossy** adds a sharp clearcoat highlight over a near-black body, and **metallic** turns the shell
into a tinted mirror (`metalness: 1`). Keycaps carry their own roughness/metalness and a raised
`envMapIntensity` so the environment glances off them. Colours and PBR scalars are **eased** toward
their target each frame ([`useEasedKeyboardConfig`](src/three/useEasedKeyboardConfig.ts)) so applying
a preset melts into place; geometry (layout) swaps instantly.

### Camera choreography

Each configurator category has a framing ([`cameraFramings.ts`](src/three/cameraFramings.ts)) — a
hero three-quarter shot, a tighter top-down over the keycaps, a low near-front angle skimming the
switch strip. When the active category changes, [`CameraRig`](src/three/CameraRig.tsx) damps the
camera position and OrbitControls target toward that framing (per-component `MathUtils.damp`, **zero
per-frame allocations**), yielding instantly to an active drag so auto-framing never fights the user.
Idle auto-rotation pauses on interaction and resumes after a grace period. Under
`prefers-reduced-motion` every tween — camera, colour, and the price roll — snaps instead.

## Performance notes

- The two hot `useFrame` loops (camera framing, colour/material easing) mutate pre-allocated
  scratch state and flat number goals — **no `Vector3`/`Color`/`Matrix4` churn per frame**.
- Keycaps are instanced; layout changes rewrite instance data, not the mesh.
- The build splits the (inherently ~1 MB) three.js stack into a long-cached `three-vendor` chunk,
  keeping the app entry chunk ~350 kB.
- `frameloop` is intentionally left continuous (not `"demand"`): auto-rotate, camera easing and the
  eased-colour transitions all need a running clock.

## Design & planning docs

- [Design doc](docs/plans/2026-07-15-forge-design.md)
- [Implementation plan](docs/plans/2026-07-15-forge.md)
