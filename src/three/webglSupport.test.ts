import { afterEach, describe, expect, it, vi } from 'vitest'
import { isWebGLAvailable } from './webglSupport'

describe('isWebGLAvailable', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('returns true when a webgl context can be acquired', () => {
    const fakeContext = {} as WebGLRenderingContext
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation((id: string) =>
      id === 'webgl2' || id === 'webgl' ? fakeContext : null,
    )
    expect(isWebGLAvailable()).toBe(true)
  })

  it('returns false when no context is available', () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
    expect(isWebGLAvailable()).toBe(false)
  })

  it('returns false when getContext throws', () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(() => {
      throw new Error('context blocked')
    })
    expect(isWebGLAvailable()).toBe(false)
  })
})
