/**
 * Pure geometry helpers for the keyboard chassis, kept free of React components
 * so both {@link ../three/Case.Case} and {@link ../three/SwitchAccent.SwitchAccent}
 * can share the exact same footprint maths (and so Fast Refresh stays happy).
 */

import { getLayoutBounds, type KeyboardSize } from '../config/keyboard'

/** Margin (key units) from the outer key extents to the inner plate edge. */
export const PLATE_MARGIN = 0.35
/** Extra bezel (key units) from the inner plate edge to the outer case edge. */
export const BEZEL = 0.7
/** Height of the outer case body. */
export const CASE_HEIGHT = 1.0
/** Top surface of the outer bezel (keys protrude above this). */
export const CASE_TOP_Y = 0.28
/** Unit-space y of the case bottom; used to rest the assembly on y = 0. */
export const CASE_BOTTOM_Y = CASE_TOP_Y - CASE_HEIGHT

export interface CaseFootprint {
  /** Outer case body dimensions (key units). */
  outer: { w: number; d: number }
  /** Inner recessed plate dimensions (key units). */
  inner: { w: number; d: number }
}

/**
 * Outer + inner footprint of the chassis for a layout, in key units. Shared so
 * the case and its accent strip stay aligned as the layout footprint changes.
 */
export function getCaseFootprint(layout: KeyboardSize): CaseFootprint {
  const bounds = getLayoutBounds(layout)
  const plateW = bounds.width + PLATE_MARGIN * 2
  const plateD = bounds.depth + PLATE_MARGIN * 2
  return {
    outer: { w: plateW + BEZEL * 2, d: plateD + BEZEL * 2 },
    inner: { w: plateW, d: plateD },
  }
}
