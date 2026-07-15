import { describe, expect, it } from 'vitest'
import { PRESETS, SWITCH_TYPES, type SwitchTypeId } from '../config/options'
import { deriveKeyboardConfig, useConfigurator } from './useConfigurator'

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
    const config = deriveKeyboardConfig({ ...BASE_INPUT, colorwayId: 'ember', switchTypeId: 'clicky' })
    expect(config.accentColor).toBe('#ffb23e') // ember accent (keycaps)
    expect(config.switchAccentColor).toBe('#4aa8ff') // clicky accent (glow)
  })
})

describe('applyPreset', () => {
  it('replaces every selection slice with the preset', () => {
    const preset = PRESETS[0]
    useConfigurator.getState().applyPreset(preset.id)
    const state = useConfigurator.getState()
    expect(state.caseColor).toBe(preset.selection.caseColor)
    expect(state.caseMaterialId).toBe(preset.selection.caseMaterial)
    expect(state.colorwayId).toBe(preset.selection.colorway)
    expect(state.switchTypeId).toBe(preset.selection.switchType)
    expect(state.layout).toBe(preset.selection.layout)
  })

  it('ignores an unknown preset id', () => {
    const before = useConfigurator.getState().layout
    useConfigurator.getState().applyPreset('does-not-exist')
    expect(useConfigurator.getState().layout).toBe(before)
  })
})
