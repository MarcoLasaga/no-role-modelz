import { useContext } from 'react'
import { AchievementsContext } from '../context/AchievementsContext'

// Usage: const { unlock, discoverEgg } = useAchievements()
//        unlock('gamer')
//        discoverEgg('my-secret', { message: 'You found it!', celebrate: true })
export default function useAchievements() {
  const context = useContext(AchievementsContext)
  if (!context) {
    throw new Error('useAchievements must be used inside <AchievementsProvider>')
  }
  return context
}