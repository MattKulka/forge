/**
 * Configurator option catalogue.
 *
 * All selectable options live here as typed `const` data so the pricing engine,
 * the Zustand store, and the UI all read from a single source of truth. Every
 * option carries a `priceDelta` (added to {@link BASE_PRICE}); the {@link BASE_CONFIG}
 * selection is composed entirely of zero-delta options so it equals the base price.
 */

import type { KeyboardSize } from './keyboard'

// --- Case materials ----------------------------------------------------------

export type CaseMaterialId = 'matte' | 'glossy' | 'metallic'

/** PBR parameters for a case finish, chosen for visibly distinct reflections. */
export interface CaseMaterial {
  id: CaseMaterialId
  name: string
  /** Surface micro-roughness (0 = mirror, 1 = fully diffuse). */
  roughness: number
  /** Dielectric ↔ conductor blend (0 = plastic, 1 = raw metal). */
  metalness: number
  /** Optional clear lacquer layer (glossy/metallic finishes). */
  clearcoat: number
  clearcoatRoughness: number
  priceDelta: number
}

/**
 * The three finishes read very differently under the studio softboxes:
 * matte scatters light (soft, no hotspots), glossy adds a sharp clearcoat
 * highlight over a near-black body, metallic turns the case into a tinted mirror.
 */
export const CASE_MATERIALS: Record<CaseMaterialId, CaseMaterial> = {
  matte: {
    id: 'matte',
    name: 'Matte',
    roughness: 0.72,
    metalness: 0.0,
    clearcoat: 0.0,
    clearcoatRoughness: 1.0,
    priceDelta: 0,
  },
  glossy: {
    id: 'glossy',
    name: 'Glossy',
    roughness: 0.14,
    metalness: 0.1,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    priceDelta: 30,
  },
  metallic: {
    id: 'metallic',
    name: 'Metallic',
    roughness: 0.26,
    metalness: 1.0,
    clearcoat: 0.5,
    clearcoatRoughness: 0.2,
    priceDelta: 55,
  },
}

export const CASE_MATERIAL_LIST: readonly CaseMaterial[] = [
  CASE_MATERIALS.matte,
  CASE_MATERIALS.glossy,
  CASE_MATERIALS.metallic,
]

// --- Case colours ------------------------------------------------------------

export interface CaseColorPreset {
  name: string
  color: string
}

/** Curated case swatches; the custom colour picker can still pick anything. */
export const CASE_COLOR_PRESETS: readonly CaseColorPreset[] = [
  { name: 'Onyx', color: '#17181c' },
  { name: 'Slate', color: '#3a4048' },
  { name: 'Ivory', color: '#e8e3d8' },
  { name: 'Forge Red', color: '#7c1c1c' },
  { name: 'Deep Sea', color: '#183a4a' },
  { name: 'Olive', color: '#4a4d2c' },
]

// --- Keycap colourways -------------------------------------------------------

export type ColorwayId = 'graphite' | 'nautilus' | 'botanical' | 'ember' | 'lilac'

export interface Colorway {
  id: ColorwayId
  name: string
  baseColor: string
  accentColor: string
  priceDelta: number
}

/** Keyed by id so lookups from a {@link ColorwayId} are total (no `undefined`). */
export const COLORWAYS: Record<ColorwayId, Colorway> = {
  graphite: { id: 'graphite', name: 'Graphite', baseColor: '#dcdae1', accentColor: '#ff6b4a', priceDelta: 0 },
  nautilus: { id: 'nautilus', name: 'Nautilus', baseColor: '#e9ecef', accentColor: '#2f6f8f', priceDelta: 18 },
  botanical: { id: 'botanical', name: 'Botanical', baseColor: '#eae7dc', accentColor: '#5a7d4f', priceDelta: 18 },
  ember: { id: 'ember', name: 'Ember', baseColor: '#211f22', accentColor: '#ffb23e', priceDelta: 22 },
  lilac: { id: 'lilac', name: 'Lilac', baseColor: '#e7e2ef', accentColor: '#8a6cff', priceDelta: 22 },
}

export const COLORWAY_LIST: readonly Colorway[] = [
  COLORWAYS.graphite,
  COLORWAYS.nautilus,
  COLORWAYS.botanical,
  COLORWAYS.ember,
  COLORWAYS.lilac,
]

