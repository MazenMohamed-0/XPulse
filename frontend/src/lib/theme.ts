export type Theme = 'light' | 'dark'

const STORAGE_KEY = 'xpulse-theme'

/** The theme saved last time. Light if nothing is saved or storage is blocked. */
export function getSavedTheme(): Theme {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'dark' ? 'dark' : 'light'
  } catch {
    // Some browsers block storage (private mode, strict settings).
    return 'light'
  }
}

/** Switch the page. tokens.css reacts to the data-theme attribute. */
export function applyTheme(theme: Theme): void {
  document.documentElement.dataset.theme = theme
}

/** Switch the page and remember the choice. */
export function setTheme(theme: Theme): void {
  applyTheme(theme)
  try {
    localStorage.setItem(STORAGE_KEY, theme)
  } catch {
    // Not saved, but the page still switched. That is good enough.
  }
}
