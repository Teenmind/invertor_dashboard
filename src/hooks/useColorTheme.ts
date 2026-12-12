import { useEffect, useState } from 'react'

type ColorTheme = 'system' | 'light' | 'dark'
export type ResolvedTheme = 'light' | 'dark'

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
  const [preference, setPreference] = useState<ColorTheme>(savedTheme)
  const [theme, setTheme] = useState<ResolvedTheme>(() => document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light')

  useEffect(() => {
    const media = window.matchMedia(darkQuery)
    function applyTheme() {
      const resolved = preference === 'system' ? (media.matches ? 'dark' : 'light') : preference
      setTheme(resolved)
      document.documentElement.dataset.theme = resolved
      document.documentElement.style.colorScheme = resolved
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', resolved === 'dark' ? '#171717' : '#f5f7f5')
    }
    applyTheme()
    media.addEventListener('change', applyTheme)
    return () => media.removeEventListener('change', applyTheme)
  }, [preference])

  useEffect(() => {
    function syncTheme(event: StorageEvent) {
      if (event.key === storageKey || event.key === null) setPreference(savedTheme())
    }
    window.addEventListener('storage', syncTheme)
    return () => window.removeEventListener('storage', syncTheme)
  }, [])

  function toggleTheme() {
    const next = theme === 'dark' ? 'light' : 'dark'
    setPreference(next)
    setTheme(next)
    try {
      localStorage.setItem(storageKey, next)
    } catch {
      // The current tab can still use the chosen theme if storage is unavailable.
    }
  }

  return { theme, toggleTheme }
}
