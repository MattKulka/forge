import { describe, expect, it } from 'vitest'
import { PRODUCTS } from './registry'
import type { Framing } from './types'
import { ORBIT_LIMITS } from '../three/orbitLimits'

/**
 * Camera-framing regression guard for EVERY product.
 *
 * Each framing is a static camera position + look-at target that the
 * {@link ../three/CameraRig.CameraRig} damps toward. The OrbitControls in that rig
 * clamp both the distance to the target (`[minDistance, maxDistance]`) and the
 * polar angle from the +Y axis (`[minPolarAngle, maxPolarAngle]`). A framing that
 * sits outside those bounds is silently pulled back by the clamp and fights the
 * tween — a subtle visual bug with nothing else to catch it. Both the rig and this
 * test read the limits from the same {@link ORBIT_LIMITS} constant, so a future
 * limit change re-validates every framing automatically.
 */

type Vec3 = readonly [number, number, number]

/** Euclidean distance ‖position − target‖ — the OrbitControls dolly radius. */
function framingDistance(position: Vec3, target: Vec3): number {
  return Math.hypot(position[0] - target[0], position[1] - target[1], position[2] - target[2])
}

/**
 * Polar angle of (position − target) measured from the +Y axis, in radians — the
 * quantity OrbitControls clamps to `[minPolarAngle, maxPolarAngle]`. `cos(polar)`
 * is the normalised Y component, so `polar = acos(Δy / distance)`.
 */
function framingPolarAngle(position: Vec3, target: Vec3): number {
  const dy = position[1] - target[1]
  const distance = framingDistance(position, target)
  // A zero-length framing is degenerate; treat its polar as 0 so the test fails on
  // the distance assertion (below minDistance) rather than throwing on acos(NaN).
  if (distance === 0) return 0
  return Math.acos(dy / distance)
}

describe('product camera framings stay inside the OrbitControls limits', () => {
  // One parametric case per (product, framing) pair, so a failure names exactly
  // which framing of which product drifted out of bounds.
  const cases: { product: string; key: string; framing: Framing }[] = []
  for (const product of PRODUCTS) {
    for (const [key, framing] of Object.entries(product.framings)) {
      cases.push({ product: product.id, key, framing })
    }
  }

  it('covers every framing of every registered product', () => {
    // Guard against an empty sweep silently passing (e.g. a registry regression).
    expect(cases.length).toBeGreaterThanOrEqual(PRODUCTS.length)
    for (const product of PRODUCTS) {
      expect(product.framings.hero).toBeDefined()
    }
  })

  for (const { product, key, framing } of cases) {
    it(`${product} · ${key}: distance within [${ORBIT_LIMITS.minDistance}, ${ORBIT_LIMITS.maxDistance}]`, () => {
      const distance = framingDistance(framing.position, framing.target)
      expect(distance).toBeGreaterThanOrEqual(ORBIT_LIMITS.minDistance)
      expect(distance).toBeLessThanOrEqual(ORBIT_LIMITS.maxDistance)
    })

    it(`${product} · ${key}: polar within [${ORBIT_LIMITS.minPolarAngle}, ${ORBIT_LIMITS.maxPolarAngle.toFixed(3)}]`, () => {
      const polar = framingPolarAngle(framing.position, framing.target)
      expect(polar).toBeGreaterThanOrEqual(ORBIT_LIMITS.minPolarAngle)
      expect(polar).toBeLessThanOrEqual(ORBIT_LIMITS.maxPolarAngle)
    })
  }
})
