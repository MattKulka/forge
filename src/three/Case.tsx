import { useMemo } from 'react'
import { RoundedBox } from '@react-three/drei'
import type { KeyboardSize } from '../config/keyboard'
import { CASE_HEIGHT, CASE_TOP_Y, getCaseFootprint } from './caseGeometry'

/** Height of the recessed inner plate the keys sit on. */
const PLATE_HEIGHT = 0.32

export interface CaseProps {
  layout: KeyboardSize
  color: string
  plateColor?: string
  roughness?: number
  metalness?: number
  clearcoat?: number
  clearcoatRoughness?: number
  envMapIntensity?: number
}

/**
 * The keyboard chassis: a beveled outer shell with a recessed inner plate that
 * the keycaps sit in, sized to enclose the current layout's footprint.
 */
export function Case({
  layout,
  color,
  plateColor,
  roughness = 0.4,
  metalness = 0.6,
  clearcoat = 0.6,
  clearcoatRoughness = 0.35,
  envMapIntensity = 1,
}: CaseProps) {
  const { outer, inner } = useMemo(() => getCaseFootprint(layout), [layout])

  const outerCenterY = CASE_TOP_Y - CASE_HEIGHT / 2
  const plateCenterY = -PLATE_HEIGHT / 2 // inner plate top sits at y = 0

  return (
    <group>
      <RoundedBox
        args={[outer.w, CASE_HEIGHT, outer.d]}
        radius={0.18}
        smoothness={4}
        bevelSegments={4}
        creaseAngle={0.5}
        position={[0, outerCenterY, 0]}
        castShadow
        receiveShadow
      >
        <meshPhysicalMaterial
          color={color}
          roughness={roughness}
          metalness={metalness}
          clearcoat={clearcoat}
          clearcoatRoughness={clearcoatRoughness}
          envMapIntensity={envMapIntensity}
        />
      </RoundedBox>

      <RoundedBox
        args={[inner.w, PLATE_HEIGHT, inner.d]}
        radius={0.08}
        smoothness={4}
        bevelSegments={3}
        creaseAngle={0.5}
        position={[0, plateCenterY, 0]}
        receiveShadow
      >
        <meshPhysicalMaterial
          color={plateColor ?? color}
          roughness={Math.min(roughness + 0.2, 1)}
          metalness={metalness}
          envMapIntensity={envMapIntensity}
        />
      </RoundedBox>
    </group>
  )
}
