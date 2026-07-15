import type { KeyboardSize } from '../config/keyboard'
import type { KeycapMaterialProps } from './Keycaps'

export interface KeyboardConfig {
  layout: KeyboardSize
  caseColor: string
  plateColor: string
  keycapColor: string
  accentColor: string
  caseRoughness: number
  caseMetalness: number
  keycapMaterial: KeycapMaterialProps
}

/** Temporary M1 defaults; the config store arrives in M2. */
export const DEFAULT_CONFIG: KeyboardConfig = {
  layout: 'tkl',
  caseColor: '#17181c',
  plateColor: '#0d0e11',
  keycapColor: '#dcdae1',
  accentColor: '#ff6b4a',
  caseRoughness: 0.32,
  caseMetalness: 0.7,
  keycapMaterial: { roughness: 0.28, metalness: 0, envMapIntensity: 1.35 },
}
