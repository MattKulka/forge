import { useLayoutEffect, useMemo, useRef } from 'react'
import { Color, Matrix4, type InstancedMesh } from 'three'
import { getLayout, getLayoutBounds, LAYOUT_META, type KeyboardSize } from '../config/keyboard'
import { createKeycapGeometry } from './keycapGeometry'

/** Pitch (in key units) between adjacent rows. */
const ROW_PITCH = 1

/**
 * The instanced mesh is allocated once for the largest possible layout so that
 * switching layouts only rewrites instance data (matrices/colours) and adjusts
 * the draw `count`, rather than disposing and recreating the whole mesh (and its
 * GPU buffers). `full` has the most keys of any layout.
 */
const MAX_KEY_COUNT = LAYOUT_META.full.keyCount

export interface KeycapMaterialProps {
  roughness?: number
  metalness?: number
  envMapIntensity?: number
}

export interface KeycapsProps {
  layout: KeyboardSize
  baseColor: string
  accentColor: string
  material?: KeycapMaterialProps
}

/**
 * Every keycap of a layout rendered as a single instanced mesh. Per-instance
 * matrices place each cap from its (row, x) in the layout; per-instance colors
 * select the base or accent color.
 */
export function Keycaps({ layout, baseColor, accentColor, material }: KeycapsProps) {
  const meshRef = useRef<InstancedMesh>(null)
  const geometry = useMemo(() => createKeycapGeometry(), [])
  const keys = useMemo(() => getLayout(layout), [layout])
  const bounds = useMemo(() => getLayoutBounds(layout), [layout])
  // Reused scratch objects so the per-frame color easing (colorway/preset tweens)
  // never allocates a Matrix4/Color on the hot path.
  const matrixRef = useRef(new Matrix4())
  const baseColorRef = useRef(new Color())
  const accentColorRef = useRef(new Color())

  // Geometry: rewrite instance matrices + draw count only when the layout changes.
  // Kept separate from color so a color tween doesn't rewrite every matrix or
  // recompute the bounding sphere each frame.
  useLayoutEffect(() => {
    const mesh = meshRef.current
    if (!mesh) return

    const matrix = matrixRef.current
    const centerX = bounds.width / 2
    const centerZ = ((bounds.rows - 1) * ROW_PITCH) / 2

    keys.forEach((key, i) => {
      const x = key.x - centerX
      const z = key.row * ROW_PITCH - centerZ
      matrix.makeScale(key.w, 1, 1)
      matrix.setPosition(x, 0, z)
      mesh.setMatrixAt(i, matrix)
    })

    // Only draw the instances this layout actually fills.
    mesh.count = keys.length
    mesh.instanceMatrix.needsUpdate = true
    // Instances moved, so refresh the bounding sphere for correct frustum culling.
    mesh.computeBoundingSphere()
  }, [keys, bounds])

  // Color: only rewrite per-instance colors when the colorway changes. This runs
  // every frame during an eased colorway/preset transition, so it does no matrix
  // work and allocates nothing.
  useLayoutEffect(() => {
    const mesh = meshRef.current
    if (!mesh) return

    const base = baseColorRef.current.set(baseColor)
    const accent = accentColorRef.current.set(accentColor)
    keys.forEach((key, i) => {
      mesh.setColorAt(i, key.accent ? accent : base)
    })
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  }, [keys, baseColor, accentColor])

  return (
    <instancedMesh
      ref={meshRef}
      args={[geometry, undefined, MAX_KEY_COUNT]}
      castShadow
      receiveShadow
    >
      <meshStandardMaterial
        roughness={material?.roughness ?? 0.35}
        metalness={material?.metalness ?? 0}
        envMapIntensity={material?.envMapIntensity ?? 1}
      />
    </instancedMesh>
  )
}
