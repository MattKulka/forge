import { describe, expect, it } from 'vitest'
import {
  BASE_CONFIG,
  BASE_PRICE,
  CASE_MATERIALS,
  COLORWAYS,
  LAYOUTS,
  SWITCH_TYPES,
  type ConfigSelection,
} from '../config/options'
import { computePrice } from './pricing'

describe('computePrice', () => {
  it('returns the base price for the baseline config', () => {
    expect(computePrice(BASE_CONFIG)).toBe(BASE_PRICE)
  })

  it('charges a metallic case more than a matte case', () => {
    const matte: ConfigSelection = { ...BASE_CONFIG, caseMaterial: 'matte' }
    const metallic: ConfigSelection = { ...BASE_CONFIG, caseMaterial: 'metallic' }
    expect(computePrice(metallic)).toBeGreaterThan(computePrice(matte))
    expect(computePrice(metallic) - computePrice(matte)).toBe(
      CASE_MATERIALS.metallic.priceDelta - CASE_MATERIALS.matte.priceDelta,
    )
  })

  it('changing the colorway moves the price by exactly that colorway delta', () => {
    const other = COLORWAYS.find((c) => c.id !== BASE_CONFIG.colorway)
    expect(other).toBeDefined()
    if (!other) return
    const selection: ConfigSelection = { ...BASE_CONFIG, colorway: other.id }
    expect(computePrice(selection)).toBe(BASE_PRICE + other.priceDelta)
  })

  it('changing the switch moves the price by exactly that switch delta', () => {
    const other = SWITCH_TYPES.find((s) => s.id !== BASE_CONFIG.switchType)
    expect(other).toBeDefined()
    if (!other) return
    const selection: ConfigSelection = { ...BASE_CONFIG, switchType: other.id }
    expect(computePrice(selection)).toBe(BASE_PRICE + other.priceDelta)
  })

  it('changing the layout moves the price by exactly that layout delta', () => {
    for (const layout of LAYOUTS) {
      const selection: ConfigSelection = { ...BASE_CONFIG, layout: layout.id }
      expect(computePrice(selection)).toBe(BASE_PRICE + layout.priceDelta)
    }
  })

  it('sums independent option deltas together', () => {
    const selection: ConfigSelection = {
      ...BASE_CONFIG,
      caseMaterial: 'glossy',
      layout: 'full',
    }
    expect(computePrice(selection)).toBe(
      BASE_PRICE + CASE_MATERIALS.glossy.priceDelta + LAYOUTS[2].priceDelta,
    )
  })
})
