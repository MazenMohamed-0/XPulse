import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'
import { TextInput } from './TextInput'

test('the label is connected to the input', () => {
  render(<TextInput label="Email" />)

  // Finds the input through its label, like a person or a screen reader would.
  expect(screen.getByLabelText('Email')).toBeInTheDocument()
})

test('passes normal input props through', async () => {
  render(<TextInput label="Password" type="password" />)
  const input = screen.getByLabelText('Password')

  await userEvent.type(input, 'secret12')

  expect(input).toHaveAttribute('type', 'password')
  expect(input).toHaveValue('secret12')
})

test('shows an error and marks the field as invalid', () => {
  render(<TextInput label="Password" error="At least 8 characters." />)

  expect(screen.getByRole('alert')).toHaveTextContent('At least 8 characters.')
  expect(screen.getByLabelText('Password')).toBeInvalid()
  expect(screen.getByLabelText('Password')).toHaveAccessibleDescription('At least 8 characters.')
})

test('shows no error when there is none', () => {
  render(<TextInput label="Password" />)

  expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  expect(screen.getByLabelText('Password')).toBeValid()
})
