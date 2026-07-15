import { describe, expect, it } from 'vitest'
import { getLayout, LAYOUT_META, type KeyboardSize } from './keyboard'

const SIZES: KeyboardSize[] = ['sixty', 'tkl', 'full']

describe('getLayout', () => {
  it('returns roughly 61 keys for a 60% layout', () => {
    const count = getLayout('sixty').length
    expect(count).toBeGreaterThanOrEqual(60)
    expect(count).toBeLessThanOrEqual(62)
  })

  it('grows monotonically: sixty < tkl < full', () => {
    const sixty = getLayout('sixty').length
    const tkl = getLayout('tkl').length
    const full = getLayout('full').length
    expect(tkl).toBeGreaterThan(sixty)
    expect(full).toBeGreaterThan(tkl)
  })

  it('never places two keys in the same (row, col) cell', () => {
    for (const size of SIZES) {
      const seen = new Set<string>()
      for (const key of getLayout(size)) {
        const cell = `${key.row}:${key.col}`
        expect(seen.has(cell), `duplicate cell ${cell} in ${size}`).toBe(false)
        seen.add(cell)
      }
    }
  })

  it('gives every key a unique id within a layout', () => {
    for (const size of SIZES) {
      const ids = getLayout(size).map((k) => k.id)
      expect(new Set(ids).size).toBe(ids.length)
    }
  })

  it('assigns positive widths and finite positions to every key', () => {
    for (const size of SIZES) {
      for (const key of getLayout(size)) {
        expect(key.w).toBeGreaterThan(0)
        expect(Number.isFinite(key.x)).toBe(true)
      }
    }
  })

  it('marks at least one accent key per layout', () => {
    for (const size of SIZES) {
      expect(getLayout(size).some((k) => k.accent === true)).toBe(true)
    }
  })
})

describe('LAYOUT_META', () => {
  it('reports a key count for every size that matches getLayout', () => {
    for (const size of SIZES) {
      expect(LAYOUT_META[size].keyCount).toBe(getLayout(size).length)
    }
  })
})
