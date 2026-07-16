# Forge v2 — Multi-Product Configurator: Design

Date: 2026-07-16
Status: Approved (design phase)

## Summary

Extend Forge from a keyboard-only configurator into a **multi-product** one. Introduce
a generic `Product` abstraction so the shared engine (studio lighting, camera rig,
material system, pricing, presets, PNG export, theming) is reused, and each product
plugs in its own geometry, option categories, camera framings, pricing, and presets.
Ship a small catalog — **keyboard + coffee mug + desk lamp** (sneaker as a stretch 4th) —
add a **product switcher**, and make the desktop config panel **collapsible** so it stops
covering so much of the canvas.

Each product is chosen to showcase a different engine strength:

| Product | Showcases | Options |
|---|---|---|
| Keyboard *(exists)* | Instancing, layout swaps | case color, material, colorway, switch, layout |
| Coffee mug | Material/glaze system | body color, glaze (matte ceramic / glossy / metallic), size S·M·L, handle (loop / D / none), interior accent |
| Desk lamp | Lighting — emissive bulb + point light | body finish, shade color, bulb warmth (warm/neutral/cool), on/off toggle, arm posture |
| Sneaker *(stretch)* | Color-blocking | upper color, accent color, sole color, material, laces |

Committed set = keyboard + mug + lamp. Sneaker is an explicit stretch.

## Architecture

### Product abstraction

```ts
type ControlKind = 'color' | 'swatch' | 'radio' | 'material' | 'toggle'

interface OptionCategory {
  id: string            // also the camera-framing key
  label: string
  hint?: string
  kind: ControlKind
  options?: readonly OptionItem[]  // for swatch/radio/material
}

interface ProductDefinition<S> {
  id: string
  name: string
  basePrice: number
  defaultSelection: S
  categories: readonly OptionCategory[]     // drives the config panel generically
  Model: React.FC<{ selection: S }>         // the 3D geometry
  framings: Record<string, Framing>         // per-category + a `hero` framing
  price: (selection: S) => number
  presets: readonly Preset<S>[]
}
```

- A registry `PRODUCTS: ProductDefinition[]` (keyboard, mug, lamp[, sneaker]).
- `ConfigPanel` renders the active product's `categories` from data, mapping each
  `kind` to the existing control component (`ColorControl`, `RadioGroup`,
  `MaterialControl`, `SwatchTile`) plus a new `ToggleControl` for the lamp.
- The keyboard's current option set becomes the first `ProductDefinition`; its
  keyboard-specific code (`Keyboard`/`Case`/`Keycaps`/`SwitchAccent`, layouts,
  colorways/switches) moves behind the interface with **no visual regression**.

### Store changes

- Add `activeProductId` and a per-product selection map:
  `selections: Record<productId, Selection>` (so switching products preserves each
  product's in-progress build).
- Setters operate on the active product's selection. `activeCategory` stays for
  camera framing. `applyPreset` and `price`/derive become product-aware (delegate to
  the active `ProductDefinition`).
- Selection typing: each product defines its own `Selection` type; the store stores
  them under a discriminated/generic map with per-product typed accessors.

### Camera & transitions

- `CameraRig` reads framings from the active product (`framings[activeCategory]`,
  falling back to `hero`). Switching product animates to the new product's `hero`.
- Eased color/material transitions: generalize the current keyboard easing into a
  small shared hook usable by each Model (ease a product's color + scalar fields
  toward target), or keep per-Model easing. Geometry/discrete swaps stay instant.
- Reduced motion continues to snap all tweens.

### Product switcher & collapsible panel (UX)

- **Product switcher:** a compact segmented control at the **top of the panel**
  (Keyboard · Mug · Lamp), switching `activeProductId` with a camera move to that
  product's hero.
- **Collapsible panel (desktop):** a toggle collapses the panel to a slim rail/button
  at the right edge (Framer Motion), reclaiming the full canvas; expanding slides it
  back. Default width trimmed slightly. Mobile stays the bottom sheet.

## Milestones (commit + review after each)

- **A — Abstraction + UX:** introduce `ProductDefinition`/registry, refactor keyboard
  behind it, generic data-driven `ConfigPanel`, product switcher (keyboard only for
  now), collapsible panel. Zero visual regression vs. current app.
- **B — Coffee mug:** mug Model (revolved/lathe body + handle variants), options,
  framings, pricing, presets.
- **C — Desk lamp:** lamp Model (base + arm + shade + emissive bulb + point light),
  on/off toggle, warmth, arm posture, options/framings/pricing/presets.
- **D — Polish + stretch:** sneaker (if time), extend Playwright to switch products,
  DoD sweep, refresh README/GIF for multi-product.

## Testing

- Vitest: each product's `price()` and option/preset resolution; store product-switch
  + per-product selection isolation.
- Playwright: smoke extended to switch products and assert the model/price changes.

## Verification

Per milestone: `pnpm build` + `pnpm lint` + `pnpm test` + `pnpm exec playwright test`
green, then `scripts/shot.mjs` screenshots of each product/state, looked at, zero
console errors. Continue subagent-driven (spec + code-quality review each milestone).

## Non-goals

No cart/checkout, backend, accounts, or AR. No downloaded/glTF assets — all products
stay procedural. One shared studio; products swap within it.
