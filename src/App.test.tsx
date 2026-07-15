import { describe, expect, it } from 'vitest'
import App from './App'
import { Scene } from './three/Scene'

describe('app scaffold', () => {
  it('exposes the App component', () => {
    expect(typeof App).toBe('function')
  })

  it('exposes the Scene component', () => {
    expect(typeof Scene).toBe('function')
  })
})
