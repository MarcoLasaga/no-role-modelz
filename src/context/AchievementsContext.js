import { createContext } from 'react'

// Just the empty "container". AchievementsProvider fills it, useAchievements reads it.
export const AchievementsContext = createContext(null)