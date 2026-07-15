# Forge — 3D Product Configurator

An interactive 3D mechanical-keyboard configurator: orbit a photorealistic board, recolor
the case and keycaps, swap switches and layout (60% / TKL / full), watch the price update
live, and export a screenshot of your build. Built with React Three Fiber.

> Case-study write-up (scene graph, material system, camera choreography) lands in Milestone 6.
> Design and implementation plan: [`docs/plans/`](docs/plans/).

## Tech stack

React 19 + TypeScript (strict) · Vite · React Three Fiber + `@react-three/drei` (three.js) ·
Zustand · Tailwind CSS · Framer Motion · Vitest + Playwright.

## Getting started

This project uses **pnpm**.

```bash
pnpm install
pnpm dev      # dev server on http://localhost:5174
```

## Scripts

| Command | What it does |
| --- | --- |
| `pnpm dev` | Start the Vite dev server on port 5174 |
| `pnpm build` | Type-check and build for production |
| `pnpm preview` | Preview the production build |
| `pnpm lint` | ESLint (zero warnings expected) |
| `pnpm test` | Vitest unit tests |
