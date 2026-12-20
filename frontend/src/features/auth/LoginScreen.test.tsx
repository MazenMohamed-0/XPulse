import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, test, vi } from 'vitest'
import { LoginScreen } from './LoginScreen'

// A fake Supabase: we control what signInWithPassword answers, and nothing touches the network.
const signInWithPassword = vi.fn()
vi.mock('../../lib/supabase', () => ({
  getSupabase: () => ({ auth: { signInWithPassword } }),
}))

afterEach(() => {
  vi.clearAllMocks()
})

// vi.fn() makes a spy: a function that records how it was called.
function setup() {
  const onLoggedIn = vi.fn()
  const onForgotPassword = vi.fn()
  const onRegister = vi.fn()
  render(
    <LoginScreen
      onLoggedIn={onLoggedIn}
      onForgotPassword={onForgotPassword}
      onRegister={onRegister}
    />,
  )
  return { onLoggedIn, onForgotPassword, onRegister }
}

async function fillAndSubmit(email: string, password: string) {
  await userEvent.type(screen.getByLabelText('EMAIL'), email)
  await userEvent.type(screen.getByLabelText('PASSWORD'), password)
  await userEvent.click(screen.getByRole('button', { name: 'LOG IN' }))
}

test('logs in with the typed email and password', async () => {
  signInWithPassword.mockResolvedValue({ error: null })
  const { onLoggedIn } = setup()

  await fillAndSubmit('sam@example.com', 'secret123')

  expect(signInWithPassword).toHaveBeenCalledWith({
    email: 'sam@example.com',
    password: 'secret123',
  })
  expect(onLoggedIn).toHaveBeenCalledOnce()
})

test('a wrong password shows a message and does not log in', async () => {
  signInWithPassword.mockResolvedValue({ error: { code: 'invalid_credentials' } })
  const { onLoggedIn } = setup()

  await fillAndSubmit('sam@example.com', 'wrong-password')

  expect(await screen.findByRole('alert')).toHaveTextContent('Wrong email or password.')
  expect(onLoggedIn).not.toHaveBeenCalled()
})

test('any other failure shows a general message', async () => {
  signInWithPassword.mockResolvedValue({ error: { code: 'unexpected_failure' } })
  const { onLoggedIn } = setup()

  await fillAndSubmit('sam@example.com', 'secret123')

  expect(await screen.findByRole('alert')).toHaveTextContent('Could not log in. Try again.')
  expect(onLoggedIn).not.toHaveBeenCalled()
})

test('empty fields show a message and never call Supabase', async () => {
  const { onLoggedIn } = setup()

  await userEvent.click(screen.getByRole('button', { name: 'LOG IN' }))

  expect(screen.getByRole('alert')).toHaveTextContent('Enter your email and password.')
  expect(signInWithPassword).not.toHaveBeenCalled()
  expect(onLoggedIn).not.toHaveBeenCalled()
})

test('the button is disabled while the login is in progress', async () => {
  // A promise we never finish, so the screen stays in the "waiting" state.
  signInWithPassword.mockReturnValue(new Promise(() => {}))
  setup()

  await fillAndSubmit('sam@example.com', 'secret123')

  expect(screen.getByRole('button', { name: 'LOGGING IN...' })).toBeDisabled()
})

test('the links call the functions the parent gave', async () => {
  const { onForgotPassword, onRegister } = setup()

  await userEvent.click(screen.getByRole('button', { name: 'Forgot your password?' }))
  await userEvent.click(screen.getByRole('button', { name: 'Register' }))

  expect(onForgotPassword).toHaveBeenCalledOnce()
  expect(onRegister).toHaveBeenCalledOnce()
})
