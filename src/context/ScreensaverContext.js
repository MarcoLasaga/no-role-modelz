import { createContext } from 'react'

// Just the empty "container". ScreensaverProvider fills it, useScreensaver reads it.
export const ScreensaverContext = createContext(null)