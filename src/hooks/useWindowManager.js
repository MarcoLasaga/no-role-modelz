import { useContext } from 'react'
import { WindowManagerContext } from '../context/WindowManagerContext'

// Usage: const { windows, activeId, openWindow, closeWindow } = useWindowManager()
export default function useWindowManager() {
  const context = useContext(WindowManagerContext)
  if (!context) {
    throw new Error('useWindowManager must be used inside <WindowManagerProvider>')
  }
  return context
}