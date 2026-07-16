/**
 * The lamp's id → render-params mapping: the single place the primitive selection
 * slices become the concrete {@link LampConfig} the {@link LampModel} renders. Kept
 * free of any store/registry import so it sits at the leaf of the module graph.
 *
 * Every field here is either a colour or a scalar, so the whole config is eased by
 * the shared {@link useEasedConfig}: finish/shade/warmth colours melt, the arm
 * angles tween into the new posture, and the bulb emissive + point-light intensity
 * fade the light on and off rather than snapping.
 */

import {
  LAMP_FINISHES,
  LAMP_POSTURES,
  LAMP_WARMTHS,
  type LampFinishId,
  type LampPostureId,
  type LampWarmthId,
} from './options'

/** Emissive intensity of the bulb when lit (`toneMapped={false}`, so it reads true). */
export const BULB_EMISSIVE_ON = 3.4
/** Point-light intensity when lit — lights the base/arm and adds a real cast without blowing out the studio. */
export const POINT_LIGHT_ON = 28
/** Emissive intensity of the shade when lit — the whole shade glows like a lit lampshade. */
export const SHADE_GLOW_ON = 1.0
/**
 * Opacity of the additive "light pool" decal on the floor when lit. The studio
 * floor is near-black, so a real point light alone can't paint a visible pool;
 * this additive warmth disc guarantees the signature pool of light without
 * touching the shared floor material or over-driving the point light.
 */
export const POOL_STRENGTH_ON = 0.9

/** The concrete, render-ready lamp parameters. Every field is eased (colour or scalar). */
export interface LampConfig {
  bodyColor: string
  shadeColor: string
  warmthColor: string
  roughness: number
  metalness: number
  clearcoat: number
  clearcoatRoughness: number
  /** Bulb emissive intensity — 0 when off, {@link BULB_EMISSIVE_ON} when on. */
  emissiveIntensity: number
  /** Point-light intensity — 0 when off, {@link POINT_LIGHT_ON} when on. */
  lightIntensity: number
  /** Shade emissive glow — 0 when off, {@link SHADE_GLOW_ON} when on. */
  shadeGlow: number
  /** Floor light-pool opacity — 0 when off, {@link POOL_STRENGTH_ON} when on. */
  poolStrength: number
  /** Lower-arm rotation (radians, about Z). Eased so postures re-pose smoothly. */
  armAngle: number
  /** Elbow rotation (radians, relative). */
  elbowAngle: number
  /** Head/wrist rotation (radians, relative). */
  headAngle: number
}

/**
 * Map the primitive lamp selection to the concrete {@link LampConfig}. Pure function
 * of the individual fields so callers can memoise on exactly these inputs. The
 * `on` boolean is folded into the emissive / light / glow scalars here, so the
 * model only ever reads numbers (which the eased hook can fade).
 */
export function deriveLampConfig(input: {
  bodyFinish: LampFinishId
  shadeColor: string
  warmth: LampWarmthId
  on: boolean
  posture: LampPostureId
}): LampConfig {
  const finish = LAMP_FINISHES[input.bodyFinish]
  const warmth = LAMP_WARMTHS[input.warmth]
  const posture = LAMP_POSTURES[input.posture]

  return {
    bodyColor: finish.color,
    shadeColor: input.shadeColor,
    warmthColor: warmth.color,
    roughness: finish.roughness,
    metalness: finish.metalness,
    clearcoat: finish.clearcoat,
    clearcoatRoughness: finish.clearcoatRoughness,
    emissiveIntensity: input.on ? BULB_EMISSIVE_ON : 0,
    lightIntensity: input.on ? POINT_LIGHT_ON : 0,
    shadeGlow: input.on ? SHADE_GLOW_ON : 0,
    poolStrength: input.on ? POOL_STRENGTH_ON : 0,
    armAngle: posture.armAngle,
    elbowAngle: posture.elbowAngle,
    headAngle: posture.headAngle,
  }
}
