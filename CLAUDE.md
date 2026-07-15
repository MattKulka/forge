# Forge

Forge is a browser-based 3D product configurator built with React Three Fiber (R3F) — a
real-time, interactive keyboard configurator where users customize a mechanical keyboard
(case, switches, keycaps, materials) and see it rendered live in 3D. The stack is Vite +
React 19 + TypeScript, R3F / drei for the scene, zustand for state, framer-motion for UI
motion, and Tailwind for styling.

## Rules

- **pnpm only** (npm is broken on this machine). Use `pnpm` / `pnpm dlx` / `pnpm exec` for
  everything — never call `npm` or `npx`.
- **Dev server runs on port 5174** (`strictPort: true`), so it never collides with other
  projects on this machine.
- **TypeScript strict, no `any`.** Fix type errors and lint warnings at the source — do not
  suppress them.
- **Run the full verification loop before every commit:** `pnpm build` (zero errors) +
  `pnpm lint` (zero warnings) + `pnpm test` + start the dev server on 5174 and look at the
  rendered result in the browser (screenshots + console) to confirm it actually works.

## Plan

The milestone-by-milestone implementation plan lives at
[`docs/plans/2026-07-15-forge.md`](docs/plans/2026-07-15-forge.md).
