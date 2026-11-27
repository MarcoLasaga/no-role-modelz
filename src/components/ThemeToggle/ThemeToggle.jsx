import { Moon, Sun } from 'lucide-react'
import useTheme from '../../hooks/useTheme'

// Small icon button that switches between light and dark mode.
export default function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme()
  const isDark = resolvedTheme === 'dark'
  const label = isDark ? 'Switch to light mode' : 'Switch to dark mode'

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      aria-label={label}
      title={label}
      className="grid size-9 place-items-center rounded-control border border-line bg-surface/70 text-ink transition-colors hover:bg-surface"
    >
      {isDark ? <Sun size={16} aria-hidden="true" /> : <Moon size={16} aria-hidden="true" />}
    </button>
  )
}