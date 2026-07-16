/**
 * Lamp pricing engine. A build's price is {@link BASE_PRICE_LAMP} plus the
 * `priceDelta` of every selected option. The warmth and the on/off toggle are
 * modelled as $0-delta options (the lighting is the free showcase), so only the
 * finish and posture move the price. Pure and side-effect free so it can be
 * memoised in the store and unit-tested in isolation.
 */

import {
  BASE_PRICE_LAMP,
  LAMP_FINISHES,
  LAMP_POSTURES,
  LAMP_WARMTHS,
  type LampSelection,
} from './options'

export function priceLamp(selection: LampSelection): number {
  // Id-keyed records make every lookup total (no `undefined`, no defensive `?.`).
  const finish = LAMP_FINISHES[selection.bodyFinish]
  const warmth = LAMP_WARMTHS[selection.warmth]
  const posture = LAMP_POSTURES[selection.posture]

  return BASE_PRICE_LAMP + finish.priceDelta + warmth.priceDelta + posture.priceDelta
}
