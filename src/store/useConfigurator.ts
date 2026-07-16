/**
 * The configurator store: the single source of truth for the current build.
 *
 * The store is generic over {@link ProductDefinition}s. It holds the active product
 * id, a per-product selection map (id-referenced options, seeded from each
 * product's `defaultSelection`) and some UI state (`activeCategory`, `theme`).
 * Concrete render parameters are never stored — the keyboard's are derived on
 * demand from the option catalogue via {@link deriveKeyboardConfig}, keeping the
 * id → params mapping in exactly one place.
 */

import { create } from 'zustand'
import {
  BASE_CONFIG,
  CASE_MATERIALS,
  COLORWAYS,
  PRESETS,
  SWITCH_TYPES,
  type CaseMaterialId,
  type ColorwayId,
  type ConfigSelection,
  type SwitchTypeId,
} from '../config/options'
import {
  MUG_DEFAULT,
  MUG_GLAZES,
  MUG_HANDLES,
  MUG_SIZES,
  type MugGlazeId,
  type MugHandleId,
  type MugSelection,
  type MugSizeId,
} from '../products/mug/options'
import {
  LAMP_DEFAULT,
  LAMP_FINISHES,
  LAMP_POSTURES,
  LAMP_WARMTHS,
  type LampFinishId,
  type LampPostureId,
  type LampSelection,
  type LampWarmthId,
} from '../products/lamp/options'
import { DEFAULT_PRODUCT_ID, PRODUCTS, getProduct, type ErasedProduct } from '../products/registry'
import type { Framing } from '../products/types'

// The keyboard's id → render-params mapping lives with the keyboard product; it is
// re-exported here so it stays part of the store's documented public surface (and
// keeps existing import paths stable) without the store depending on the 3D model.
export { deriveKeyboardConfig } from '../products/keyboard/deriveConfig'

export type Theme = 'light' | 'dark'

/**
 * Validates a `#rrggbb` colour string from a DEV query override (nullable — the
 * param may be absent). Shared by the keyboard / mug / lamp query parsers so the
 * hex pattern lives in exactly one place.
 */
function isHexColor(value: string | null): value is string {
  return value !== null && /^#[0-9a-f]{6}$/i.test(value)
}

export interface ConfiguratorState {
  // --- Product + selection ---
  /** Id of the product currently being configured. */
  activeProductId: string
  /** Per-product selection, keyed by product id. Values are that product's selection. */
  selections: Record<string, unknown>
  // --- UI ---
  activeCategory: string | null
  theme: Theme
  // --- Actions ---
  /** Set the option for `categoryId` on the active product's selection. */
  setOption: (categoryId: string, value: unknown) => void
  /** Switch product; resets `activeCategory` to the new product's first category. */
  setActiveProduct: (id: string) => void
  setActiveCategory: (category: string | null) => void
  setTheme: (theme: Theme) => void
  /** Apply one of the active product's presets to its selection. */
  applyPreset: (presetId: string) => void
}

/**
 * Dev-only: read the keyboard's initial selection from the URL query so headless
 * screenshot tooling can drive a specific build without touching source. Every
 * value is validated against the option catalogue, so an unknown id falls back to
 * the {@link BASE_CONFIG} default. Returns `null` outside dev (or SSR).
 */
function keyboardSelectionFromQuery(): ConfigSelection | null {
  if (!import.meta.env.DEV || typeof window === 'undefined') return null

  const params = new URLSearchParams(window.location.search)
  const base: ConfigSelection = { ...BASE_CONFIG }

  // `?preset=` seeds the whole build (screenshot end-states); individual params
  // below still override it.
  const presetId = params.get('preset')
  const preset = presetId ? PRESETS.find((p) => p.id === presetId) : undefined
  if (preset) Object.assign(base, preset.selection)

  const layout = params.get('layout')
  const colorway = params.get('colorway')
  const switchType = params.get('switch')
  const material = params.get('material')
  const caseColor = params.get('caseColor')

  return {
    caseColor: isHexColor(caseColor) ? caseColor : base.caseColor,
    caseMaterial:
      material && Object.hasOwn(CASE_MATERIALS, material)
        ? (material as CaseMaterialId)
        : base.caseMaterial,
    colorway:
      colorway && Object.hasOwn(COLORWAYS, colorway) ? (colorway as ColorwayId) : base.colorway,
    switchType:
      switchType && Object.hasOwn(SWITCH_TYPES, switchType)
        ? (switchType as SwitchTypeId)
        : base.switchType,
    layout: layout === 'sixty' || layout === 'tkl' || layout === 'full' ? layout : base.layout,
  }
}

