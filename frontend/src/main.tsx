import '@fontsource/inter/400.css'
import '@fontsource/inter/600.css'
import '@fontsource/press-start-2p'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import App from './App.tsx'
import { applyTheme, getSavedTheme } from './lib/theme'
import './styles/tokens.css'
import './styles/base.css'

// Before the first render, so the page never flashes the wrong theme.
applyTheme(getSavedTheme())

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {/* The router reads the address bar and tells the app when the URL changes. */}
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
