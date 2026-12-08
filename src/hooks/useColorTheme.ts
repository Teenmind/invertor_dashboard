import { useEffect, useState } from 'react'

export type ColorTheme = 'system' | 'light' | 'dark'

const storageKey = 'inverter-color-theme'
const darkQuery = '(prefers-color-scheme: dark)'

function savedTheme(): ColorTheme {
  try {
    const value = localStorage.getItem(storageKey)
    return value === 'light' || value === 'dark' ? value : 'system'
  } catch {
    return 'system'
  }
}

export function useColorTheme() {
  const [theme, setTheme] = useState<ColorTheme>(savedTheme)

  useEffect(() => {
    const media = window.matchMedia(darkQuery)
    function applyTheme() {
      const resolved = theme === 'system' ? (media.matches ? 'dark' : 'light') : theme
      document.documentElement.dataset.theme = resolved
      document.documentElement.style.colorScheme = resolved
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', resolved === 'dark' ? '#171717' : '#f5f7f5')
    }
    applyTheme()
    media.addEventListener('change', applyTheme)
    return () => media.removeEventListener('change', applyTheme)
  }, [theme])

  useEffect(() => {
    function syncTheme(event: StorageEvent) {
      if (event.key === storageKey || event.key === null) setTheme(savedTheme())
    }
    window.addEventListener('storage', syncTheme)
    return () => window.removeEventListener('storage', syncTheme)
  }, [])

  function chooseTheme(next: ColorTheme) {
    setTheme(next)
    try {
      if (next === 'system') localStorage.removeItem(storageKey)
      else localStorage.setItem(storageKey, next)
    } catch {
      // The current tab can still use the chosen theme if storage is unavailable.
    }
  }

  return { theme, chooseTheme }
}
