import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import { Card } from './Card'

test('shows the content it is given', () => {
  render(<Card>Hello</Card>)

  expect(screen.getByText('Hello')).toBeInTheDocument()
})
