/**
 * The configurator store: the single source of truth for the current build.
 *
 * State holds id-referenced selections (`caseMaterialId`, `colorwayId`, …) plus
 * some UI state (`activeCategory`, `theme`). Concrete render parameters are never
 * stored — they are derived on demand from the option catalogue via
 * {@link deriveKeyboardConfig} (for the 3D scene) and {@link computePrice} (for
 * the price), keeping the id → params mapping in exactly one place.
 */

import { create } from 'zustand'
import type { KeyboardSize } from '../config/keyboard'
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
import { computePrice } from '../lib/pricing'
import { DEFAULT_CONFIG, type KeyboardConfig } from '../three/keyboardConfig'

export type Theme = 'light' | 'dark'

export interface ConfiguratorState {
  // --- Selection ---
  caseColor: string
  caseMaterialId: CaseMaterialId
  colorwayId: ColorwayId
  switchTypeId: SwitchTypeId
  layout: KeyboardSize
  // --- UI ---
  activeCategory: string | null
  theme: Theme
  // --- Actions ---
  setCaseColor: (color: string) => void
  setCaseMaterial: (id: CaseMaterialId) => void
  setColorway: (id: ColorwayId) => void
  setSwitchType: (id: SwitchTypeId) => void
  setLayout: (layout: KeyboardSize) => void
  setActiveCategory: (category: string | null) => void
  setTheme: (theme: Theme) => void
  applyPreset: (presetId: string) => void
}

/**
 * Dev-only: read initial selection overrides from the URL query so headless
 * screenshot tooling (`scripts/shot.mjs --query`) can drive a specific build
 * without touching source. Every value is validated against the option
 * catalogue, so an unknown id simply falls back to the {@link BASE_CONFIG}
 * default. No-op (and stripped) in production builds.
 */
function initialSelection(): Pick<
  ConfiguratorState,
  'caseColor' | 'caseMaterialId' | 'colorwayId' | 'switchTypeId' | 'layout'
> {
  const base = {
    caseColor: BASE_CONFIG.caseColor,
    caseMaterialId: BASE_CONFIG.caseMaterial,
    colorwayId: BASE_CONFIG.colorway,
    switchTypeId: BASE_CONFIG.switchType,
    layout: BASE_CONFIG.layout,
  }
  if (!import.meta.env.DEV || typeof window === 'undefined') return base

  const params = new URLSearchParams(window.location.search)

  // `?preset=` seeds the whole build (screenshot end-states); individual params
  // below still override it.
  const presetId = params.get('preset')
  const preset = presetId ? PRESETS.find((p) => p.id === presetId) : undefined
  if (preset) {
    base.caseColor = preset.selection.caseColor
    base.caseMaterialId = preset.selection.caseMaterial
    base.colorwayId = preset.selection.colorway
    base.switchTypeId = preset.selection.switchType
    base.layout = preset.selection.layout
  }

  const layout = params.get('layout')
  const colorway = params.get('colorway')
  const switchType = params.get('switch')
  const material = params.get('material')
  const caseColor = params.get('caseColor')

  return {
    caseColor: caseColor && /^#[0-9a-f]{6}$/i.test(caseColor) ? caseColor : base.caseColor,
    caseMaterialId:
      material && Object.hasOwn(CASE_MATERIALS, material)
        ? (material as CaseMaterialId)
        : base.caseMaterialId,
    colorwayId:
      colorway && Object.hasOwn(COLORWAYS, colorway) ? (colorway as ColorwayId) : base.colorwayId,
    switchTypeId:
      switchType && Object.hasOwn(SWITCH_TYPES, switchType)
        ? (switchType as SwitchTypeId)
        : base.switchTypeId,
    layout: layout === 'sixty' || layout === 'tkl' || layout === 'full' ? layout : base.layout,
  }
}

