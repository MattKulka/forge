import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { initialTheme } from './useConfigurator'

/** Point `window.location.search` at a query string without a full reload. */
function setSearch(search: string) {
  window.history.replaceState({}, '', `/${search}`)
}

describe('initialTheme precedence', () => {
  beforeEach(() => {
    window.localStorage.clear()
    setSearch('')
  })

  afterEach(() => {
    window.localStorage.clear()
    setSearch('')
  })

  it('defaults to dark when nothing is set', () => {
    expect(initialTheme()).toBe('dark')
  })

  it('restores a persisted choice', () => {
    window.localStorage.setItem('forge-theme', 'light')
    expect(initialTheme()).toBe('light')
  })

  it('lets a valid ?theme= query override the persisted choice', () => {
    window.localStorage.setItem('forge-theme', 'dark')
    setSearch('?theme=light')
    expect(initialTheme()).toBe('light')
  })

  it('ignores an invalid ?theme= value and falls back', () => {
    window.localStorage.setItem('forge-theme', 'light')
    setSearch('?theme=neon')
    expect(initialTheme()).toBe('light')
  })
})
