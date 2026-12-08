import type { ColorTheme } from '../hooks/useColorTheme'

interface Props {
  theme: ColorTheme
  onChange: (theme: ColorTheme) => void
}

export function ThemeSelect({ theme, onChange }: Props) {
  return <label className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-neutral-300">
    <span className="hidden sm:inline">Theme</span>
    <select aria-label="Color theme" value={theme} onChange={(event) => onChange(event.target.value as ColorTheme)} className="rounded-lg border border-slate-200 dark:border-neutral-700 bg-white dark:bg-graphite-raised px-2 py-1.5 text-sm text-slate-700 dark:text-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-700 dark:focus-visible:outline-violet-300">
      <option value="system">System</option>
      <option value="light">Light</option>
      <option value="dark">Dark</option>
    </select>
  </label>
}