/** DEV-only `?category=` override so screenshots can capture a camera framing. */
function initialCategory(): string {
  if (!import.meta.env.DEV || typeof window === 'undefined') return 'case'
  const category = new URLSearchParams(window.location.search).get('category')
  const allowed = ['case', 'keycaps', 'switch', 'layout', 'presets']
  return category && allowed.includes(category) ? category : 'case'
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
  ...initialSelection(),
  activeCategory: initialCategory(),
  theme: initialTheme(),

  setCaseColor: (caseColor) => set({ caseColor }),
  setCaseMaterial: (caseMaterialId) => set({ caseMaterialId }),
  setColorway: (colorwayId) => set({ colorwayId }),
  setSwitchType: (switchTypeId) => set({ switchTypeId }),
  setLayout: (layout) => set({ layout }),
  setActiveCategory: (activeCategory) => set({ activeCategory }),
  setTheme: (theme) => set({ theme }),
  applyPreset: (presetId) => {
    const preset = PRESETS.find((p) => p.id === presetId)
    if (!preset) return
    const { caseColor, caseMaterial, colorway, switchType, layout } = preset.selection
    set({
      caseColor,
      caseMaterialId: caseMaterial,
      colorwayId: colorway,
      switchTypeId: switchType,
      layout,
    })
  },
}))

// --- Derivations -------------------------------------------------------------

/** The current selection as the id-referenced shape the pricing engine wants. */
export function selectSelection(state: ConfiguratorState): ConfigSelection {
  return {
    caseColor: state.caseColor,
    caseMaterial: state.caseMaterialId,
    colorway: state.colorwayId,
    switchType: state.switchTypeId,
    layout: state.layout,
  }
}

/** Darken a `#rrggbb` colour by a factor in [0, 1] (used for the inner plate). */
function darken(hex: string, factor: number): string {
  const match = /^#?([0-9a-f]{6})$/i.exec(hex.trim())
  if (!match) return hex
  const num = Number.parseInt(match[1], 16)
  const r = Math.round(((num >> 16) & 0xff) * factor)
  const g = Math.round(((num >> 8) & 0xff) * factor)
  const b = Math.round((num & 0xff) * factor)
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`
}

/**
 * Map the primitive selection slices to the concrete {@link KeyboardConfig} the
 * `<Keyboard>` renders. Kept as a pure function of the individual fields (not the
 * whole state) so callers can subscribe to just these slices and memoise safely.
 */
export function deriveKeyboardConfig(input: {
  caseColor: string
  caseMaterialId: CaseMaterialId
  colorwayId: ColorwayId
  switchTypeId: SwitchTypeId
  layout: KeyboardSize
}): KeyboardConfig {
  const material = CASE_MATERIALS[input.caseMaterialId]
  const colorway = COLORWAYS[input.colorwayId]
  const switchType = SWITCH_TYPES[input.switchTypeId]

  return {
    layout: input.layout,
    caseColor: input.caseColor,
    plateColor: darken(input.caseColor, 0.62),
    keycapColor: colorway.baseColor,
    accentColor: colorway.accentColor,
    switchAccentColor: switchType.accentColor,
    caseRoughness: material.roughness,
    caseMetalness: material.metalness,
    caseClearcoat: material.clearcoat,
    caseClearcoatRoughness: material.clearcoatRoughness,
    keycapMaterial: DEFAULT_CONFIG.keycapMaterial,
  }
}

/**
 * Full derived KeyboardConfig for the current store state — the single mapping
 * the 3D scene subscribes to (via `useShallow`, so an unrelated slice change like
 * the theme recomputes this but shallow-compares equal and skips a re-render).
 */
export function selectKeyboardConfig(state: ConfiguratorState): KeyboardConfig {
  return deriveKeyboardConfig({
    caseColor: state.caseColor,
    caseMaterialId: state.caseMaterialId,
    colorwayId: state.colorwayId,
    switchTypeId: state.switchTypeId,
    layout: state.layout,
  })
}

/** Current build price for the store state. */
export function selectPrice(state: ConfiguratorState): number {
  return computePrice(selectSelection(state))
}
