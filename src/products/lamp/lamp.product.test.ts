import { describe, expect, it } from 'vitest'
import {
  BASE_PRICE_LAMP,
  LAMP_DEFAULT,
  LAMP_FINISHES,
  LAMP_POSTURES,
  LAMP_WARMTHS,
  type LampSelection,
} from './options'
import { priceLamp } from './pricing'
import {
  deriveLampConfig,
  BULB_EMISSIVE_ON,
  POINT_LIGHT_ON,
  SHADE_GLOW_ON,
  POOL_STRENGTH_ON,
} from './deriveConfig'
import { lampProduct } from './index'

describe('priceLamp', () => {
  it('prices the default selection at the lamp base price', () => {
    // The default is composed of zero-delta options (matte finish, upright posture).
    expect(priceLamp(LAMP_DEFAULT)).toBe(BASE_PRICE_LAMP)
  })

  it('charges the brushed finish delta exactly over matte', () => {
    const matte: LampSelection = { ...LAMP_DEFAULT, bodyFinish: 'matte' }
    const brushed: LampSelection = { ...LAMP_DEFAULT, bodyFinish: 'brushed' }
    expect(priceLamp(brushed) - priceLamp(matte)).toBe(
      LAMP_FINISHES.brushed.priceDelta - LAMP_FINISHES.matte.priceDelta,
    )
    expect(priceLamp(brushed)).toBe(BASE_PRICE_LAMP + LAMP_FINISHES.brushed.priceDelta)
  })

  it('charges the black finish delta exactly over matte', () => {
    const black: LampSelection = { ...LAMP_DEFAULT, bodyFinish: 'black' }
    expect(priceLamp(black)).toBe(BASE_PRICE_LAMP + LAMP_FINISHES.black.priceDelta)
  })

  it('applies posture deltas (reading + relaxed cost more than upright)', () => {
    const upright: LampSelection = { ...LAMP_DEFAULT, posture: 'upright' }
    const reading: LampSelection = { ...LAMP_DEFAULT, posture: 'reading' }
    const relaxed: LampSelection = { ...LAMP_DEFAULT, posture: 'relaxed' }
    expect(priceLamp(reading) - priceLamp(upright)).toBe(
      LAMP_POSTURES.reading.priceDelta - LAMP_POSTURES.upright.priceDelta,
    )
    expect(priceLamp(relaxed) - priceLamp(upright)).toBe(
      LAMP_POSTURES.relaxed.priceDelta - LAMP_POSTURES.upright.priceDelta,
    )
    expect(priceLamp(reading)).toBeGreaterThan(priceLamp(upright))
    expect(priceLamp(relaxed)).toBeGreaterThan(priceLamp(upright))
  })

  it('does not change price with the warmth or the on/off toggle (both $0 deltas)', () => {
    for (const warmth of ['warm', 'neutral', 'cool'] as const) {
      expect(LAMP_WARMTHS[warmth].priceDelta).toBe(0)
      expect(priceLamp({ ...LAMP_DEFAULT, warmth })).toBe(priceLamp(LAMP_DEFAULT))
    }
    expect(priceLamp({ ...LAMP_DEFAULT, on: false })).toBe(priceLamp({ ...LAMP_DEFAULT, on: true }))
  })

  it('sums independent option deltas together', () => {
    const selection: LampSelection = {
      ...LAMP_DEFAULT,
      bodyFinish: 'brushed',
      posture: 'relaxed',
    }
    expect(priceLamp(selection)).toBe(
      BASE_PRICE_LAMP + LAMP_FINISHES.brushed.priceDelta + LAMP_POSTURES.relaxed.priceDelta,
    )
  })
})

const HEX_RE = /^#[0-9a-f]{6}$/i

describe('deriveLampConfig — on/off folding', () => {
  it('zeroes the emissive, light, glow and pool scalars when off', () => {
    const config = deriveLampConfig({ ...LAMP_DEFAULT, on: false })
    expect(config.emissiveIntensity).toBe(0)
    expect(config.lightIntensity).toBe(0)
    expect(config.shadeGlow).toBe(0)
    expect(config.poolStrength).toBe(0)
  })

  it('drives the scalars to their lit constants when on', () => {
    const config = deriveLampConfig({ ...LAMP_DEFAULT, on: true })
    expect(config.emissiveIntensity).toBe(BULB_EMISSIVE_ON)
    expect(config.lightIntensity).toBe(POINT_LIGHT_ON)
    expect(config.shadeGlow).toBe(SHADE_GLOW_ON)
    expect(config.poolStrength).toBe(POOL_STRENGTH_ON)
  })

  it('is unaffected in geometry/colour by the on flag (only the light scalars change)', () => {
    const on = deriveLampConfig({ ...LAMP_DEFAULT, on: true })
    const off = deriveLampConfig({ ...LAMP_DEFAULT, on: false })
    expect(off.bodyColor).toBe(on.bodyColor)
    expect(off.shadeColor).toBe(on.shadeColor)
    expect(off.armAngle).toBe(on.armAngle)
  })
})

describe('lampProduct', () => {
  it('defaults to the light being on', () => {
    expect((lampProduct.defaultSelection as LampSelection).on).toBe(true)
  })

  it('prices the default selection at the base price', () => {
    expect(lampProduct.price(lampProduct.defaultSelection)).toBe(BASE_PRICE_LAMP)
  })

  it('gives every category a framing (its own key or the hero fallback)', () => {
    for (const category of lampProduct.categories) {
      const framing = lampProduct.framings[category.id] ?? lampProduct.framings.hero
      expect(framing).toBeDefined()
    }
    expect(lampProduct.framings.hero).toBeDefined()
  })

  it('defines the lighting showcase framings (shade, bulb, base)', () => {
    expect(lampProduct.framings.shade).toBeDefined()
    expect(lampProduct.framings.bulb).toBeDefined()
    expect(lampProduct.framings.base).toBeDefined()
  })

  it('has unique category ids and a selectionKey for each', () => {
    const ids = lampProduct.categories.map((c) => c.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const category of lampProduct.categories) {
      expect(category.selectionKey).toBeTruthy()
    }
  })

  it('exposes a keyboard-toggleable Light category via the toggle control kind', () => {
    const light = lampProduct.categories.find((c) => c.selectionKey === 'on')
    expect(light).toBeDefined()
    expect(light?.kind).toBe('toggle')
  })

  it('references only valid options in every preset selection', () => {
    for (const preset of lampProduct.presets) {
      const s = preset.selection
      expect(HEX_RE.test(s.shadeColor)).toBe(true)
      expect(Object.hasOwn(LAMP_FINISHES, s.bodyFinish)).toBe(true)
      expect(Object.hasOwn(LAMP_WARMTHS, s.warmth)).toBe(true)
      expect(Object.hasOwn(LAMP_POSTURES, s.posture)).toBe(true)
      expect(typeof s.on).toBe('boolean')
    }
  })

  it('gives every preset a preview for the picker card', () => {
    for (const preset of lampProduct.presets) {
      expect(preset.preview).toBeDefined()
      expect(HEX_RE.test(preset.preview?.primary ?? '')).toBe(true)
      expect(HEX_RE.test(preset.preview?.secondary ?? '')).toBe(true)
    }
  })
})
