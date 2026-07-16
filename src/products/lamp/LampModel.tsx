import { useEffect, useMemo } from 'react'
import {
  AdditiveBlending,
  CanvasTexture,
  CircleGeometry,
  CylinderGeometry,
  DoubleSide,
  LatheGeometry,
  SphereGeometry,
} from 'three'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { useEasedConfig, type ColorKey, type ScalarKey } from '../../three/useEasedConfig'
import { deriveLampConfig, type LampConfig } from './deriveConfig'
import { LAMP, buildBaseProfile } from './lampGeometry'
import type { LampSelection } from './options'

/** Radial segments for the revolved base — high enough to read as smooth turned metal. */
const LATHE_SEGMENTS = 80
/** Environment reflection strength — gives the metalwork its studio sheen. */
const ENV_MAP_INTENSITY = 1.15
/** Point-light falloff: physically-correct inverse-square, capped so it can't wash the whole studio. */
const LIGHT_DECAY = 2
const LIGHT_DISTANCE = 9

/** Colour fields eased channel-by-channel (metalwork, shade, warmth/bulb light). */
const COLOR_KEYS = [
  'bodyColor',
  'shadeColor',
  'warmthColor',
] as const satisfies readonly ColorKey<LampConfig>[]
/**
 * Scalar fields eased numerically: the finish PBR params, the on/off light scalars
 * (so the light fades in/out) and the three posture angles (so postures re-pose
 * smoothly rather than snapping).
 */
const SCALAR_KEYS = [
  'roughness',
  'metalness',
  'clearcoat',
  'clearcoatRoughness',
  'emissiveIntensity',
  'lightIntensity',
  'shadeGlow',
  'poolStrength',
  'armAngle',
  'elbowAngle',
  'headAngle',
] as const satisfies readonly ScalarKey<LampConfig>[]

/** Local Y of the shade's centre (its narrow top hangs at the wrist, y = 0). */
const SHADE_CENTER_Y = -LAMP.shadeHeight / 2
/** Local Y of the bulb — low in the cone so it peeks at the open rim and reads as a glowing bulb. */
const BULB_Y = -LAMP.shadeHeight * 0.72
/** Local Y of the point light — at the opening, so it spills out the open bottom onto the base + floor. */
const LIGHT_Y = -LAMP.shadeHeight * 0.78
/** Radius of the additive floor light-pool decal, and its centre offset toward the lamp's lean. */
const POOL_RADIUS = 1.25
const POOL_X = -0.1

/**
 * The desk lamp's 3D model — Forge's lighting showcase. Derives the concrete
 * {@link LampConfig} from the current {@link LampSelection} and eases every field
 * via the shared {@link useEasedConfig}: metalwork/shade/warmth colours melt, the
 * finish scalars settle, the arm re-poses smoothly between postures, and the bulb
 * emissive + point-light intensity **fade the light on and off** rather than
 * snapping. `prefers-reduced-motion` passes the target through unchanged (instant).
 *
 * Geometry is selection-independent (postures are transforms, not rebuilds), so it
 * is built once and disposed on unmount. Materials are inline JSX, so R3F updates
 * the eased colours/scalars on the existing material instances in place (no new
 * material per frame). The lamp rests on y = 0, centred, casting/receiving shadows;
 * the arm is a two-segment linkage (base joint → elbow → wrist) whose three group
 * rotations are the eased posture angles.
 */
