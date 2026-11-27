import { createContext } from 'react'

// Just the empty "container". PrintProvider fills it, usePrint reads it.
export const PrintContext = createContext(null)