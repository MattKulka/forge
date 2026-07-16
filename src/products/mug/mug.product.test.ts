import { describe, expect, it } from 'vitest'
import {
  BASE_PRICE_MUG,
  MUG_DEFAULT,
  MUG_GLAZES,
  MUG_HANDLES,
  type MugSelection,
} from './options'
import { priceMug } from './pricing'
import { mugProduct } from './index'

describe('priceMug', () => {
  it('prices the default selection at the mug base price', () => {
    expect(priceMug(MUG_DEFAULT)).toBe(BASE_PRICE_MUG)
  })

  it('charges more for a large mug than a small one', () => {
    const small: MugSelection = { ...MUG_DEFAULT, size: 'small' }
    const large: MugSelection = { ...MUG_DEFAULT, size: 'large' }
    expect(priceMug(large)).toBeGreaterThan(priceMug(small))
  })

  it('prices a handle-less mug below a looped one', () => {
    const none: MugSelection = { ...MUG_DEFAULT, handle: 'none' }
    const loop: MugSelection = { ...MUG_DEFAULT, handle: 'loop' }
    expect(priceMug(none)).toBeLessThan(priceMug(loop))
  })

  it('applies the metallic glaze delta exactly', () => {
    const matte: MugSelection = { ...MUG_DEFAULT, glaze: 'matte' }
    const metallic: MugSelection = { ...MUG_DEFAULT, glaze: 'metallic' }
    expect(priceMug(metallic) - priceMug(matte)).toBe(
      MUG_GLAZES.metallic.priceDelta - MUG_GLAZES.matte.priceDelta,
    )
    expect(priceMug(metallic)).toBe(BASE_PRICE_MUG + MUG_GLAZES.metallic.priceDelta)
  })

  it('sums independent option deltas together', () => {
    const selection: MugSelection = {
      ...MUG_DEFAULT,
      glaze: 'metallic',
      size: 'large',
      handle: 'none',
    }
    expect(priceMug(selection)).toBe(
      BASE_PRICE_MUG +
        MUG_GLAZES.metallic.priceDelta +
        MUG_HANDLES.none.priceDelta +
        // large size delta
        priceMug({ ...MUG_DEFAULT, size: 'large' }) -
        BASE_PRICE_MUG,
    )
  })
})

const HEX_RE = /^#[0-9a-f]{6}$/i

describe('mugProduct', () => {
  it('prices the default selection at the base price', () => {
    expect(mugProduct.price(mugProduct.defaultSelection)).toBe(BASE_PRICE_MUG)
  })

  it('gives every category a framing (its own key or the hero fallback)', () => {
    for (const category of mugProduct.categories) {
      const framing = mugProduct.framings[category.id] ?? mugProduct.framings.hero
      expect(framing).toBeDefined()
    }
    expect(mugProduct.framings.hero).toBeDefined()
  })

  it('has unique category ids and a selectionKey for each', () => {
    const ids = mugProduct.categories.map((c) => c.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const category of mugProduct.categories) {
      expect(category.selectionKey).toBeTruthy()
    }
  })

  it('references only valid options in every preset selection', () => {
    for (const preset of mugProduct.presets) {
      const s = preset.selection
      expect(HEX_RE.test(s.bodyColor)).toBe(true)
      expect(HEX_RE.test(s.interiorColor)).toBe(true)
      expect(Object.hasOwn(MUG_GLAZES, s.glaze)).toBe(true)
      expect(['small', 'medium', 'large']).toContain(s.size)
      expect(Object.hasOwn(MUG_HANDLES, s.handle)).toBe(true)
    }
  })

  it('gives every preset a preview for the picker card', () => {
    for (const preset of mugProduct.presets) {
      expect(preset.preview).toBeDefined()
      expect(HEX_RE.test(preset.preview?.primary ?? '')).toBe(true)
      expect(HEX_RE.test(preset.preview?.secondary ?? '')).toBe(true)
    }
  })
})
