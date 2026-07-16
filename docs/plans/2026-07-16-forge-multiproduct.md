# Forge v2 Multi-Product — Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Extend Forge into a multi-product configurator (keyboard + coffee mug + desk lamp, sneaker stretch) behind a generic `Product` abstraction, with a product switcher and a collapsible desktop panel.

**Architecture:** A `ProductDefinition<S>` interface + registry lets the shared engine (studio lighting, `CameraRig`, materials, pricing, presets, PNG export, theming) stay generic while each product plugs in its geometry (`Model`), option `categories`, camera `framings`, `price`, and `presets`. The Zustand store gains `activeProductId` + a per-product selection map. `ConfigPanel` renders the active product's categories from data, reusing existing controls. The keyboard is refactored to be the first product with zero visual regression.

**Tech Stack:** React 19 + TS strict · Vite · R3F + drei · Zustand · Tailwind v3 · Framer Motion · Vitest + Playwright. pnpm only. Dev server 5174.

**Working dir:** `C:\Users\matth\Desktop\forge` (repo, `main`, remote `origin` = github.com/MattKulka/forge). HEAD `57c2f15`.

**Conventions every milestone (verification loop):**
1. `pnpm build` (zero errors) 2. `pnpm lint` (zero warnings) 3. `pnpm test` (green) 4. `pnpm exec playwright test` (green) 5. dev server 5174 → `scripts/shot.mjs` screenshots of the relevant products/states, **looked at**, zero console errors 6. commit.

**Visual verification reminder:** the in-app Browser pane is a hidden tab (rAF paused) — MCP `computer` screenshot HANGS. Use `scripts/shot.mjs` (headless Chromium) and Read the PNGs. DEV URL overrides exist (`?product=`, add as needed) for driving states.

**Global rules:** TS strict, no `any`; DRY/YAGNI; small commits; no visual regression to the keyboard during the refactor.

---

## Milestone A — Product abstraction + switcher + collapsible panel

Goal: introduce the abstraction, move the keyboard behind it, add the product switcher (keyboard-only) and collapsible panel. The app must look/behave identically to today for the keyboard.

### Task A1: Define the Product types (TDD-lite)

**Files:** Create `src/products/types.ts`.

Define `ControlKind`, `OptionItem`, `OptionCategory`, `Framing` (reuse existing framing shape from `cameraFramings.ts`), `Preset<S>`, and `ProductDefinition<S>` per the design doc. Export a helper `defineProduct<S>(def: ProductDefinition<S>): ProductDefinition<S>` for inference. No behavior yet; this is types + the identity helper.

### Task A2: Keyboard as a ProductDefinition

**Files:** Create `src/products/keyboard/index.ts` (+ move/keep existing keyboard three components under `src/products/keyboard/` OR re-export from current `src/three/` — choose the lower-churn path; keep imports working). Test `src/products/keyboard/keyboard.product.test.ts`.

- Wrap the existing keyboard: `categories` = [case color, case material, keycap colourway, switch type, layout] mapped to the existing controls' kinds; `Model` = a component rendering the existing `<Keyboard selection=...>` (adapt `Keyboard` to take the keyboard `Selection`); `framings` = the existing keyboard framings (hero/case/keycaps/switch/layout); `price` = existing `computePrice`; `presets` = existing PRESETS; `defaultSelection` = existing BASE_CONFIG-derived selection.
- **Test:** `price(defaultSelection) === BASE_PRICE`; each category id has a matching framing; presets resolve to valid option ids. (Port/rename existing pricing tests to go through the product.)

### Task A3: Product registry + store refactor

**Files:** Create `src/products/registry.ts` (`PRODUCTS = [keyboard]`, `getProduct(id)`); Modify `src/store/useConfigurator.ts`. Test `src/store/useConfigurator.test.ts`.

