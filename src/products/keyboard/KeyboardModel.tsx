import { useMemo } from 'react'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import type { ConfigSelection } from '../../config/options'
import { Keyboard } from '../../three/Keyboard'
import { useEasedKeyboardConfig } from '../../three/useEasedKeyboardConfig'
import { deriveKeyboardConfig } from './deriveConfig'

/**
 * The keyboard product's 3D model. Derives the concrete {@link KeyboardConfig}
 * from the current keyboard {@link ConfigSelection} (via the single-source
 * {@link deriveKeyboardConfig} mapping) and eases colour/material changes into
 * place each frame, so preset swaps melt rather than snap. Geometry (layout) still
 * swaps instantly; `prefers-reduced-motion` passes the target through unchanged.
 *
 * This owns the eased-subscription behaviour that previously lived in the scene's
 * `ConfiguredKeyboard`, so the keyboard renders identically after the refactor.
 */
export function KeyboardModel({ selection }: { selection: ConfigSelection }) {
  const reducedMotion = useReducedMotion()

  // Memoised on the individual selection fields so the eased hook only re-arms
  // when a field actually changes (a new selection object with equal fields
  // preserves the target's identity, mirroring the old `useShallow` behaviour).
  const target = useMemo(
    () =>
      deriveKeyboardConfig({
        caseColor: selection.caseColor,
        caseMaterialId: selection.caseMaterial,
        colorwayId: selection.colorway,
        switchTypeId: selection.switchType,
        layout: selection.layout,
      }),
    [
      selection.caseColor,
      selection.caseMaterial,
      selection.colorway,
      selection.switchType,
      selection.layout,
    ],
  )

  const config = useEasedKeyboardConfig(target, reducedMotion)
  return <Keyboard config={config} />
}
