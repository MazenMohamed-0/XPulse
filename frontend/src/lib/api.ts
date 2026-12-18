import { getSupabase } from './supabase'

/** What the backend sends when something goes wrong: {"code": ..., "message": ...}. */
export class ApiError extends Error {
  status: number
  code: string

  constructor(status: number, code: string, message: string) {
    super(message)
    this.status = status // 401, 404, 409 ...
    this.code = code // for our code to check, like "not_authenticated"
  }
}

/** Call our backend. Adds the login token, and throws an ApiError on any failure. */
export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  // Read the saved login. The backend checks the token properly, so we only pass it on.
  const { data } = await getSupabase().auth.getSession()
  const token = data.session?.access_token

  const headers = new Headers(init.headers)
  if (token) headers.set('Authorization', `Bearer ${token}`)
  if (init.body) headers.set('Content-Type', 'application/json')

  let response: Response
  try {
    response = await fetch(`${import.meta.env.VITE_API_URL}${path}`, { ...init, headers })
  } catch {
    // fetch only fails like this when the request never got an answer.
    throw new ApiError(0, 'network_error', 'Cannot reach the server.')
  }

  if (!response.ok) {
    const body = await response.json().catch(() => null)
    throw new ApiError(
      response.status,
      body?.code ?? 'unknown_error',
      body?.message ?? 'Something went wrong.',
    )
  }
  return response.json() as Promise<T>
}
