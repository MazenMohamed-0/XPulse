import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import App from './App.tsx'

test('shows the app name', () => {
  render(<App />)

  expect(screen.getByRole('heading', { name: 'XPulse' })).toBeInTheDocument()
})


test('text check', ()=> {
  render(<App />)

  expect(screen.getByText(/shared achievements, real rewards/i)).toBeInTheDocument()
}

)
