import { describe, expect, it } from 'vitest'
import { CAMERA_FRAMINGS, framingFor } from './cameraFramings'

describe('framingFor', () => {
  it('gives keycaps and switch their own distinct framings', () => {
    expect(framingFor('keycaps')).toBe(CAMERA_FRAMINGS.keycaps)
    expect(framingFor('switch')).toBe(CAMERA_FRAMINGS.switch)
    expect(framingFor('keycaps')).not.toBe(framingFor('switch'))
  })

  it('frames the whole board for case, layout, presets and the null state', () => {
    for (const category of ['case', 'layout', 'presets', null]) {
      expect(framingFor(category)).toBe(CAMERA_FRAMINGS.default)
    }
  })

  it('falls back to the hero framing for unknown categories', () => {
    expect(framingFor('nonsense')).toBe(CAMERA_FRAMINGS.default)
  })

  it('keeps every framing inside the OrbitControls distance limits (2.2–7)', () => {
    for (const { position, target } of Object.values(CAMERA_FRAMINGS)) {
      const dist = Math.hypot(
        position[0] - target[0],
        position[1] - target[1],
        position[2] - target[2],
      )
      expect(dist).toBeGreaterThanOrEqual(2.2)
      expect(dist).toBeLessThanOrEqual(7)
    }
  })
})
