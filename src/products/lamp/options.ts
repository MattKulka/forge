/**
 * Desk-lamp option catalogue — Forge v2's third product and its lighting showcase.
 *
 * Mirrors the keyboard/mug catalogues: every selectable option lives here as typed
 * `const` data so the pricing engine, the derive/model layer and the data-driven UI
 * all read from one source of truth. Each option carries a `priceDelta` (added to
 * {@link BASE_PRICE_LAMP}); {@link LAMP_DEFAULT} is composed of zero-delta options so
 * it equals the base price.
 *
 * The warmth colours and the `on` toggle are deliberately $0 deltas: the lamp's
 * lighting is the free "wow", while the physical build (finish + posture) is what
 * carries cost.
 */

// --- Body finishes -----------------------------------------------------------

export type LampFinishId = 'matte' | 'brushed' | 'black'

/** PBR parameters + base body colour for a lamp finish, chosen to read distinctly under the studio softboxes. */
export interface LampFinish {
  id: LampFinishId
  name: string
  description: string
  /** Base body colour of the metalwork. */
  color: string
  /** Surface micro-roughness (0 = mirror, 1 = fully diffuse). */
  roughness: number
  /** Dielectric ↔ conductor blend (0 = painted, 1 = raw metal). */
  metalness: number
  /** Clear lacquer layer. */
  clearcoat: number
  clearcoatRoughness: number
  priceDelta: number
}

/**
 * Three finishes: matte is a soft powder-coated warm grey (the zero-delta
 * baseline), brushed is a satin aluminium with real metallic lustre, and black is
 * a deep lacquered charcoal with a wet clearcoat.
 */
export const LAMP_FINISHES: Record<LampFinishId, LampFinish> = {
  matte: {
    id: 'matte',
    name: 'Matte',
    description: 'Powder-coated, soft',
    color: '#c9c6bf',
    roughness: 0.68,
    metalness: 0.15,
    clearcoat: 0.0,
    clearcoatRoughness: 1.0,
    priceDelta: 0,
  },
  brushed: {
    id: 'brushed',
    name: 'Brushed',
    description: 'Satin aluminium',
    color: '#c3c6ca',
    roughness: 0.34,
    metalness: 0.95,
    clearcoat: 0.35,
    clearcoatRoughness: 0.35,
    priceDelta: 18,
  },
  black: {
    id: 'black',
    name: 'Black',
    description: 'Lacquered charcoal',
    color: '#1c1d20',
    roughness: 0.3,
    metalness: 0.55,
    clearcoat: 0.7,
    clearcoatRoughness: 0.15,
    priceDelta: 10,
  },
}

export const LAMP_FINISH_LIST: readonly LampFinish[] = [
  LAMP_FINISHES.matte,
  LAMP_FINISHES.brushed,
  LAMP_FINISHES.black,
]

// --- Warmths (bulb / light colour) -------------------------------------------

export type LampWarmthId = 'warm' | 'neutral' | 'cool'

/** A colour temperature: the emissive bulb colour and the point-light colour. */
export interface LampWarmth {
  id: LampWarmthId
  name: string
  /** Emissive bulb + point-light colour hex. */
  color: string
  priceDelta: number
}

/**
 * Three colour temperatures, exaggerated a touch so the cast light reads
 * unmistakably different: warm amber (~2400K), a soft near-white neutral, and a
 * cool blue-white (~6500K). All free — the light is the showcase.
 */
export const LAMP_WARMTHS: Record<LampWarmthId, LampWarmth> = {
  warm: { id: 'warm', name: 'Warm', color: '#ff8a33', priceDelta: 0 },
  neutral: { id: 'neutral', name: 'Neutral', color: '#ffe9cc', priceDelta: 0 },
  cool: { id: 'cool', name: 'Cool', color: '#9ec2ff', priceDelta: 0 },
}

export const LAMP_WARMTH_LIST: readonly LampWarmth[] = [
  LAMP_WARMTHS.warm,
  LAMP_WARMTHS.neutral,
  LAMP_WARMTHS.cool,
]

// --- Postures (arm articulation) ---------------------------------------------

export type LampPostureId = 'upright' | 'reading' | 'relaxed'

/**
 * A pose for the two-segment arm. The three angles (radians, about the Z axis) are
 * the relative rotations of the lower arm, the elbow and the head; together they
 * give each posture a distinct, readable silhouette. Positive angles lean the arm
 * toward −X (the open left half of the canvas, away from the config panel).
 */
export interface LampPosture {
  id: LampPostureId
  name: string
  /** Lower-arm rotation at the base joint. */
  armAngle: number
  /** Upper-arm rotation at the elbow joint (relative to the lower arm). */
  elbowAngle: number
  /** Head/shade rotation at the wrist joint (relative to the upper arm). */
  headAngle: number
  priceDelta: number
}

/**
 * Upright stands tall with the shade aimed straight down (zero-delta baseline);
 * reading leans the whole arm forward and drops the shade over the desk; relaxed
 * reclines the arm back with the shade tipped up for ambient wash. The two
 * articulated poses carry a small posture delta (more linkage travel).
 */
export const LAMP_POSTURES: Record<LampPostureId, LampPosture> = {
  upright: {
    id: 'upright',
    name: 'Upright',
    armAngle: 0.16,
    elbowAngle: 0.32,
    headAngle: -0.42,
    priceDelta: 0,
  },
  reading: {
    id: 'reading',
    name: 'Reading',
    armAngle: 0.66,
    elbowAngle: 0.6,
    headAngle: -0.72,
    priceDelta: 9,
  },
  relaxed: {
    id: 'relaxed',
    name: 'Relaxed',
    armAngle: -0.32,
    elbowAngle: 0.12,
    headAngle: -0.05,
    priceDelta: 12,
  },
}

export const LAMP_POSTURE_LIST: readonly LampPosture[] = [
  LAMP_POSTURES.upright,
  LAMP_POSTURES.reading,
  LAMP_POSTURES.relaxed,
]

// --- Shade colour swatches ---------------------------------------------------

export interface LampColorPreset {
  name: string
  color: string
}

/** Curated shade swatches; the custom colour picker can still pick anything. */
export const LAMP_SHADE_PRESETS: readonly LampColorPreset[] = [
  { name: 'Bone', color: '#efe9dd' },
  { name: 'Brass', color: '#c8a367' },
  { name: 'Sage', color: '#8a9a7b' },
  { name: 'Oxblood', color: '#7a2f2a' },
  { name: 'Navy', color: '#2c3a5c' },
  { name: 'Graphite', color: '#33343a' },
]

// --- Selection + baseline ----------------------------------------------------

/** A complete, id-referenced lamp selection (the pricing + model input). */
export interface LampSelection {
  bodyFinish: LampFinishId
  shadeColor: string
  warmth: LampWarmthId
  /** Whether the bulb is lit — the live lighting showcase. */
  on: boolean
  posture: LampPostureId
}

/** Starting price of a lamp build before any option deltas. */
export const BASE_PRICE_LAMP = 89

/**
 * The default selection and pricing baseline. Every referenced option that carries
 * a delta is a zero-delta option (matte finish, upright posture), so
 * `priceLamp(LAMP_DEFAULT) === BASE_PRICE_LAMP`. The light starts **on** so the
 * showcase greets you glowing.
 */
export const LAMP_DEFAULT: LampSelection = {
  bodyFinish: 'matte',
  shadeColor: '#efe9dd',
  warmth: 'neutral',
  on: true,
  posture: 'upright',
}
