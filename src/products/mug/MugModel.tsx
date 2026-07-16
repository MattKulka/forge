import { useEffect, useMemo } from 'react'
import { DoubleSide, LatheGeometry, TubeGeometry } from 'three'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { useEasedConfig, type ColorKey, type ScalarKey } from '../../three/useEasedConfig'
import { deriveMugConfig, type MugConfig } from './deriveConfig'
import {
  buildHandleCurve,
  buildInnerProfile,
  buildOuterProfile,
  handleTubeRadius,
} from './mugGeometry'
import type { MugSelection } from './options'

/** Radial segments for the revolved body — high enough to read as smooth ceramic. */
const LATHE_SEGMENTS = 96
/** Tube segments along the handle sweep. */
const HANDLE_TUBULAR_SEGMENTS = 80
const HANDLE_RADIAL_SEGMENTS = 20
/** Environment reflection strength — gives the glaze its premium studio sheen. */
const ENV_MAP_INTENSITY = 1.25

/** Colour fields eased channel-by-channel (body + interior). */
const COLOR_KEYS = ['bodyColor', 'interiorColor'] as const satisfies readonly ColorKey<MugConfig>[]
/** Scalar PBR fields eased numerically (the glaze). */
const SCALAR_KEYS = [
  'roughness',
  'metalness',
  'clearcoat',
  'clearcoatRoughness',
] as const satisfies readonly ScalarKey<MugConfig>[]

/**
 * The coffee mug's 3D model. Derives the concrete {@link MugConfig} from the
 * current {@link MugSelection} and eases the body/interior colours + glaze scalars
 * into place each frame (via the shared {@link useEasedConfig}) so preset and
 * option swaps melt rather than snap. Size and handle are discrete geometry swaps
 * — the lathe/tube geometries are memoised per size/handle and rebuilt only on a
 * real change; `prefers-reduced-motion` passes the target through unchanged.
 *
 * The body is two revolved shells (a body-coloured exterior + rim and an
 * interior-coloured cavity, so the hollow inside shows its own colour from above)
 * plus a swept-tube handle. All rest on y = 0 and cast/receive shadows.
 */
export function MugModel({ selection }: { selection: MugSelection }) {
  const reducedMotion = useReducedMotion()

  // Memoised on the individual selection fields so the eased hook only re-arms
  // when a field actually changes (mirrors the keyboard model's approach).
  const target = useMemo(
    () =>
      deriveMugConfig({
        bodyColor: selection.bodyColor,
        interiorColor: selection.interiorColor,
        glaze: selection.glaze,
        size: selection.size,
        handle: selection.handle,
      }),
    [
      selection.bodyColor,
      selection.interiorColor,
      selection.glaze,
      selection.size,
      selection.handle,
    ],
  )

  const config = useEasedConfig(target, COLOR_KEYS, SCALAR_KEYS, reducedMotion)
  const { size, handle } = config

  // Geometry is rebuilt only when the size (profiles) or handle changes; each
  // is disposed when replaced or on unmount so nothing leaks across swaps.
  const outerGeometry = useMemo(() => new LatheGeometry(buildOuterProfile(size), LATHE_SEGMENTS), [size])
  const innerGeometry = useMemo(() => new LatheGeometry(buildInnerProfile(size), LATHE_SEGMENTS), [size])
  const handleGeometry = useMemo(() => {
    const curve = buildHandleCurve(size, handle)
    if (!curve) return null
    return new TubeGeometry(
      curve,
      HANDLE_TUBULAR_SEGMENTS,
      handleTubeRadius(size),
      HANDLE_RADIAL_SEGMENTS,
      false,
    )
  }, [size, handle])

  useEffect(() => () => outerGeometry.dispose(), [outerGeometry])
  useEffect(() => () => innerGeometry.dispose(), [innerGeometry])
  useEffect(() => () => handleGeometry?.dispose(), [handleGeometry])

  return (
    <group>
      {/* Exterior shell + rim (body colour). DoubleSide keeps the revolved shell
          lit correctly whichever way its lathe normals fall. */}
      <mesh geometry={outerGeometry} castShadow receiveShadow>
        <meshPhysicalMaterial
          color={config.bodyColor}
          roughness={config.roughness}
          metalness={config.metalness}
          clearcoat={config.clearcoat}
          clearcoatRoughness={config.clearcoatRoughness}
          envMapIntensity={ENV_MAP_INTENSITY}
          side={DoubleSide}
        />
      </mesh>

      {/* Interior cavity (interior colour), visible from above. */}
      <mesh geometry={innerGeometry} castShadow receiveShadow>
        <meshPhysicalMaterial
          color={config.interiorColor}
          roughness={config.roughness}
          metalness={config.metalness}
          clearcoat={config.clearcoat}
          clearcoatRoughness={config.clearcoatRoughness}
          envMapIntensity={ENV_MAP_INTENSITY}
          side={DoubleSide}
        />
      </mesh>

      {/* Handle (body colour), same glaze. Absent for the `none` variant. */}
      {handleGeometry && (
        <mesh geometry={handleGeometry} castShadow receiveShadow>
          <meshPhysicalMaterial
            color={config.bodyColor}
            roughness={config.roughness}
            metalness={config.metalness}
            clearcoat={config.clearcoat}
            clearcoatRoughness={config.clearcoatRoughness}
            envMapIntensity={ENV_MAP_INTENSITY}
          />
        </mesh>
      )}
    </group>
  )
}
