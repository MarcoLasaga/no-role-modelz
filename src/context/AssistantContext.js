import { createContext } from 'react'

// Just the empty "container". AssistantProvider fills it, useAssistant reads it.
export const AssistantContext = createContext(null)