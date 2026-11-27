import { AnimatePresence } from 'framer-motion'
import { getApplication } from '../../data/applicationsData'
import useWindowManager from '../../hooks/useWindowManager'
import { Z_LAYERS } from '../../utils/zLayers'
import MobileAppView from './MobileAppView'

// Draws every open app full-screen (only the active one is visible).
// originsRef remembers where each app's icon was, so it can zoom out of it and back in.
export default function MobileAppLayer({ variant, originsRef, onHome, onClose }) {
  const { windows, stack, activeId } = useWindowManager()

  return (
    <AnimatePresence>
      {Object.values(windows).map((win) => {
        const app = getApplication(win.appId)
        // If the app was opened without tapping an icon (assistant, terminal, search), grow from the bottom center.
        const origin = originsRef.current[win.appId] ?? {
          x: window.innerWidth / 2,
          y: window.innerHeight - 80,
        }
        return (
          <MobileAppView
            key={win.appId}
            win={win}
            app={app}
            zIndex={Z_LAYERS.windowsBase + stack.indexOf(win.appId)}
            isActive={activeId === win.appId}
            variant={variant}
            origin={origin}
            onHome={onHome}
            onClose={onClose}
          />
        )
      })}
    </AnimatePresence>
  )
}