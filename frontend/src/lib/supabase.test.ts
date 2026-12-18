import { afterEach, expect, test, vi } from 'vitest'
import { getSupabase } from './supabase'

afterEach(() => {
  vi.unstubAllEnvs()
})

test('explains what is missing when .env is incomplete', () => {
  vi.stubEnv('VITE_SUPABASE_URL', '')
  vi.stubEnv('VITE_SUPABASE_PUBLISHABLE_KEY', '')

  expect(() => getSupabase()).toThrow('frontend/.env')
})

test('creates the client when both values exist', () => {
  vi.stubEnv('VITE_SUPABASE_URL', 'https://example.supabase.co')
  vi.stubEnv('VITE_SUPABASE_PUBLISHABLE_KEY', 'sb_publishable_fake')

  // Creating a client makes no network call, so a fake value is enough.
  expect(getSupabase().auth).toBeDefined()
})
