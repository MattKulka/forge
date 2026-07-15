import { useMemo } from 'react'
import { Case } from './Case'
import { CASE_BOTTOM_Y } from './caseGeometry'
import { Keycaps } from './Keycaps'
import { SwitchAccent } from './SwitchAccent'
import { DEFAULT_CONFIG, type KeyboardConfig } from './keyboardConfig'

/** World-space scale applied to the unit-space keyboard so it frames nicely. */
const WORLD_SCALE = 0.22

export interface KeyboardProps {
  config?: Partial<KeyboardConfig>
}

/** The assembled keyboard: recessed case + instanced keycaps, resting on y = 0. */
export function Keyboard({ config }: KeyboardProps) {
  const merged = useMemo(() => ({ ...DEFAULT_CONFIG, ...config }), [config])

  return (
    <group scale={WORLD_SCALE} position={[0, -CASE_BOTTOM_Y * WORLD_SCALE, 0]}>
      <Case
        layout={merged.layout}
        color={merged.caseColor}
        plateColor={merged.plateColor}
        roughness={merged.caseRoughness}
        metalness={merged.caseMetalness}
        clearcoat={merged.caseClearcoat}
        clearcoatRoughness={merged.caseClearcoatRoughness}
        envMapIntensity={merged.keycapMaterial.envMapIntensity}
      />
      <Keycaps
        layout={merged.layout}
        baseColor={merged.keycapColor}
        accentColor={merged.accentColor}
        material={merged.keycapMaterial}
      />
      <SwitchAccent layout={merged.layout} color={merged.switchAccentColor} />
    </group>
  )
}
