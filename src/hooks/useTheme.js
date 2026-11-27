import { useContext } from 'react'
import { ThemeContext } from '../context/ThemeContext'

// Usage: const { theme, resolvedTheme, setTheme } = useTheme()
export default function useTheme() {
  const context = useContext(ThemeContext)
  if (!context) {
    throw new Error('useTheme must be used inside <ThemeProvider>')
  }
  return context
}