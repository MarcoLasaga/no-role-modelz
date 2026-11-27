import { createContext } from 'react'

// Just the empty "container". ThemeProvider fills it, useTheme reads it.
export const ThemeContext = createContext(null)