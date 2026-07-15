/**
 * Pricing engine. A build's price is {@link BASE_PRICE} plus the `priceDelta` of
 * every selected option. Pure and side-effect free so it can be memoised in the
 * store and unit-tested in isolation.
 */

import {
  BASE_PRICE,
  CASE_MATERIALS,
  COLORWAYS,
  LAYOUTS,
  SWITCH_TYPES,
  type ConfigSelection,
} from '../config/options'

export function computePrice(selection: ConfigSelection): number {
  // Id-keyed records make the material / colorway / switch lookups total. The
  // layout list stays a `.find` (kept as an ordered array for the UI), so its
  // lookup remains genuinely optional and keeps the defensive fallback.
  const material = CASE_MATERIALS[selection.caseMaterial]
  const colorway = COLORWAYS[selection.colorway]
  const switchType = SWITCH_TYPES[selection.switchType]
  const layout = LAYOUTS.find((l) => l.id === selection.layout)

  return (
    BASE_PRICE +
    material.priceDelta +
    colorway.priceDelta +
    switchType.priceDelta +
    (layout?.priceDelta ?? 0)
  )
}
