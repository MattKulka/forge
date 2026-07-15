import { afterEach, describe, expect, it, vi } from 'vitest'
import { captureScreenshot } from './captureScreenshot'
import type { RendererHandle } from './rendererStore'

const DATA_URL = 'data:image/png;base64,SGVsbG8='

/** A minimal fake renderer handle that records a forced render + backbuffer read. */
function makeHandle() {
  const canvas = document.createElement('canvas')
  const toDataURL = vi.fn(() => DATA_URL)
  canvas.toDataURL = toDataURL as unknown as HTMLCanvasElement['toDataURL']
  const render = vi.fn()
  const handle = {
    gl: { render, domElement: canvas },
    scene: {},
    camera: {},
  } as unknown as RendererHandle
  return { handle, render, toDataURL }
}

describe('captureScreenshot', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('forces a fresh render and returns the backbuffer data URL', () => {
    const { handle, render, toDataURL } = makeHandle()
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})

    const result = captureScreenshot(handle)

    expect(render).toHaveBeenCalledOnce()
    expect(toDataURL).toHaveBeenCalledWith('image/png')
    expect(result).toBe(DATA_URL)
  })

  it('adds a download anchor, clicks it, then removes it (no leak)', () => {
    const { handle } = makeHandle()
    const clicked: string[] = []
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
      this: HTMLAnchorElement,
    ) {
      // The anchor must be attached to the document when clicked (Firefox).
      expect(document.body.contains(this)).toBe(true)
      clicked.push(this.download)
    })

    const before = document.body.childElementCount
    captureScreenshot(handle, 'custom-name.png')

    expect(clicked).toEqual(['custom-name.png'])
    // The anchor is removed after the click — nothing left behind.
    expect(document.body.childElementCount).toBe(before)
    expect(document.querySelector('a[download]')).toBeNull()
  })

  it('defaults the filename to forge-build.png', () => {
    const { handle } = makeHandle()
    let downloadName = ''
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
      this: HTMLAnchorElement,
    ) {
      downloadName = this.download
    })

    captureScreenshot(handle)
    expect(downloadName).toBe('forge-build.png')
  })
})
