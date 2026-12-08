// Runs before every test file (see vite.config.ts).

// Adds DOM matchers to expect(), such as toBeInTheDocument().
import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

// Remove rendered components after each test so tests don't affect each other.
afterEach(() => {
  cleanup()
})
