/**
 * Camera framings keyed by configurator category.
 *
 * Pure data + a total lookup so both the {@link ../three/CameraRig.CameraRig}
 * (which damps toward these) and unit tests can share one source of truth. Every
 * position/target is kept inside the OrbitControls distance (2.2–7) and polar
 * (0.2–~1.52 rad) limits so the controls never clamp and fight the tween.
 */

export interface CameraFraming {
  /** World-space camera position. */
  position: readonly [number, number, number]
  /** OrbitControls look-at target. */
  target: readonly [number, number, number]
}

/**
 * Three distinct shots: a three-quarter hero for the whole board, a tighter
 * top-down over the keycap cluster, and a low front angle skimming the switch
 * accent strip on the front bezel.
 */
export const CAMERA_FRAMINGS = {
  /** Whole-board hero (matches the scene's initial camera). */
  default: { position: [3.1, 2.1, 3.7], target: [0, 0.15, 0] },
  /** Closer, higher — fills the frame with the keycap field. */
  keycaps: { position: [1.6, 2.5, 2.9], target: [0, 0.28, 0] },
  /** Low, near-front — skims the glowing switch strip on the bezel. */
  switch: { position: [0.6, 1.05, 3.5], target: [0, 0.18, 0.35] },
} as const satisfies Record<string, CameraFraming>

/**
 * Framing for a store `activeCategory`. Case, layout, presets and the null
 * (nothing focused) state all use the hero shot; keycaps and switch get their
 * own tighter framings.
 */
export function framingFor(category: string | null): CameraFraming {
  switch (category) {
    case 'keycaps':
      return CAMERA_FRAMINGS.keycaps
    case 'switch':
      return CAMERA_FRAMINGS.switch
    default:
      return CAMERA_FRAMINGS.default
  }
}
