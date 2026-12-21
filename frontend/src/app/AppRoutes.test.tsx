import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { afterEach, expect, test, vi } from 'vitest'
import { AppRoutes } from './AppRoutes'

// Fake Supabase, as in the screen tests. Only the login test below uses it.
const signInWithPassword = vi.fn()
vi.mock('../lib/supabase', () => ({
  getSupabase: () => ({ auth: { signInWithPassword } }),
}))

afterEach(() => {
  vi.clearAllMocks()
})

// MemoryRouter is a fake address bar: it starts at the path we give and needs no browser.
function renderAt(path: string) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <AppRoutes />
    </MemoryRouter>,
  )
}

test('/login shows the login screen', () => {
  renderAt('/login')

  expect(screen.getByRole('button', { name: 'LOG IN' })).toBeInTheDocument()
})

test('/register shows the register screen', () => {
  renderAt('/register')

  expect(screen.getByRole('button', { name: 'CREATE ACCOUNT' })).toBeInTheDocument()
})

test('an unknown address goes to the login screen', () => {
  renderAt('/nowhere')

  expect(screen.getByRole('button', { name: 'LOG IN' })).toBeInTheDocument()
})

test('the Register link on the login screen opens the register screen', async () => {
  renderAt('/login')

  await userEvent.click(screen.getByRole('button', { name: 'Register' }))

  expect(screen.getByRole('button', { name: 'CREATE ACCOUNT' })).toBeInTheDocument()
})

test('the log in link on the register screen goes back to login', async () => {
  renderAt('/register')

  await userEvent.click(screen.getByRole('button', { name: 'Already have an account? Log in' }))

  expect(screen.getByRole('button', { name: 'LOG IN' })).toBeInTheDocument()
})

test('a successful login leaves the login screen for the home page', async () => {
  signInWithPassword.mockResolvedValue({ error: null })
  renderAt('/login')

  await userEvent.type(screen.getByLabelText('EMAIL'), 'sam@example.com')
  await userEvent.type(screen.getByLabelText('PASSWORD'), 'secret123')
  await userEvent.click(screen.getByRole('button', { name: 'LOG IN' }))

  expect(await screen.findByRole('heading', { name: 'XPulse' })).toBeInTheDocument()
})
