/**
 * Product abstraction (Forge v2).
 *
 * A {@link ProductDefinition} is the single, typed description of one configurable
 * product: its option catalogue (drives the data-driven panel), its 3D model, its
 * camera framings, its pricing and its presets. The configurator store, scene and
 * UI are all generic over these definitions, so adding a product is data — not a
 * new code path.
 *
 * The selection type `S` is product-specific (e.g. the keyboard's `ConfigSelection`).
 * Authors define a product with the full generic type via {@link defineProduct};
 * the heterogeneous registry stores them as {@link ErasedProduct} (selection type
 * erased to `unknown`) so a single array can hold products with different shapes.
 */

import type { FC } from 'react'
import type { CameraFraming } from '../three/cameraFramings'

/** Camera framing shape, reused from the scene so there is one source of truth. */
export type Framing = CameraFraming

/** Which control renders a category in the config panel. */
export type ControlKind = 'color' | 'swatch' | 'radio' | 'material' | 'toggle'

/** One selectable option within a category, with optional visual/descriptive hints. */
export interface OptionItem {
  /** Stable id; also the value written to the selection. */
  id: string
  /** Accessible, human-readable label. */
  name: string
  /** Solid swatch colour (colour presets, switch accent dots). */
  swatch?: string
  /** Split-tile base colour (keycap colourways). */
  baseColor?: string
  /** Split-tile accent colour (keycap colourways). */
  accentColor?: string
  /** Short caption under the name (material blurbs). */
  description?: string
}

/**
 * A configurable dimension of a product. The `id` doubles as the camera-framing
 * key (a category whose id has no matching framing falls back to `hero`), while
 * `selectionKey` is the field it writes on the product's selection object (which
 * may differ, e.g. the "keycaps" category writes `colorway`).
 */
export interface OptionCategory {
  /** Unique id; doubles as the camera-framing lookup key. */
  id: string
  /** Section heading in the panel. */
  label: string
  /** Optional caption under the heading. */
  hint?: string
  /** The control that renders this category. */
  kind: ControlKind
  /** The selection field this category mutates (defaults to `id` conceptually). */
  selectionKey: string
  /** The options, for the enumerable control kinds. */
  options?: readonly OptionItem[]
  /** Grid columns for the `radio` control kind (default 2). */
  columns?: 2 | 3
}

/**
 * Two colours for a preset card's split-swatch preview, so the `PresetPicker` can
 * render a product-appropriate card without knowing any product's field names.
 */
export interface PresetPreview {
  primary: string
  secondary: string
}

/** A curated full-build preset for a product with selection type `S`. */
export interface Preset<S> {
  id: string
  name: string
  description?: string
  selection: S
  /** Optional swatch colours for the picker card (falls back to a neutral swatch). */
  preview?: PresetPreview
}

/** The complete, typed definition of one configurable product. */
export interface ProductDefinition<S> {
  id: string
  name: string
  basePrice: number
  defaultSelection: S
  categories: readonly OptionCategory[]
  Model: FC<{ selection: S }>
  /** Camera framings by category id; must include a `hero` fallback. */
  framings: Record<string, Framing>
  price: (selection: S) => number
  presets: readonly Preset<S>[]
}

/**
 * Identity helper that pins the selection type `S` for inference, so authoring a
 * product gets full type-checking on `defaultSelection`, `Model`, `price` and
 * `presets` without an explicit annotation on every field.
 */
export function defineProduct<S>(def: ProductDefinition<S>): ProductDefinition<S> {
  return def
}

/**
 * A product with its selection type erased to `unknown`, so the registry can hold
 * products of different selection shapes in one array. The store always feeds a
 * product its own selection (seeded from `defaultSelection`), so consuming the
 * `unknown` here is sound at every call site.
 */
export interface ErasedProduct {
  id: string
  name: string
  basePrice: number
  defaultSelection: unknown
  categories: readonly OptionCategory[]
  Model: FC<{ selection: unknown }>
  framings: Record<string, Framing>
  price: (selection: unknown) => number
  presets: readonly Preset<unknown>[]
}

/**
 * Erase a typed product for storage in the heterogeneous registry. This is the one
 * controlled variance cast in the product system: `S` occurs both covariantly
 * (`defaultSelection`, `presets`) and contravariantly (`Model`, `price`), so no
 * single non-`any` supertype exists — the double cast through `unknown` is the
 * standard existential-type encoding, confined to this boundary.
 */
export function eraseProduct<S>(product: ProductDefinition<S>): ErasedProduct {
  return product as unknown as ErasedProduct
}