// --- Switch types ------------------------------------------------------------

export type SwitchTypeId = 'linear' | 'tactile' | 'clicky' | 'silent'

export interface SwitchType {
  id: SwitchTypeId
  name: string
  /** A signature accent colour associated with the switch feel (drives the M3 accent glow). */
  accentColor: string
  priceDelta: number
}

/** Keyed by id so lookups from a {@link SwitchTypeId} are total (no `undefined`). */
export const SWITCH_TYPES: Record<SwitchTypeId, SwitchType> = {
  linear: { id: 'linear', name: 'Linear', accentColor: '#e2444b', priceDelta: 0 },
  tactile: { id: 'tactile', name: 'Tactile', accentColor: '#8a6cff', priceDelta: 8 },
  clicky: { id: 'clicky', name: 'Clicky', accentColor: '#4aa8ff', priceDelta: 8 },
  silent: { id: 'silent', name: 'Silent', accentColor: '#3fbf9f', priceDelta: 15 },
}

export const SWITCH_TYPE_LIST: readonly SwitchType[] = [
  SWITCH_TYPES.linear,
  SWITCH_TYPES.tactile,
  SWITCH_TYPES.clicky,
  SWITCH_TYPES.silent,
]

// --- Layouts -----------------------------------------------------------------

export interface LayoutOption {
  id: KeyboardSize
  name: string
  priceDelta: number
}

/** Tenkeyless is the zero-delta baseline; 60% saves parts, full-size adds them. */
export const LAYOUTS: readonly LayoutOption[] = [
  { id: 'sixty', name: '60%', priceDelta: -20 },
  { id: 'tkl', name: 'Tenkeyless', priceDelta: 0 },
  { id: 'full', name: 'Full-size', priceDelta: 25 },
]

// --- Selection + baseline ----------------------------------------------------

/** A complete, id-referenced configurator selection (the pricing input). */
export interface ConfigSelection {
  caseColor: string
  caseMaterial: CaseMaterialId
  colorway: ColorwayId
  switchType: SwitchTypeId
  layout: KeyboardSize
}

/** Starting price of a build before any option deltas. */
export const BASE_PRICE = 149

/**
 * The default selection and pricing baseline. Every referenced option has a
 * zero `priceDelta`, so `computePrice(BASE_CONFIG) === BASE_PRICE`. Its concrete
 * colours/layout also seed the store, so the scene loads in this configuration.
 */
export const BASE_CONFIG: ConfigSelection = {
  caseColor: '#17181c',
  caseMaterial: 'matte',
  colorway: 'graphite',
  switchType: 'linear',
  layout: 'tkl',
}

// --- Full-build presets (data now; wired fully in M4) ------------------------

export interface Preset {
  id: string
  name: string
  description: string
  selection: ConfigSelection
  /** Split-swatch colours for the picker card (case colour + colourway accent). */
  preview: { primary: string; secondary: string }
}

export const PRESETS: readonly Preset[] = [
  {
    id: 'midnight',
    name: 'Midnight',
    description: 'Blacked-out metallic case with warm ember keycaps.',
    selection: {
      caseColor: '#101216',
      caseMaterial: 'metallic',
      colorway: 'ember',
      switchType: 'tactile',
      layout: 'tkl',
    },
    preview: { primary: '#101216', secondary: COLORWAYS.ember.accentColor },
  },
  {
    id: 'cream',
    name: 'Cream',
    description: 'Soft ivory matte shell with a botanical colourway.',
    selection: {
      caseColor: '#e8e3d8',
      caseMaterial: 'matte',
      colorway: 'botanical',
      switchType: 'silent',
      layout: 'sixty',
    },
    preview: { primary: '#e8e3d8', secondary: COLORWAYS.botanical.accentColor },
  },
  {
    id: 'retro',
    name: 'Retro',
    description: 'Glossy slate body with a clicky nautilus set, full-size.',
    selection: {
      caseColor: '#3a4048',
      caseMaterial: 'glossy',
      colorway: 'nautilus',
      switchType: 'clicky',
      layout: 'full',
    },
    preview: { primary: '#3a4048', secondary: COLORWAYS.nautilus.accentColor },
  },
]
