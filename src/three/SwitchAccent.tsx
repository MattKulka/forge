import { useMemo } from 'react'
import { RoundedBox } from '@react-three/drei'
import type { KeyboardSize } from '../config/keyboard'
import { CASE_TOP_Y, getCaseFootprint } from './caseGeometry'

/** How far the strip is inset from the outer edges of the front bezel. */
const EDGE_INSET = 0.28
/** Cross-section of the strip (key units). */
const STRIP_HEIGHT = 0.07
const STRIP_DEPTH = 0.16

export interface SwitchAccentProps {
  layout: KeyboardSize
  /** Emissive colour, from the selected switch type's `accentColor`. */
  color: string
}

/**
 * A slim emissive light bar recessed into the front bezel of the case, glowing
 * in the selected switch type's signature colour. `toneMapped={false}` keeps the
 * colour true (reads as an emitter, not a lit surface) so the switch choice is
 * unmistakable, while the thin profile keeps it premium rather than gaudy. It is
 * sized from the shared {@link getCaseFootprint} so it tracks layout changes.
 */
export function SwitchAccent({ layout, color }: SwitchAccentProps) {
  const { outer, inner } = useMemo(() => getCaseFootprint(layout), [layout])

  // Sit in the front bezel: centred between the plate's front edge and the
  // outer front edge, spanning the plate width less a small inset each side.
  const width = Math.max(inner.w - EDGE_INSET * 2, 0.5)
  const z = (inner.d / 2 + outer.d / 2) / 2
  const y = CASE_TOP_Y - STRIP_HEIGHT / 2

  return (
    <RoundedBox
      args={[width, STRIP_HEIGHT, STRIP_DEPTH]}
      radius={STRIP_HEIGHT / 2}
      smoothness={3}
      position={[0, y, z]}
    >
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={1.7}
        roughness={0.4}
        metalness={0}
        toneMapped={false}
      />
    </RoundedBox>
  )
}
