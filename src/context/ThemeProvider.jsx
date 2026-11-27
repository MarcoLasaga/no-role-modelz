import { useEffect, useMemo, useState } from 'react'
import { ThemeContext } from './ThemeContext'
import useLocalStorage from '../hooks/useLocalStorage'
import { STORAGE_KEYS } from '../utils/storageKeys'

const DARK_QUERY = '(prefers-color-scheme: dark)'

function getSystemTheme() {
  return window.matchMedia(DARK_QUERY).matches ? 'dark' : 'light'
}

export default function ThemeProvider({ children }) {
  // "theme" is the visitor's choice: 'light', 'dark', or 'system'.
  const [theme, setTheme] = useLocalStorage(STORAGE_KEYS.theme, 'system')
  const [systemTheme, setSystemTheme] = useState(getSystemTheme)

  // Follow the device setting live while the choice is 'system'.
  useEffect(() => {
    const media = window.matchMedia(DARK_QUERY)
    const handleChange = (event) => setSystemTheme(event.matches ? 'dark' : 'light')
    media.addEventListener('change', handleChange)
    return () => media.removeEventListener('change', handleChange)
  }, [])

  // "resolvedTheme" is what is actually shown: always 'light' or 'dark'.
  const resolvedTheme = theme === 'system' ? systemTheme : theme

  // Put the "dark" class on <html> so the CSS variables switch.
  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', resolvedTheme === 'dark')
    root.style.colorScheme = resolvedTheme // Makes scrollbars and inputs match.
  }, [resolvedTheme])

  const value = useMemo(
    () => ({ theme, resolvedTheme, setTheme }),
    [theme, resolvedTheme, setTheme],
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}