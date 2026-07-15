import type { KeyboardSize } from '../config/keyboard'
import type { KeycapMaterialProps } from './Keycaps'

export interface KeyboardConfig {
  layout: KeyboardSize
  caseColor: string
  plateColor: string
  keycapColor: string
  accentColor: string
  /** Emissive colour of the switch-accent strip, from the selected switch type. */
  switchAccentColor: string
  caseRoughness: number
  caseMetalness: number
  caseClearcoat: number
  caseClearcoatRoughness: number
  keycapMaterial: KeycapMaterialProps
}

/**
 * Fallback defaults used when a `<Keyboard>` is rendered without a config
 * (e.g. tests). In the running app the store is the source of truth and its
 * initial state maps to an equivalent config via `deriveKeyboardConfig`.
 */
export const DEFAULT_CONFIG: KeyboardConfig = {
  layout: 'tkl',
  caseColor: '#17181c',
  plateColor: '#0d0e11',
  keycapColor: '#dcdae1',
  accentColor: '#ff6b4a',
  switchAccentColor: '#e2444b',
  caseRoughness: 0.32,
  caseMetalness: 0.7,
  caseClearcoat: 0.6,
  caseClearcoatRoughness: 0.35,
  keycapMaterial: { roughness: 0.28, metalness: 0, envMapIntensity: 1.35 },
}
