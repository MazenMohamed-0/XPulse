import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'
import { Button } from './Button'

test('shows its label and calls onClick when clicked', async () => {
  const onClick = vi.fn()
  render(<Button onClick={onClick}>Save</Button>)

  await userEvent.click(screen.getByRole('button', { name: 'Save' }))

  expect(onClick).toHaveBeenCalledTimes(1)
})

test('does nothing when disabled', async () => {
  const onClick = vi.fn()
  render(
    <Button onClick={onClick} disabled>
      Save
    </Button>,
  )

  await userEvent.click(screen.getByRole('button', { name: 'Save' }))

  expect(onClick).not.toHaveBeenCalled()
})

test('does not submit a form unless it is a submit button', async () => {
  const onSubmit = vi.fn((event) => event.preventDefault())
  render(
    <form onSubmit={onSubmit}>
      <Button>Plain</Button>
      <Button type="submit">Send</Button>
    </form>,
  )

  await userEvent.click(screen.getByRole('button', { name: 'Plain' }))
  expect(onSubmit).not.toHaveBeenCalled()

  await userEvent.click(screen.getByRole('button', { name: 'Send' }))
  expect(onSubmit).toHaveBeenCalledTimes(1)
})
