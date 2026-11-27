import { createContext } from 'react'

// Just the empty "container". ProjectRequestProvider fills it, useProjectRequest reads it.
export const ProjectRequestContext = createContext(null)