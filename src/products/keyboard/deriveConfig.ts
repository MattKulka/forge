/**
 * The keyboard's id → render-params mapping: the single place the primitive
 * selection slices become the concrete {@link KeyboardConfig} the `<Keyboard>`
 * renders. Kept free of any store/registry import so it sits at the leaf of the
 * module graph (the store re-exports it, and `KeyboardModel` imports it, without
 * forming an import cycle).
 */

import type { KeyboardSize } from '../../config/keyboard'
import {
  CASE_MATERIALS,
  COLORWAYS,
  SWITCH_TYPES,
  type CaseMaterialId,
  type ColorwayId,
  type SwitchTypeId,
} from '../../config/options'
import { DEFAULT_CONFIG, type KeyboardConfig } from '../../three/keyboardConfig'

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
 * Map the primitive keyboard selection slices to the concrete {@link KeyboardConfig}.
 * Pure function of the individual fields so callers can memoise on exactly these
 * inputs.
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
