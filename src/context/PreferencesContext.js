import { createContext } from 'react'

// Just the empty "container". PreferencesProvider fills it, usePreferences reads it.
export const PreferencesContext = createContext(null)