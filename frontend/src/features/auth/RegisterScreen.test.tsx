import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, test, vi } from 'vitest'
import { RegisterScreen } from './RegisterScreen'

const signUp = vi.fn()

vi.mock('../../lib/supabase', () => ({
  getSupabase: () => ({ auth: { signUp } }),
}))

afterEach(() => {
  vi.clearAllMocks()
})

function setup() {
  const onRegistered = vi.fn()
  const onLogin = vi.fn()

  render(
    <RegisterScreen
      onRegistered={onRegistered}
      onLogin={onLogin}
    />,
  )

  return { onRegistered, onLogin }
}

async function fillAndSubmit(
  displayName: string,
  email: string,
  password: string,
) {
  await userEvent.type(screen.getByLabelText('DISPLAY NAME'), displayName)
  await userEvent.type(screen.getByLabelText('EMAIL'), email)
  await userEvent.type(screen.getByLabelText('PASSWORD'), password)
  await userEvent.click(
    screen.getByRole('button', { name: 'CREATE ACCOUNT' }),
  )
}

test('registers with the typed details', async () => {
  signUp.mockResolvedValue({ error: null })
  const { onRegistered } = setup()

  await fillAndSubmit('Sam', 'sam@example.com', 'secret123')

  expect(signUp).toHaveBeenCalledWith({
    email: 'sam@example.com',
    password: 'secret123',
    options: {
      data: {
        display_name: 'Sam',
      },
    },
  })

  expect(onRegistered).toHaveBeenCalledOnce()
})

test('empty fields show a message and never call Supabase', async () => {
  const { onRegistered } = setup()

  await userEvent.click(
    screen.getByRole('button', { name: 'CREATE ACCOUNT' }),
  )

  expect(screen.getByRole('alert')).toHaveTextContent(
    'Enter your display name, email, and password.',
  )
  expect(signUp).not.toHaveBeenCalled()
  expect(onRegistered).not.toHaveBeenCalled()
})

test('password shorter than 8 characters is rejected', async () => {
  setup()

  await fillAndSubmit('Sam', 'sam@example.com', 'short')

  expect(screen.getByRole('alert')).toHaveTextContent(
    'Password must be at least 8 characters.',
  )
  expect(signUp).not.toHaveBeenCalled()
})

test('an existing account shows a specific message', async () => {
  signUp.mockResolvedValue({
    error: { code: 'user_already_exists' },
  })
  const { onRegistered } = setup()

  await fillAndSubmit('Sam', 'sam@example.com', 'secret123')

  expect(await screen.findByRole('alert')).toHaveTextContent(
    'An account with this email already exists.',
  )
  expect(onRegistered).not.toHaveBeenCalled()
})

test('any other Supabase failure shows a general message', async () => {
  signUp.mockResolvedValue({
    error: { code: 'unexpected_failure' },
  })
  const { onRegistered } = setup()

  await fillAndSubmit('Sam', 'sam@example.com', 'secret123')

  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Could not create your account. Try again.',
  )
  expect(onRegistered).not.toHaveBeenCalled()
})

test('unexpected exceptions show a general message', async () => {
  signUp.mockRejectedValue(new Error('Unexpected error'))
  const { onRegistered } = setup()

  await fillAndSubmit('Sam', 'sam@example.com', 'secret123')

  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Could not create your account. Try again.',
  )
  expect(onRegistered).not.toHaveBeenCalled()
})

test('the button is disabled while registration is in progress', async () => {
  signUp.mockReturnValue(new Promise(() => {}))
  setup()

  await fillAndSubmit('Sam', 'sam@example.com', 'secret123')

  expect(
    screen.getByRole('button', { name: 'REGISTERING...' }),
  ).toBeDisabled()
})

test('the login link calls the function provided by the parent', async () => {
  const { onLogin } = setup()

  await userEvent.click(
    screen.getByRole('button', {
      name: 'Already have an account? Log in',
    }),
  )

  expect(onLogin).toHaveBeenCalledOnce()
})
