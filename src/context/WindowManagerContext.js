import { createContext } from 'react'

// Just the empty "container". WindowManagerProvider fills it, useWindowManager reads it.
export const WindowManagerContext = createContext(null)