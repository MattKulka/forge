/**
 * Mug pricing engine. A build's price is {@link BASE_PRICE_MUG} plus the
 * `priceDelta` of every selected option. Pure and side-effect free so it can be
 * memoised in the store and unit-tested in isolation.
 */

import {
  BASE_PRICE_MUG,
  MUG_GLAZES,
  MUG_HANDLES,
  MUG_SIZES,
  type MugSelection,
} from './options'

export function priceMug(selection: MugSelection): number {
  // Id-keyed records make every lookup total (no `undefined`, no defensive `?.`).
  const glaze = MUG_GLAZES[selection.glaze]
  const size = MUG_SIZES[selection.size]
  const handle = MUG_HANDLES[selection.handle]

  return BASE_PRICE_MUG + glaze.priceDelta + size.priceDelta + handle.priceDelta
}