/**
 * Dev-only: read the mug's initial selection from the URL query so headless
 * screenshot tooling can drive a specific mug (each glaze / size / handle /
 * colour) without touching source. Every value is validated against the mug
 * option catalogue, so an unknown id falls back to {@link MUG_DEFAULT}. Returns
 * `null` outside dev (or SSR).
 */
function mugSelectionFromQuery(): MugSelection | null {
  if (!import.meta.env.DEV || typeof window === 'undefined') return null

  const params = new URLSearchParams(window.location.search)
  const glaze = params.get('glaze')
  const size = params.get('size')
  const handle = params.get('handle')
  const bodyColor = params.get('bodyColor')
  const interiorColor = params.get('interiorColor')

  return {
    bodyColor: isHexColor(bodyColor) ? bodyColor : MUG_DEFAULT.bodyColor,
    glaze: glaze && Object.hasOwn(MUG_GLAZES, glaze) ? (glaze as MugGlazeId) : MUG_DEFAULT.glaze,
    size: size && Object.hasOwn(MUG_SIZES, size) ? (size as MugSizeId) : MUG_DEFAULT.size,
    handle:
      handle && Object.hasOwn(MUG_HANDLES, handle) ? (handle as MugHandleId) : MUG_DEFAULT.handle,
    interiorColor: isHexColor(interiorColor) ? interiorColor : MUG_DEFAULT.interiorColor,
  }
}

/**
 * Dev-only: read the lamp's initial selection from the URL query so headless
 * screenshot tooling can drive a specific lamp (each finish / warmth / posture /
 * shade colour, plus on/off) without touching source. Every value is validated
 * against the lamp option catalogue, so an unknown id falls back to
 * {@link LAMP_DEFAULT}. Returns `null` outside dev (or SSR).
 */
function lampSelectionFromQuery(): LampSelection | null {
  if (!import.meta.env.DEV || typeof window === 'undefined') return null

  const params = new URLSearchParams(window.location.search)
  const finish = params.get('finish')
  const warmth = params.get('warmth')
  const posture = params.get('posture')
  const shadeColor = params.get('shadeColor')
  const on = params.get('on')

  return {
    bodyFinish:
      finish && Object.hasOwn(LAMP_FINISHES, finish)
        ? (finish as LampFinishId)
        : LAMP_DEFAULT.bodyFinish,
    shadeColor: isHexColor(shadeColor) ? shadeColor : LAMP_DEFAULT.shadeColor,
    warmth:
      warmth && Object.hasOwn(LAMP_WARMTHS, warmth)
        ? (warmth as LampWarmthId)
        : LAMP_DEFAULT.warmth,
    // `on` defaults to the catalogue default unless explicitly set to `false`/`true`.
    on: on === null ? LAMP_DEFAULT.on : on !== 'false' && on !== '0',
    posture:
      posture && Object.hasOwn(LAMP_POSTURES, posture)
        ? (posture as LampPostureId)
        : LAMP_DEFAULT.posture,
  }
}

/** DEV-only `?product=` override; validated against the registry. */
function initialActiveProductId(): string {
  if (!import.meta.env.DEV || typeof window === 'undefined') return DEFAULT_PRODUCT_ID
  const id = new URLSearchParams(window.location.search).get('product')
  return id && PRODUCTS.some((p) => p.id === id) ? id : DEFAULT_PRODUCT_ID
}

