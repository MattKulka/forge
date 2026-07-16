import type { KeyboardConfig } from './keyboardConfig'
import { useEasedConfig, type ColorKey, type ScalarKey } from './useEasedConfig'

/** The colour fields eased channel-by-channel. */
const COLOR_KEYS = [
  'caseColor',
  'plateColor',
  'keycapColor',
  'accentColor',
  'switchAccentColor',
] as const satisfies readonly ColorKey<KeyboardConfig>[]

/** The scalar PBR fields eased numerically. */
const SCALAR_KEYS = [
  'caseRoughness',
  'caseMetalness',
  'caseClearcoat',
  'caseClearcoatRoughness',
] as const satisfies readonly ScalarKey<KeyboardConfig>[]

/**
 * Eases a target {@link KeyboardConfig} so that colour and material changes
 * (e.g. from applying a preset) melt smoothly into place rather than snapping.
 * The **layout** is not eased — geometry swaps instantly (there is no meaningful
 * in-between board size), but every colour and PBR scalar damps toward the target
 * each frame. Under `prefers-reduced-motion` the target is passed through
 * unchanged (instant swap).
 *
 * A thin wrapper over the product-agnostic {@link useEasedConfig}, pinning the
 * keyboard's colour/scalar field sets. `keycapMaterial` (an object) is a
 * pass-through field, so it snaps with the layout.
 */
export function useEasedKeyboardConfig(
  target: KeyboardConfig,
  reducedMotion: boolean,
): KeyboardConfig {
  return useEasedConfig(target, COLOR_KEYS, SCALAR_KEYS, reducedMotion)
}
