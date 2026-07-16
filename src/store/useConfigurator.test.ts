import { beforeEach, describe, expect, it } from 'vitest'
import { PRESETS, SWITCH_TYPES, type ConfigSelection, type SwitchTypeId } from '../config/options'
import { computePrice } from '../lib/pricing'
import {
  deriveKeyboardConfig,
  selectActiveSelection,
  selectPrice,
  useConfigurator,
} from './useConfigurator'

const INITIAL_STATE = useConfigurator.getState()

/** Reset the shared store singleton so tests don't depend on ordering. */
function reset() {
  useConfigurator.setState(INITIAL_STATE, true)
}

/** The active product's selection, typed as the keyboard's shape for assertions. */
function activeSelection(): ConfigSelection {
  return selectActiveSelection(useConfigurator.getState()) as ConfigSelection
}

const BASE_INPUT = {
  caseColor: '#17181c',
  caseMaterialId: 'matte',
  colorwayId: 'graphite',
  switchTypeId: 'linear',
  layout: 'tkl',
} as const

describe('deriveKeyboardConfig', () => {
  it('maps the switch type to the accent (glow) colour', () => {
    const ids: SwitchTypeId[] = ['linear', 'tactile', 'clicky', 'silent']
    for (const switchTypeId of ids) {
      const config = deriveKeyboardConfig({ ...BASE_INPUT, switchTypeId })
      expect(config.switchAccentColor).toBe(SWITCH_TYPES[switchTypeId].accentColor)
    }
  })

  it('keeps the keycap accent (colorway) independent of the switch accent', () => {
    const config = deriveKeyboardConfig({
      ...BASE_INPUT,
      colorwayId: 'ember',
      switchTypeId: 'clicky',
    })
    expect(config.accentColor).toBe('#ffb23e') // ember accent (keycaps)
    expect(config.switchAccentColor).toBe('#4aa8ff') // clicky accent (glow)
  })
})

describe('setOption', () => {
  beforeEach(reset)

  it('sets a field on the active product selection via its category id', () => {
    useConfigurator.getState().setOption('switch', 'tactile')
    expect(activeSelection().switchType).toBe('tactile')
  })

  it('maps a category id to its selection key (keycaps → colorway)', () => {
    useConfigurator.getState().setOption('keycaps', 'ember')
    expect(activeSelection().colorway).toBe('ember')
  })

  it('changes only the targeted field, preserving the rest', () => {
    const before = activeSelection()
    useConfigurator.getState().setOption('layout', 'full')
    const after = activeSelection()
    expect(after.layout).toBe('full')
    expect(after.caseColor).toBe(before.caseColor)
    expect(after.caseMaterial).toBe(before.caseMaterial)
    expect(after.colorway).toBe(before.colorway)
    expect(after.switchType).toBe(before.switchType)
  })

  it('ignores an unknown category id', () => {
    const before = activeSelection()
    useConfigurator.getState().setOption('does-not-exist', 'x')
    expect(activeSelection()).toEqual(before)
  })
})

describe('applyPreset', () => {
  beforeEach(reset)

  it("replaces the active product's selection with the preset", () => {
    const preset = PRESETS[0]
    useConfigurator.getState().applyPreset(preset.id)
    expect(activeSelection()).toEqual(preset.selection)
  })

  it('ignores an unknown preset id', () => {
    const before = activeSelection()
    useConfigurator.getState().applyPreset('does-not-exist')
    expect(activeSelection()).toEqual(before)
  })
})

describe('selectPrice', () => {
  beforeEach(reset)

  it("reflects the active product's current selection", () => {
    expect(selectPrice(useConfigurator.getState())).toBe(computePrice(activeSelection()))
    useConfigurator.getState().applyPreset('midnight')
    expect(selectPrice(useConfigurator.getState())).toBe(computePrice(activeSelection()))
  })
})

describe('setActiveProduct', () => {
  beforeEach(reset)

  it('preserves the active product selection across a switch back to itself', () => {
    const { setOption, setActiveProduct, activeProductId } = useConfigurator.getState()
    setOption('switch', 'clicky')
    const saved = activeSelection()
    // With a single product, switching to the same id is a no-op; the per-product
    // selection map must still retain the selection.
    setActiveProduct(activeProductId)
    expect(activeSelection()).toEqual(saved)
    expect(useConfigurator.getState().selections[activeProductId]).toEqual(saved)
  })

  it('ignores an unknown product id', () => {
    const before = useConfigurator.getState().activeProductId
    useConfigurator.getState().setActiveProduct('does-not-exist')
    expect(useConfigurator.getState().activeProductId).toBe(before)
  })
})
