import { useContext } from 'react'
import { ScreensaverContext } from '../context/ScreensaverContext'

// Usage: const { isActive, start, stop } = useScreensaver()
export default function useScreensaver() {
  const context = useContext(ScreensaverContext)
  if (!context) {
    throw new Error('useScreensaver must be used inside <ScreensaverProvider>')
  }
  return context
}