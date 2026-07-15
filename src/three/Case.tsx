import { useMemo } from 'react'
import { RoundedBox } from '@react-three/drei'
import { getLayoutBounds, type KeyboardSize } from '../config/keyboard'

/** Margin (key units) from the outer key extents to the inner plate edge. */
const PLATE_MARGIN = 0.35
/** Extra bezel (key units) from the inner plate edge to the outer case edge. */
const BEZEL = 0.7
/** Height of the outer case body. */
export const CASE_HEIGHT = 1.0
/** Top surface of the outer bezel (keys protrude above this). */
export const CASE_TOP_Y = 0.28
/** Unit-space y of the case bottom; used to rest the assembly on y = 0. */
export const CASE_BOTTOM_Y = CASE_TOP_Y - CASE_HEIGHT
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
  const { outer, inner } = useMemo(() => {
    const bounds = getLayoutBounds(layout)
    const plateW = bounds.width + PLATE_MARGIN * 2
    const plateD = bounds.depth + PLATE_MARGIN * 2
    return {
      outer: { w: plateW + BEZEL * 2, d: plateD + BEZEL * 2 },
      inner: { w: plateW, d: plateD },
    }
  }, [layout])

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
