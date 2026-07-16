/**
 * Coffee-mug option catalogue.
 *
 * Mirrors the keyboard's catalogue shape: every selectable option lives here as
 * typed `const` data so the pricing engine, the derive/model layer and the
 * data-driven UI all read from one source of truth. Each option carries a
 * `priceDelta` (added to {@link BASE_PRICE_MUG}); {@link MUG_DEFAULT} is composed of
 * zero-delta options so it equals the base price.
 */

// --- Glazes ------------------------------------------------------------------

export type MugGlazeId = 'matte' | 'glossy' | 'metallic'

/** PBR parameters for a ceramic glaze, chosen to read very differently under the studio softboxes. */
export interface MugGlaze {
  id: MugGlazeId
  name: string
  description: string
  /** Surface micro-roughness (0 = mirror, 1 = fully diffuse). */
  roughness: number
  /** Dielectric ↔ conductor blend (0 = ceramic, 1 = raw metal lustre). */
  metalness: number
  /** Clear kiln-fired glaze layer (glossy/metallic). */
  clearcoat: number
  clearcoatRoughness: number
  priceDelta: number
}

/**
 * Three ceramic finishes: matte scatters light like unglazed stoneware, glossy
 * adds a wet clear-glaze highlight, and metallic fires to a soft lustre sheen.
 */
export const MUG_GLAZES: Record<MugGlazeId, MugGlaze> = {
  matte: {
    id: 'matte',
    name: 'Matte ceramic',
    description: 'Soft, stone-like',
    roughness: 0.82,
    metalness: 0.0,
    clearcoat: 0.0,
    clearcoatRoughness: 1.0,
    priceDelta: 0,
  },
  glossy: {
    id: 'glossy',
    name: 'Glossy glaze',
    description: 'Wet, kiln-fired',
    roughness: 0.1,
    metalness: 0.0,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    priceDelta: 6,
  },
  metallic: {
    id: 'metallic',
    name: 'Metallic',
    description: 'Lustre sheen',
    roughness: 0.28,
    metalness: 0.92,
    clearcoat: 0.6,
    clearcoatRoughness: 0.18,
    priceDelta: 12,
  },
}

export const MUG_GLAZE_LIST: readonly MugGlaze[] = [
  MUG_GLAZES.matte,
  MUG_GLAZES.glossy,
  MUG_GLAZES.metallic,
]

// --- Sizes -------------------------------------------------------------------

export type MugSizeId = 'small' | 'medium' | 'large'

/** A mug size; the scale factors drive the 3D geometry (medium = 1.0 baseline). */
export interface MugSize {
  id: MugSizeId
  name: string
  /** Vertical scale applied to the mug body. */
  heightScale: number
  /** Radial scale applied to the mug body. */
  radiusScale: number
  priceDelta: number
}

/** Medium is the zero-delta baseline; small saves clay, large adds it. */
export const MUG_SIZES: Record<MugSizeId, MugSize> = {
  small: { id: 'small', name: 'Small', heightScale: 0.82, radiusScale: 0.88, priceDelta: -3 },
  medium: { id: 'medium', name: 'Medium', heightScale: 1.0, radiusScale: 1.0, priceDelta: 0 },
  large: { id: 'large', name: 'Large', heightScale: 1.18, radiusScale: 1.12, priceDelta: 5 },
}

export const MUG_SIZE_LIST: readonly MugSize[] = [
  MUG_SIZES.small,
  MUG_SIZES.medium,
  MUG_SIZES.large,
]

// --- Handles -----------------------------------------------------------------

export type MugHandleId = 'loop' | 'd' | 'none'

export interface MugHandle {
  id: MugHandleId
  name: string
  priceDelta: number
}

/** Loop is the zero-delta baseline; the squarer D costs a touch more, none is cheaper. */
export const MUG_HANDLES: Record<MugHandleId, MugHandle> = {
  loop: { id: 'loop', name: 'Loop', priceDelta: 0 },
  d: { id: 'd', name: 'D-handle', priceDelta: 2 },
  none: { id: 'none', name: 'None', priceDelta: -4 },
}

export const MUG_HANDLE_LIST: readonly MugHandle[] = [
  MUG_HANDLES.loop,
  MUG_HANDLES.d,
  MUG_HANDLES.none,
]

// --- Body / interior colour swatches ----------------------------------------

export interface MugColorPreset {
  name: string
  color: string
}

/** Curated body swatches; the custom colour picker can still pick anything. */
export const MUG_BODY_PRESETS: readonly MugColorPreset[] = [
  { name: 'Porcelain', color: '#f2ede4' },
  { name: 'Charcoal', color: '#2b2b30' },
  { name: 'Espresso', color: '#3a2318' },
  { name: 'Sage', color: '#7d8b6a' },
  { name: 'Cobalt', color: '#2f4f8f' },
  { name: 'Terracotta', color: '#b5623f' },
]

/** Curated interior swatches (glaze pooling reads well against the body colour). */
export const MUG_INTERIOR_PRESETS: readonly MugColorPreset[] = [
  { name: 'Cream', color: '#f4efe6' },
  { name: 'White', color: '#fbfbf9' },
  { name: 'Sand', color: '#e2d7c2' },
  { name: 'Slate', color: '#3c4048' },
  { name: 'Cobalt', color: '#2f4f8f' },
]

// --- Selection + baseline ----------------------------------------------------

/** A complete, id-referenced mug selection (the pricing + model input). */
export interface MugSelection {
  bodyColor: string
  glaze: MugGlazeId
  size: MugSizeId
  handle: MugHandleId
  interiorColor: string
}

/** Starting price of a mug build before any option deltas. */
export const BASE_PRICE_MUG = 24

/**
 * The default selection and pricing baseline. Every referenced option has a zero
 * `priceDelta`, so `priceMug(MUG_DEFAULT) === BASE_PRICE_MUG`.
 */
export const MUG_DEFAULT: MugSelection = {
  bodyColor: '#f2ede4',
  glaze: 'matte',
  size: 'medium',
  handle: 'loop',
  interiorColor: '#f4efe6',
}
