import react from '@vitejs/plugin-react'
// Same defineConfig as Vite's, but it also knows about the "test" section.
import { defineConfig } from 'vitest/config'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom', // a simulated browser DOM inside Node
    setupFiles: './src/setupTests.ts',
  },
})
