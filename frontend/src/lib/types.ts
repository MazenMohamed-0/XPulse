// The shapes of what the API sends back, written by hand.
// Each type mirrors a Pydantic schema in backend/app/schemas/.
// If a backend schema changes, change the matching type here in the same commit.

/** Mirrors `ProfileResponse` (backend/app/schemas/profile.py), the answer of GET /me. */
export type Profile = {
  id: string // a UUID, sent as text
  display_name: string
  created_at: string // a date and time, sent as text like "2026-12-18T10:30:00Z"
}
