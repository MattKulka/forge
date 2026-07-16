/**
 * Pure geometry helpers for the coffee mug, kept free of React so the model can
 * memoise them and (like the keyboard's `caseGeometry`) so Fast Refresh stays
 * happy. All dimensions are in world units; the mug rests its base on y = 0 and
 * is centred on the Y axis. Size scales (from {@link MugSize}) stretch the body
 * radially / vertically; the handle is a swept tube on the +X side.
 */

import { CatmullRomCurve3, CubicBezierCurve3, Vector2, Vector3, type Curve } from 'three'
import type { MugHandleId, MugSizeId } from './options'
import { MUG_SIZES } from './options'

// --- Base (medium) dimensions ------------------------------------------------

/** Overall body height. */
const HEIGHT = 1.5
/** Outer body radius at the rim. */
const R_OUTER = 0.92
/** Wall thickness (outer − inner radius). */
const WALL = 0.09
/** Inner cavity radius. */
const R_INNER = R_OUTER - WALL
/** Foot radius where the base meets the floor. */
const R_BASE = 0.82
/** Height of the little chamfer that rounds the foot. */
const BASE_CHAMFER = 0.07
/** Height of the interior floor above y = 0 (leaves a solid ceramic base). */
const FLOOR_T = 0.18
/** How far the handle reaches out from the body. */
const HANDLE_REACH = 0.52
/** Radius of the swept handle tube. */
const HANDLE_TUBE = 0.1

/** Top radius of the mug body for a given size (used to place the handle + camera). */
export function mugTopRadius(size: MugSizeId): number {
  return R_OUTER * MUG_SIZES[size].radiusScale
}

/** Overall mug height for a given size (used to frame the camera). */
export function mugHeight(size: MugSizeId): number {
  return HEIGHT * MUG_SIZES[size].heightScale
}

// --- Lathe profiles ----------------------------------------------------------

/**
 * Outer shell profile (body colour): underside disc → chamfered foot → flared
 * outer wall → across the rim to the inner top edge. Revolved, this is the whole
 * exterior plus the rim, closed underneath so the mug is not see-through.
 */
export function buildOuterProfile(size: MugSizeId): Vector2[] {
  const { radiusScale: rs, heightScale: hs } = MUG_SIZES[size]
  const r = (v: number) => v * rs
  const y = (v: number) => v * hs
  return [
    new Vector2(0, 0),
    new Vector2(r(R_BASE - BASE_CHAMFER), 0),
    new Vector2(r(R_BASE), y(BASE_CHAMFER)),
    new Vector2(r(R_OUTER), y(HEIGHT * 0.16)),
    new Vector2(r(R_OUTER), y(HEIGHT)),
    new Vector2(r(R_INNER), y(HEIGHT)),
  ]
}

/**
 * Inner shell profile (interior colour): inner top edge → down the inner wall →
 * across the interior floor to the axis. Revolved, this is the visible cavity.
 */
export function buildInnerProfile(size: MugSizeId): Vector2[] {
  const { radiusScale: rs, heightScale: hs } = MUG_SIZES[size]
  const r = (v: number) => v * rs
  const y = (v: number) => v * hs
  return [
    new Vector2(r(R_INNER), y(HEIGHT)),
    new Vector2(r(R_INNER), y(FLOOR_T)),
    new Vector2(0, y(FLOOR_T)),
  ]
}

// --- Handle curves -----------------------------------------------------------

/**
 * The centre-line curve of the handle for a size + variant, on the −X side in the
 * XY plane (the open side of the canvas, away from the config panel). `loop` is a
 * smooth C (cubic Bézier); `d` is a squarer D (Catmull-Rom through a straighter
 * outer edge). `none` has no curve. Both attach just inside the outer wall so the
 * tube reads as fused to the body.
 */
export function buildHandleCurve(size: MugSizeId, handle: MugHandleId): Curve<Vector3> | null {
  if (handle === 'none') return null
  const { radiusScale: rs, heightScale: hs } = MUG_SIZES[size]
  const rO = R_OUTER * rs
  const h = HEIGHT * hs
  const reach = HANDLE_REACH * rs

  if (handle === 'loop') {
    return new CubicBezierCurve3(
      new Vector3(-rO * 0.9, h * 0.7, 0),
      new Vector3(-(rO + reach * 1.05), h * 0.66, 0),
      new Vector3(-(rO + reach * 1.05), h * 0.3, 0),
      new Vector3(-rO * 0.9, h * 0.26, 0),
    )
  }

  // 'd' — squarer profile with a flatter outer edge.
  return new CatmullRomCurve3(
    [
      new Vector3(-rO * 0.92, h * 0.72, 0),
      new Vector3(-(rO + reach * 0.55), h * 0.75, 0),
      new Vector3(-(rO + reach), h * 0.5, 0),
      new Vector3(-(rO + reach * 0.55), h * 0.25, 0),
      new Vector3(-rO * 0.92, h * 0.22, 0),
    ],
    false,
    'catmullrom',
    0.5,
  )
}

/** Radius of the swept handle tube for a size. */
export function handleTubeRadius(size: MugSizeId): number {
  return HANDLE_TUBE * MUG_SIZES[size].radiusScale
}