- Store: add `activeProductId: string` and `selections: Record<string, unknown>` (typed accessors per product). Keep `activeCategory`, `theme`. Generic setters: `setOption(categoryId, value)` updates the active product's selection; `setActiveProduct(id)` switches product (and resets `activeCategory` to that product's first/hero). `applyPreset(presetId)` and `price` delegate to the active `ProductDefinition`. Provide `selectActiveProduct(state)`, `selectActiveSelection(state)`, `selectPrice(state)`.
- Preserve per-product selection when switching (map isn't cleared).
- **Test:** switching product then back preserves each product's selection; `setOption` updates only the active product; `price` reflects the active product; `applyPreset` sets the active product's selection.

### Task A4: Generic data-driven ConfigPanel

**Files:** Modify `src/ui/ConfigPanel.tsx`; create `src/ui/CategoryControl.tsx` (maps `OptionCategory.kind` → control). Reuse `ColorControl`, `MaterialControl`, `RadioGroup`, `SwatchTile`.

- `ConfigSections` now maps over `activeProduct.categories`, rendering a `CategoryControl` per category inside an `OptionGroup` (whose `onActivate` sets `activeCategory = category.id`). No keyboard-specific JSX left in the panel.
- `CategoryControl` switch on `kind`: `color`→ColorControl, `material`→MaterialControl, `swatch`→RadioGroup+SwatchTile, `radio`→OptionButtons/RadioGroup, `toggle`→(stub now; implemented in Milestone C). Each reads/writes via the generic store `setOption`.
- **Verify (visual):** keyboard looks identical to before (screenshot compare against a known-good keyboard shot). Zero regression.

### Task A5: Product switcher

**Files:** Create `src/ui/ProductSwitcher.tsx`; render at top of panel (desktop + mobile peek).

- A segmented control listing `PRODUCTS` (just Keyboard now), `aria`-correct radiogroup, sets `activeProductId`. With one product it renders but is inert-ish; wired for when B/C add products. Switching triggers a camera move to the product `hero` (via `activeCategory`→hero reset in the store, consumed by CameraRig).

### Task A6: Collapsible desktop panel

**Files:** Modify `src/ui/ConfigPanel.tsx` (DesktopPanel).

- Add a collapse toggle (button in header, e.g. a chevron). Collapsed → panel animates off to a slim vertical rail/FAB at the right edge showing an "expand" affordance (+ maybe product icon + price); expanded → full panel. Framer Motion; honor reduced-motion (instant). Persist collapsed state in `localStorage` (optional). Trim default panel width from `22rem` to ~`20rem`. Canvas gains reclaimed space when collapsed (pointer-events pass through to canvas).
- **Verify (visual):** screenshot expanded + collapsed (canvas full-width) desktop; confirm orbit works in collapsed state. Extend/adjust CameraRig framing if the panel width change shifts composition.

### Task A7: Milestone A verification + commit

Run full loop (build/lint/test/playwright + screenshots: keyboard default, a preset, collapsed panel, mobile). Update Playwright smoke if selectors changed. Commit: `feat: product abstraction, switcher, collapsible panel (v2 milestone A)`.

---

## Milestone B — Coffee mug

### Task B1: Mug selection + pricing (TDD)

**Files:** Create `src/products/mug/options.ts`, `src/products/mug/pricing.ts`, test `src/products/mug/mug.product.test.ts`.

- `Selection`: `{ bodyColor: string; glaze: 'matte'|'glossy'|'metallic'; size: 'S'|'M'|'L'; handle: 'loop'|'d'|'none'; interiorColor: string }`. Options data + `priceDelta`s + `BASE_PRICE_MUG`.
- `price(selection)` pure. **TDD:** base==base price; larger size costs more; `none` handle cheaper than `loop`; glaze deltas.

### Task B2: Mug 3D model

**Files:** Create `src/products/mug/MugModel.tsx` (+ geometry helpers).

- Revolved/lathe body (`LatheGeometry` from a profile) or a cylinder + rounded rim; a hollow interior (interior color visible), a handle mesh with `loop`/`d`/`none` variants, size scales height/radius. `meshPhysicalMaterial` glazes matching the material system (ceramic matte / glossy clearcoat / metallic). Rest on y=0, centered. Cast/receive shadows. Ease colors like the keyboard (reuse/generalize the eased-config hook).

### Task B3: Mug ProductDefinition + framings + presets + register

**Files:** Create `src/products/mug/index.ts`; Modify `src/products/registry.ts` (add mug).

- `categories`: Body colour (color), Glaze (material), Size (radio), Handle (radio), Interior (swatch/color). `framings`: hero 3/4, `body` mid, `handle` angled to show handle, `interior` top-down into the cup. `presets`: 2–3 (e.g. "Espresso", "Sage", "Cobalt"). Register in `PRODUCTS`.
- **Verify (visual):** switch to mug; screenshot each glaze, each handle, each size, interior framing; confirm distinct + premium, no z-fighting/holes. Commit: `feat: coffee mug product (v2 milestone B)`.

---

## Milestone C — Desk lamp (+ toggle control)

### Task C1: Toggle control kind

**Files:** Modify `src/ui/CategoryControl.tsx`; create `src/ui/ToggleControl.tsx`.

- Accessible switch (`role="switch"`, reuse ThemeToggle styling) wired to a boolean option via `setOption`. Implements the `toggle` kind stubbed in A4.

### Task C2: Lamp selection + pricing (TDD)

**Files:** Create `src/products/lamp/options.ts`, `pricing.ts`, test `lamp.product.test.ts`.

- `Selection`: `{ bodyFinish: 'matte'|'brushed'|'black'; shadeColor: string; warmth: 'warm'|'neutral'|'cool'; on: boolean; posture: 'upright'|'reading'|'relaxed' }`. Deltas + `BASE_PRICE_LAMP`. **TDD** for price.

### Task C3: Lamp 3D model + light

**Files:** Create `src/products/lamp/LampModel.tsx`.

- Base (weighted disc) + arm (1–2 segments posed by `posture`) + head/shade + a **bulb** with `emissive` + `emissiveIntensity` gated by `on`, plus a real `pointLight` (or spotLight) at the bulb whose color = warmth and intensity gated by `on` (kept modest so it doesn't blow out the studio). Finishes via material system. Ease colors; posture is a discrete pose (can tween arm rotation with damping — optional). Shadows.

### Task C4: Lamp ProductDefinition + framings + presets + register

**Files:** Create `src/products/lamp/index.ts`; Modify `registry.ts`.

- `categories`: Body finish (material/radio), Shade colour (color), Warmth (radio), Light (toggle), Posture (radio). `framings`: hero, `shade`, `bulb` (close on the glowing head), `base`. `presets`: 2–3 ("Studio", "Noir", "Amber"). Register.
- **Verify (visual):** screenshot lamp on/off (glow visibly changes; point light affects scene), each warmth, each posture; confirm the emissive + light read well. Commit: `feat: desk lamp product with live lighting (v2 milestone C)`.

---

## Milestone D — Polish + stretch + docs

### Task D1: Playwright multi-product smoke

**Files:** Modify `tests/smoke.spec.ts`.

- Add: switch product via the ProductSwitcher, assert the model/price changes and the panel categories update; toggle the lamp on/off; collapse/expand the panel.

### Task D2: DoD sweep

- Re-verify across all products: 60fps/no per-frame allocs (audit new Models + light updates), reduced-motion (all tweens incl. lamp light/posture), a11y (switcher + toggle keyboard-operable + labeled), zero console errors in every product state, TS strict/no any, lint clean, bundle still split. Fix findings.

### Task D3: Sneaker (stretch — only if A–C solid)

**Files:** `src/products/sneaker/*` mirroring the mug/lamp structure (options+pricing+model+definition+register). Stylized low-poly upper/sole/laces, color-blocking. Skip if risky.

### Task D4: README/GIF refresh

**Files:** `README.md`; `scripts/record.mjs` (multi-product session); `docs/media/*`.

- Update hero + copy for multi-product; re-record a GIF that switches products and configures each; refresh stills. Update "How the build works" with the Product abstraction. Commit: `docs+polish: multi-product DoD, tests, README/GIF (v2 milestone D)`.

---

## Notes / assumptions
- No visual regression to the keyboard is the acceptance bar for Milestone A — screenshot-compare before/after.
- Keep all products procedural (no downloaded assets), resting on y=0 in the shared studio.
- The eased-color hook should be generalized once (shared) rather than copied per product.
- Lamp `pointLight` must be tuned so "on" reads clearly without destroying the studio exposure or shadows.