export function LampModel({ selection }: { selection: LampSelection }) {
  const reducedMotion = useReducedMotion()

  const target = useMemo(
    () =>
      deriveLampConfig({
        bodyFinish: selection.bodyFinish,
        shadeColor: selection.shadeColor,
        warmth: selection.warmth,
        on: selection.on,
        posture: selection.posture,
      }),
    [selection.bodyFinish, selection.shadeColor, selection.warmth, selection.on, selection.posture],
  )

  const config = useEasedConfig(target, COLOR_KEYS, SCALAR_KEYS, reducedMotion)

  // --- Geometry (built once; disposed on unmount) ---------------------------
  const baseGeometry = useMemo(() => new LatheGeometry(buildBaseProfile(), LATHE_SEGMENTS), [])
  const hubGeometry = useMemo(
    () => new CylinderGeometry(LAMP.hubRadius, LAMP.hubRadius * 1.15, LAMP.hubHeight, 40),
    [],
  )
  const lowerArmGeometry = useMemo(
    () => new CylinderGeometry(LAMP.armRadius, LAMP.armRadius, LAMP.lowerArmLength, 24),
    [],
  )
  const upperArmGeometry = useMemo(
    () => new CylinderGeometry(LAMP.armRadius, LAMP.armRadius, LAMP.upperArmLength, 24),
    [],
  )
  const jointGeometry = useMemo(() => new SphereGeometry(LAMP.jointRadius, 24, 20), [])
  const shadeGeometry = useMemo(
    () =>
      new CylinderGeometry(
        LAMP.shadeTopRadius,
        LAMP.shadeBottomRadius,
        LAMP.shadeHeight,
        56,
        1,
        true,
      ),
    [],
  )
  const shadeCapGeometry = useMemo(() => new CircleGeometry(LAMP.shadeTopRadius, 48), [])
  const bulbGeometry = useMemo(() => new SphereGeometry(LAMP.bulbRadius, 28, 20), [])
  const poolGeometry = useMemo(() => new CircleGeometry(POOL_RADIUS, 64), [])

  useEffect(() => {
    const geoms = [
      baseGeometry,
      hubGeometry,
      lowerArmGeometry,
      upperArmGeometry,
      jointGeometry,
      shadeGeometry,
      shadeCapGeometry,
      bulbGeometry,
      poolGeometry,
    ]
    return () => geoms.forEach((g) => g.dispose())
  }, [
    baseGeometry,
    hubGeometry,
    lowerArmGeometry,
    upperArmGeometry,
    jointGeometry,
    shadeGeometry,
    shadeCapGeometry,
    bulbGeometry,
    poolGeometry,
  ])

  // A soft radial-gradient texture (white core → transparent edge) for the additive
  // floor light-pool. Built once on a canvas and disposed on unmount.
  const poolTexture = useMemo(() => {
    const size = 256
    const canvas = document.createElement('canvas')
    canvas.width = size
    canvas.height = size
    const ctx = canvas.getContext('2d')
    if (ctx) {
      const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
      gradient.addColorStop(0, 'rgba(255,255,255,1)')
      gradient.addColorStop(0.45, 'rgba(255,255,255,0.5)')
      gradient.addColorStop(1, 'rgba(255,255,255,0)')
      ctx.fillStyle = gradient
      ctx.fillRect(0, 0, size, size)
    }
    return new CanvasTexture(canvas)
  }, [])

  useEffect(() => () => poolTexture.dispose(), [poolTexture])

  // Materials are inline JSX so R3F reconciles the eased colours/scalars onto the
  // existing material instances in place (no new material per frame, and no
  // mutating a hook-returned value during render). The metalwork parts all share
  // one finish, so its props are gathered once and spread onto each mesh's material.
  const finishMat = {
    color: config.bodyColor,
    roughness: config.roughness,
    metalness: config.metalness,
    clearcoat: config.clearcoat,
    clearcoatRoughness: config.clearcoatRoughness,
    envMapIntensity: ENV_MAP_INTENSITY,
  }

  return (
    <group>
      {/* Additive warm light-pool on the floor, gated by `on`. Sits just above the
          floor plane; additive blending + no depth-write so it only brightens and
          never occludes. `toneMapped={false}` keeps the warmth colour true. */}
      <mesh geometry={poolGeometry} position={[POOL_X, 0.014, 0]} rotation-x={-Math.PI / 2}>
        <meshBasicMaterial
          map={poolTexture}
          color={config.warmthColor}
          transparent
          opacity={config.poolStrength}
          blending={AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>

      {/* Weighted base + mounting hub. */}
      <mesh geometry={baseGeometry} castShadow receiveShadow>
        <meshPhysicalMaterial {...finishMat} />
      </mesh>
      <mesh
        geometry={hubGeometry}
        position={[0, LAMP.baseTopY + LAMP.hubHeight / 2, 0]}
        castShadow
        receiveShadow
      >
        <meshPhysicalMaterial {...finishMat} />
      </mesh>

      {/* Two-segment arm linkage. Each joint group rotates by an eased posture angle. */}
      <group position={[0, LAMP.baseTopY + LAMP.hubHeight, 0]} rotation-z={config.armAngle}>
        <mesh geometry={jointGeometry} castShadow receiveShadow>
          <meshPhysicalMaterial {...finishMat} />
        </mesh>
        <mesh
          geometry={lowerArmGeometry}
          position={[0, LAMP.lowerArmLength / 2, 0]}
          castShadow
          receiveShadow
        >
          <meshPhysicalMaterial {...finishMat} />
        </mesh>

        <group position={[0, LAMP.lowerArmLength, 0]} rotation-z={config.elbowAngle}>
          <mesh geometry={jointGeometry} castShadow receiveShadow>
            <meshPhysicalMaterial {...finishMat} />
          </mesh>
          <mesh
            geometry={upperArmGeometry}
            position={[0, LAMP.upperArmLength / 2, 0]}
            castShadow
            receiveShadow
          >
            <meshPhysicalMaterial {...finishMat} />
          </mesh>

          {/* Head / shade: hangs downward in head-local space; the head rotation aims it. */}
          <group position={[0, LAMP.upperArmLength, 0]} rotation-z={config.headAngle}>
            <mesh geometry={jointGeometry} castShadow receiveShadow>
              <meshPhysicalMaterial {...finishMat} />
            </mesh>
            <mesh
              geometry={shadeGeometry}
              position={[0, SHADE_CENTER_Y, 0]}
              castShadow
              receiveShadow
            >
              {/* DoubleSide so the bulb lights the shade interior (underglow); a faint
                  emissive warmth tint gated by `on` guarantees the underglow reads. */}
              <meshPhysicalMaterial
                color={config.shadeColor}
                roughness={0.62}
                metalness={0}
                clearcoat={0.2}
                emissive={config.warmthColor}
                emissiveIntensity={config.shadeGlow}
                side={DoubleSide}
                envMapIntensity={ENV_MAP_INTENSITY}
              />
            </mesh>
            {/* Cap the narrow top so there is no see-through hole (faces up). */}
            <mesh geometry={shadeCapGeometry} rotation-x={-Math.PI / 2}>
              <meshPhysicalMaterial {...finishMat} side={DoubleSide} />
            </mesh>
            {/* The bulb: emissive = warmth colour, gated by `on`. `toneMapped={false}`
                keeps the glow colour true rather than tone-mapped toward white. */}
            <mesh geometry={bulbGeometry} position={[0, BULB_Y, 0]}>
              <meshStandardMaterial
                color="#2a2723"
                emissive={config.warmthColor}
                emissiveIntensity={config.emissiveIntensity}
                toneMapped={false}
              />
            </mesh>
            {/* Real point light co-located with the bulb — colour + intensity gated by
                `on` (0 when off). Tuned to pool light on the base + floor without
                washing out the studio exposure. */}
            <pointLight
              position={[0, LIGHT_Y, 0]}
              color={config.warmthColor}
              intensity={config.lightIntensity}
              distance={LIGHT_DISTANCE}
              decay={LIGHT_DECAY}
            />
          </group>
        </group>
      </group>
    </group>
  )
}
