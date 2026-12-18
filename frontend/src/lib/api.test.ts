import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { ApiError, apiFetch } from './api'

// Replace the real Supabase client with a fake that holds a pretend login.
const getSession = vi.fn()
vi.mock('./supabase', () => ({
  getSupabase: () => ({ auth: { getSession } }),
}))

const fetchMock = vi.fn()

beforeEach(() => {
  vi.stubEnv('VITE_API_URL', 'http://api.test')
  vi.stubGlobal('fetch', fetchMock)
  getSession.mockResolvedValue({ data: { session: { access_token: 'abc123' } } })
})

afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
  vi.clearAllMocks()
})

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status })
}

test('sends the login token and returns the JSON answer', async () => {
  fetchMock.mockResolvedValue(jsonResponse({ display_name: 'Sam' }))

  const result = await apiFetch('/me')

  expect(result).toEqual({ display_name: 'Sam' })
  const [url, options] = fetchMock.mock.calls[0]
  expect(url).toBe('http://api.test/me')
  expect(options.headers.get('Authorization')).toBe('Bearer abc123')
})

test('sends no Authorization header when nobody is logged in', async () => {
  getSession.mockResolvedValue({ data: { session: null } })
  fetchMock.mockResolvedValue(jsonResponse({}))

  await apiFetch('/me')

  expect(fetchMock.mock.calls[0][1].headers.has('Authorization')).toBe(false)
})

test('turns the backend error shape into an ApiError', async () => {
  fetchMock.mockResolvedValue(
    jsonResponse({ code: 'not_authenticated', message: 'Log in to continue.' }, 401),
  )

  await expect(apiFetch('/me')).rejects.toMatchObject({
    status: 401,
    code: 'not_authenticated',
    message: 'Log in to continue.',
  })
})

test('copes with an error that is not JSON', async () => {
  fetchMock.mockResolvedValue(new Response('Bad gateway', { status: 502 }))

  await expect(apiFetch('/me')).rejects.toMatchObject({ status: 502, code: 'unknown_error' })
})

test('reports an unreachable server as a network_error', async () => {
  fetchMock.mockRejectedValue(new TypeError('Failed to fetch'))

  const result = apiFetch('/me')

  await expect(result).rejects.toBeInstanceOf(ApiError)
  await expect(result).rejects.toMatchObject({ code: 'network_error' })
})
