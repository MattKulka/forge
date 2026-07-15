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
  const material = CASE_MATERIALS[selection.caseMaterial]
  const colorway = COLORWAYS.find((c) => c.id === selection.colorway)
  const switchType = SWITCH_TYPES.find((s) => s.id === selection.switchType)
  const layout = LAYOUTS.find((l) => l.id === selection.layout)

  return (
    BASE_PRICE +
    material.priceDelta +
    (colorway?.priceDelta ?? 0) +
    (switchType?.priceDelta ?? 0) +
    (layout?.priceDelta ?? 0)
  )
}