/** Seed each product's selection from its `defaultSelection`, applying DEV overrides. */
function initialSelections(): Record<string, unknown> {
  const selections: Record<string, unknown> = {}
  // Copy each default so a later in-place write can't corrupt the shared constant.
  for (const product of PRODUCTS)
    selections[product.id] = { ...(product.defaultSelection as Record<string, unknown>) }
  const keyboardOverride = keyboardSelectionFromQuery()
  if (keyboardOverride) selections[DEFAULT_PRODUCT_ID] = keyboardOverride
  const mugOverride = mugSelectionFromQuery()
  if (mugOverride) selections.mug = mugOverride
  const lampOverride = lampSelectionFromQuery()
  if (lampOverride) selections.lamp = lampOverride
  return selections
}

/**
 * Initial active category. Defaults to the active product's first category (which
 * frames the hero shot). A DEV-only `?category=` override lets screenshots capture
 * a specific camera framing; it accepts any of the active product's category ids,
 * plus `presets`.
 */
function initialCategory(): string | null {
  const product = getProduct(initialActiveProductId())
  const fallback = product.categories[0]?.id ?? null
  if (!import.meta.env.DEV || typeof window === 'undefined') return fallback
  const category = new URLSearchParams(window.location.search).get('category')
  if (!category) return fallback
  const valid = category === 'presets' || product.categories.some((c) => c.id === category)
  return valid ? category : fallback
}

const THEME_STORAGE_KEY = 'forge-theme'

/**
 * Initial UI theme, resolved as: `?theme=` query override → persisted choice →
 * dark. The query override is honoured in both dev and production so it stays
 * consistent with the early inline script in `index.html` (which sets the `dark`
 * class before first paint from the same precedence) — a production `?theme=`
 * deep link therefore themes correctly with no flash.
 */
export function initialTheme(): Theme {
  if (typeof window === 'undefined') return 'dark'
  const q = new URLSearchParams(window.location.search).get('theme')
  if (q === 'light' || q === 'dark') return q
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY)
    if (stored === 'light' || stored === 'dark') return stored
  } catch {
    // Ignore storage access errors (private mode, disabled cookies).
  }
  return 'dark'
}

export const useConfigurator = create<ConfiguratorState>((set) => ({
  activeProductId: initialActiveProductId(),
  selections: initialSelections(),
  activeCategory: initialCategory(),
  theme: initialTheme(),

  setOption: (categoryId, value) =>
    set((state) => {
      const product = getProduct(state.activeProductId)
      const category = product.categories.find((c) => c.id === categoryId)
      if (!category) return {}
      const current = state.selections[state.activeProductId] as Record<string, unknown>
      return {
        selections: {
          ...state.selections,
          [state.activeProductId]: { ...current, [category.selectionKey]: value },
        },
      }
    }),

  setActiveProduct: (id) =>
    set((state) => {
      if (id === state.activeProductId) return {}
      const product = PRODUCTS.find((p) => p.id === id)
      if (!product) return {}
      return {
        activeProductId: product.id,
        // Re-frame the camera to the new product's hero (its first category).
        activeCategory: product.categories[0]?.id ?? null,
      }
    }),

  setActiveCategory: (activeCategory) => set({ activeCategory }),
  setTheme: (theme) => set({ theme }),

  applyPreset: (presetId) =>
    set((state) => {
      const product = getProduct(state.activeProductId)
      const preset = product.presets.find((p) => p.id === presetId)
      if (!preset) return {}
      return {
        selections: {
          ...state.selections,
          // Copy so the shared preset constant can never be mutated in place.
          [state.activeProductId]: { ...(preset.selection as Record<string, unknown>) },
        },
      }
    }),
}))

// --- Selectors ---------------------------------------------------------------

/** The active product definition (with its selection type erased). */
export function selectActiveProduct(state: ConfiguratorState): ErasedProduct {
  return getProduct(state.activeProductId)
}

/** The active product's current selection (typed `unknown`; cast per product). */
export function selectActiveSelection(state: ConfiguratorState): unknown {
  return state.selections[state.activeProductId]
}

/** The active product's camera framings (keyed by category id, plus `hero`). */
export function selectActiveFramings(state: ConfiguratorState): Record<string, Framing> {
  return getProduct(state.activeProductId).framings
}

/** Current build price, delegated to the active product's pricing function. */
export function selectPrice(state: ConfiguratorState): number {
  return getProduct(state.activeProductId).price(state.selections[state.activeProductId])
}
