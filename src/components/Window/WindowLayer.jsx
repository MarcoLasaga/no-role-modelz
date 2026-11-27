import { AnimatePresence } from 'framer-motion'
import { getApplication } from '../../data/applicationsData'
import useMediaQuery from '../../hooks/useMediaQuery'
import useWindowManager from '../../hooks/useWindowManager'
import useWorkspace from '../../hooks/useWorkspace'
import { COMPACT_QUERY } from '../../utils/workspace'
import { Z_LAYERS } from '../../utils/zLayers'
import WindowFrame from './WindowFrame'

// Draws every open window. The layer itself ignores clicks (pointer-events-none)
// so the desktop underneath stays clickable; each window turns clicks back on.
export default function WindowLayer() {
  const {
    windows,
    stack,
    activeId,
    focusWindow,
    closeWindow,
    minimizeWindow,
    toggleMaximizeWindow,
    setWindowBounds,
  } = useWindowManager()
  const isCompact = useMediaQuery(COMPACT_QUERY)
  const workspace = useWorkspace()

  return (
    <div className="pointer-events-none absolute inset-0">
      <AnimatePresence>
        {Object.values(windows).map((win) => (
          <WindowFrame
            key={win.appId}
            win={win}
            app={getApplication(win.appId)}
            zIndex={Z_LAYERS.windowsBase + stack.indexOf(win.appId)}
            isActive={activeId === win.appId}
            isCompact={isCompact}
            workspace={workspace}
            onFocus={focusWindow}
            onClose={closeWindow}
            onMinimize={minimizeWindow}
            onToggleMaximize={toggleMaximizeWindow}
            onBoundsChange={setWindowBounds}
          />
        ))}
      </AnimatePresence>
    </div>
  )
}