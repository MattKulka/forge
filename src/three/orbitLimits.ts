/**
 * OrbitControls limits for the product viewer, declared in ONE place so the
 * {@link ./CameraRig.CameraRig} and the framing regression test
 * (`src/products/framings.test.ts`) can never drift apart.
 *
 * Every product's camera framing must sit inside these bounds: the controls clamp
 * distance to `[minDistance, maxDistance]` and the polar (from-+Y) angle to
 * `[minPolarAngle, maxPolarAngle]`, so a framing outside them would be silently
 * pulled back and fight the framing tween. The regression test asserts exactly
 * that for every framing of every product.
 */
export const ORBIT_LIMITS = {
  /** Closest the camera may dolly toward the target. */
  minDistance: 2.2,
  /** Furthest the camera may dolly out. */
  maxDistance: 7,
  /** Highest the camera may tilt (near-overhead; never straight down). */
  minPolarAngle: 0.2,
  /** Lowest the camera may tilt — just above the horizon, so it never dips under the floor. */
  maxPolarAngle: Math.PI / 2 - 0.05,
} as const
