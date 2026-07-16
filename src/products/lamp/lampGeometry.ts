/**
 * Pure geometry helpers + shared dimensions for the desk lamp, kept free of React
 * so the model can memoise them (and, like the keyboard's `caseGeometry`, so Fast
 * Refresh stays happy). All dimensions are in world units; the lamp rests the
 * bottom of its weighted base on y = 0 and is centred on the Y axis. The arm and
 * head are transformed (rotated) at render time by the posture angles — none of
 * this geometry depends on the selection, so it is built once.
 */

import { Vector2 } from 'three'

/** Shared lamp dimensions (world units). */
export const LAMP = {
  /** Outer radius of the weighted base. */
  baseRadius: 0.6,
  /** Height of the base where the arm mounts (top of the dome). */
  baseTopY: 0.17,
  /** Radius of the little hub the arm rises from. */
  hubRadius: 0.11,
  hubHeight: 0.09,
  /** Lower arm length (base joint → elbow). */
  lowerArmLength: 1.02,
  /** Upper arm length (elbow → wrist). */
  upperArmLength: 0.88,
  /** Radius of the tubular arm segments. */
  armRadius: 0.045,
  /** Radius of a joint knuckle (base / elbow / wrist). */
  jointRadius: 0.075,
  /** Shade (truncated cone) dimensions: narrow top, wide open bottom. */
  shadeTopRadius: 0.14,
  shadeBottomRadius: 0.32,
  shadeHeight: 0.38,
  /** Bulb sphere radius (sits low inside the shade, peeking at the open rim). */
  bulbRadius: 0.13,
} as const

/**
 * Profile of the weighted base, revolved into a domed disc (heavy foot → chamfer →
 * dome → flat top hub). Closed at the axis top and bottom so the base is a solid,
 * not see-through, form. Points are `(radius, y)`.
 */
export function buildBaseProfile(): Vector2[] {
  const r = LAMP.baseRadius
  return [
    new Vector2(0, 0),
    new Vector2(r, 0),
    new Vector2(r, 0.03),
    new Vector2(r * 0.97, 0.055),
    new Vector2(r * 0.82, 0.1),
    new Vector2(r * 0.55, 0.14),
    new Vector2(r * 0.28, 0.16),
    new Vector2(0, LAMP.baseTopY),
  ]
}
