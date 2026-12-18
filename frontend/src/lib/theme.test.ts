import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { applyTheme, getSavedTheme, setTheme } from './theme'

beforeEach(() => {
  localStorage.clear()
  delete document.documentElement.dataset.theme
})

afterEach(() => {
  vi.restoreAllMocks()
})

test('light is the default', () => {
  expect(getSavedTheme()).toBe('light')
})

test('setting the theme changes the page and is remembered', () => {
  setTheme('dark')

  expect(document.documentElement.dataset.theme).toBe('dark')
  expect(getSavedTheme()).toBe('dark')
})

test('applying a theme does not save it', () => {
  applyTheme('dark')

  expect(getSavedTheme()).toBe('light')
})

test('blocked storage does not break anything', () => {
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
    throw new Error('storage is blocked')
  })
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new Error('storage is blocked')
  })

  expect(getSavedTheme()).toBe('light')
  expect(() => setTheme('dark')).not.toThrow()
  expect(document.documentElement.dataset.theme).toBe('dark')
})
