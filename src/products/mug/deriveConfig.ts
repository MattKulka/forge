/**
 * The mug's id → render-params mapping: the single place the primitive selection
 * slices become the concrete {@link MugConfig} the {@link MugModel} renders. Kept
 * free of any store/registry import so it sits at the leaf of the module graph.
 */

import { MUG_GLAZES, type MugHandleId, type MugSelection, type MugSizeId } from './options'

/** The concrete, render-ready mug parameters. Colours + scalars are eased; size/handle snap. */
export interface MugConfig {
  bodyColor: string
  interiorColor: string
  roughness: number
  metalness: number
  clearcoat: number
  clearcoatRoughness: number
  /** Discrete geometry field — not eased. */
  size: MugSizeId
  /** Discrete geometry field — not eased. */
  handle: MugHandleId
}

/**
 * Map the primitive mug selection to the concrete {@link MugConfig}. Pure function
 * of the individual fields so callers can memoise on exactly these inputs.
 */
export function deriveMugConfig(input: {
  bodyColor: string
  interiorColor: string
  glaze: MugSelection['glaze']
  size: MugSizeId
  handle: MugHandleId
}): MugConfig {
  const glaze = MUG_GLAZES[input.glaze]
  return {
    bodyColor: input.bodyColor,
    interiorColor: input.interiorColor,
    roughness: glaze.roughness,
    metalness: glaze.metalness,
    clearcoat: glaze.clearcoat,
    clearcoatRoughness: glaze.clearcoatRoughness,
    size: input.size,
    handle: input.handle,
  }
}
