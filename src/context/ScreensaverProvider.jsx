import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ScreensaverContext } from './ScreensaverContext'
import usePreferences from '../hooks/usePreferences'
import useWindowManager from '../hooks/useWindowManager'

const ACTIVITY_EVENTS = ['pointermove', 'pointerdown', 'keydown', 'wheel', 'touchstart']

// Starts the screensaver after the visitor has been idle for the time chosen in Settings.
// Any activity (moving, clicking, typing, scrolling) restarts the countdown, so it never
// interrupts typing. It also waits while the Games window is open.
export default function ScreensaverProvider({ children }) {
  const { preferences } = usePreferences()
  const { windows } = useWindowManager()
  const [isActive, setIsActive] = useState(false)

  const minutes = preferences.screensaverMinutes
  const timeoutRef = useRef(null)

  // True while a game window is open and not minimized (the visitor may be mid-game).
  const isGameOpenRef = useRef(false)
  useEffect(() => {
    const games = windows.games
    isGameOpenRef.current = Boolean(games && !games.isMinimized)
  })

  useEffect(() => {
    if (!minutes || isActive) return

    function armTimer() {
      clearTimeout(timeoutRef.current)
      timeoutRef.current = setTimeout(() => {
        if (isGameOpenRef.current) {
          armTimer() // a game is open: check again after another idle period
          return
        }
        setIsActive(true)
      }, minutes * 60 * 1000)
    }

    armTimer()
    ACTIVITY_EVENTS.forEach((name) => window.addEventListener(name, armTimer, { passive: true }))
    return () => {
      clearTimeout(timeoutRef.current)
      ACTIVITY_EVENTS.forEach((name) => window.removeEventListener(name, armTimer))
    }
  }, [minutes, isActive])

  const start = useCallback(() => setIsActive(true), [])
  const stop = useCallback(() => setIsActive(false), [])

  const value = useMemo(() => ({ isActive, start, stop }), [isActive, start, stop])

  return <ScreensaverContext.Provider value={value}>{children}</ScreensaverContext.Provider>
}