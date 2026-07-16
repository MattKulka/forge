import { describe, expect, it } from 'vitest'
import type { KeyboardSize } from '../../config/keyboard'
import {
  BASE_PRICE,
  CASE_MATERIALS,
  COLORWAYS,
  LAYOUTS,
  SWITCH_TYPES,
  type CaseMaterialId,
  type ColorwayId,
  type SwitchTypeId,
} from '../../config/options'
import { keyboardProduct } from './index'

const CASE_COLOR_RE = /^#[0-9a-f]{6}$/i

describe('keyboardProduct', () => {
  it('prices the default selection at the base price', () => {
    expect(keyboardProduct.price(keyboardProduct.defaultSelection)).toBe(BASE_PRICE)
  })

  it('gives every category a framing (its own key or the hero fallback)', () => {
    for (const category of keyboardProduct.categories) {
      const framing = keyboardProduct.framings[category.id] ?? keyboardProduct.framings.hero
      expect(framing).toBeDefined()
    }
    // The hero fallback itself must exist.
    expect(keyboardProduct.framings.hero).toBeDefined()
  })

  it('maps keycaps and switch categories onto their own framings', () => {
    expect(keyboardProduct.framings.keycaps).toBeDefined()
    expect(keyboardProduct.framings.switch).toBeDefined()
  })

  it('has unique category ids and a selectionKey for each', () => {
    const ids = keyboardProduct.categories.map((c) => c.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const category of keyboardProduct.categories) {
      expect(category.selectionKey).toBeTruthy()
    }
  })

  it('references only valid option ids in every preset selection', () => {
    const isCaseColor = (v: string): boolean => CASE_COLOR_RE.test(v)
    const isMaterial = (v: string): v is CaseMaterialId => Object.hasOwn(CASE_MATERIALS, v)
    const isColorway = (v: string): v is ColorwayId => Object.hasOwn(COLORWAYS, v)
    const isSwitch = (v: string): v is SwitchTypeId => Object.hasOwn(SWITCH_TYPES, v)
    const isLayout = (v: string): v is KeyboardSize => LAYOUTS.some((l) => l.id === v)

    for (const preset of keyboardProduct.presets) {
      const s = preset.selection
      expect(isCaseColor(s.caseColor)).toBe(true)
      expect(isMaterial(s.caseMaterial)).toBe(true)
      expect(isColorway(s.colorway)).toBe(true)
      expect(isSwitch(s.switchType)).toBe(true)
      expect(isLayout(s.layout)).toBe(true)
    }
  })

  it('exposes only enumerable-control categories with options', () => {
    for (const category of keyboardProduct.categories) {
      if (category.kind === 'material' || category.kind === 'swatch' || category.kind === 'radio') {
        expect(category.options && category.options.length).toBeGreaterThan(0)
      }
    }
  })
})
