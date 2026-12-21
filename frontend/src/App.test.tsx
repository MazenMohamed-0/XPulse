import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { expect, test } from 'vitest'
import App from './App.tsx'

// App now contains routes, so it must be rendered inside a router.
test('shows the app name', () => {
  render(
    <MemoryRouter>
      <App />
    </MemoryRouter>,
  )

  expect(screen.getByRole('heading', { name: 'XPulse' })).toBeInTheDocument()
})


test('text check', ()=> {
  render(
    <MemoryRouter>
      <App />
    </MemoryRouter>,
  )

  expect(screen.getByText(/shared achievements, real rewards/i)).toBeInTheDocument()
}

)
