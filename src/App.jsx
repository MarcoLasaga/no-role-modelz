import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, MotionConfig } from 'framer-motion'
import { preloadAllApps } from './applications/appRegistry'
import BootScreen from './components/BootScreen/BootScreen'
import Desktop from './components/Desktop/Desktop'
import DesktopPet from './components/DesktopPet/DesktopPet'
import EasterEggEffect from './components/EasterEggEffect/EasterEggEffect'
import ErrorBoundary from './components/ErrorBoundary/ErrorBoundary'
import FloatingAssistantButton from './components/FloatingAssistantButton/FloatingAssistantButton'
import MobileShell from './components/Mobile/MobileShell'
import NotificationToasts from './components/NotificationCenter/NotificationToasts'
import PrintRoot from './components/Print/PrintRoot'
import ScreensaverLayer from './components/Screensaver/ScreensaverLayer'
import useDeviceMode from './hooks/useDeviceMode'
import usePreferences from './hooks/usePreferences'
import useStartupEvents from './hooks/useStartupEvents'

// The last line of defense: if the whole desktop crashes, show this instead of a blank page.
function CrashScreen() {
  return (
    <div role="alert" className="grid h-full place-items-center bg-desktop p-6 text-center text-ink">
      <div>
        <p className="font-display text-4xl italic">something went wrong</p>
        <p className="mt-3 text-sm text-ink-muted">
          The desktop hit an unexpected problem. Your notes and settings are safe.
        </p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-4 rounded-control border border-line px-4 py-2 text-sm transition-colors hover:bg-surface"
        >
          Reload
        </button>
      </div>
    </div>
  )
}

export default function App() {
  const { preferences } = usePreferences()
  const deviceMode = useDeviceMode() // 'phone' | 'tablet' | 'desktop'
  const shellRef = useRef(null)

  // The startup intro always plays when someone arrives. There is no skip.
  const [isBooting, setIsBooting] = useState(true)

  // Welcome notification, First Boot achievement, and so on, once the intro is over.
  useStartupEvents(isBooting, deviceMode)

  // While the intro is showing, everything underneath must not be reachable with Tab
  // or by screen readers. ("inert" switches a whole area off.)
  useEffect(() => {
    if (shellRef.current) shellRef.current.inert = isBooting
  }, [isBooting])

  // After the intro, quietly download the code for every app while the browser is idle,
  // so apps open instantly. Skipped if the visitor turned on their browser's Data Saver.
  useEffect(() => {
    if (isBooting || navigator.connection?.saveData) return
    const schedule = window.requestIdleCallback ?? ((callback) => window.setTimeout(callback, 1500))
    const cancel = window.cancelIdleCallback ?? window.clearTimeout
    const handle = schedule(preloadAllApps)
    return () => cancel(handle)
  }, [isBooting])

  return (
    // reducedMotion: "user" follows the device setting; "always" is our own Settings > Desktop animations switch.
    <MotionConfig reducedMotion={preferences.animationsEnabled ? 'user' : 'always'}>
      <main className="h-full">
        <ErrorBoundary fallback={() => <CrashScreen />}>
          <div ref={shellRef} className="h-full">
            {deviceMode === 'desktop' ? (
              <>
                <Desktop onReplayBoot={() => setIsBooting(true)} />
                <DesktopPet />
                <FloatingAssistantButton />
                <NotificationToasts />
              </>
            ) : (
              <MobileShell variant={deviceMode} />
            )}
            <EasterEggEffect />
            <ScreensaverLayer />
          </div>
          <AnimatePresence>
            {isBooting && <BootScreen key="boot" onFinish={() => setIsBooting(false)} />}
          </AnimatePresence>
          {/* The printable portfolio. Invisible on screen, and the only thing that prints. */}
          <PrintRoot />
        </ErrorBoundary>
      </main>
    </MotionConfig>
  )
}