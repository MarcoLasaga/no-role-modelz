import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { getWallpaperStyle } from '../../data/wallpapers'
import useNotifications from '../../hooks/useNotifications'
import usePreferences from '../../hooks/usePreferences'
import useTheme from '../../hooks/useTheme'
import useWindowManager from '../../hooks/useWindowManager'
import HomeIndicator from './HomeIndicator'
import MobileAppLayer from './MobileAppLayer'
import MobileHome from './MobileHome'
import MobileNotificationBanners from './MobileNotificationBanners'
import MobileNotificationSheet from './MobileNotificationSheet'
import MobileSearch from './MobileSearch'
import StatusBar from './StatusBar'

// The phone and tablet version of the same operating system.
//   variant: 'phone' or 'tablet'
// It uses the SAME window manager as the desktop, so the same apps, notifications and
// achievements work. The only difference is how things are shown: icons on a home screen,
// and the active app full-screen.
export default function MobileShell({ variant }) {
  const { resolvedTheme } = useTheme()
  const { preferences, customWallpaper } = usePreferences()
  const { activeId, openWindow, closeWindow, minimizeAllWindows } = useWindowManager()
  const { isCenterOpen, toggleCenter, closeCenter, unreadCount } = useNotifications()

  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const originsRef = useRef({}) // appId -> where its icon was (for the zoom animation)
  const homeRef = useRef(null)

  // While an app is on screen, the home screen underneath must not be reachable with Tab.
  useEffect(() => {
    if (homeRef.current) homeRef.current.inert = Boolean(activeId)
  }, [activeId])

  // Opening an app remembers the icon's position so the app can zoom out of it.
  const openApp = useCallback(
    (appId, iconRect) => {
      if (iconRect) {
        originsRef.current[appId] = {
          x: iconRect.left + iconRect.width / 2,
          y: iconRect.top + iconRect.height / 2,
        }
      }
      setIsSearchOpen(false)
      openWindow(appId)
    },
    [openWindow],
  )

  const closeSearch = useCallback(() => setIsSearchOpen(false), [])

  const wallpaperStyle = getWallpaperStyle(preferences.wallpaperId, resolvedTheme, customWallpaper)

  return (
    <div className="fixed inset-0 select-none overflow-hidden" style={wallpaperStyle}>
      <div ref={homeRef} className="absolute inset-0">
        <MobileHome variant={variant} onOpenApp={openApp} onOpenSearch={() => setIsSearchOpen(true)} />
      </div>

      <MobileAppLayer
        variant={variant}
        originsRef={originsRef}
        onHome={minimizeAllWindows}
        onClose={closeWindow}
      />

      <StatusBar unreadCount={unreadCount} onOpenNotifications={toggleCenter} />
      <HomeIndicator isInteractive={Boolean(activeId)} onHome={minimizeAllWindows} />
      <MobileNotificationBanners />

      <AnimatePresence>
        {isSearchOpen && <MobileSearch key="search" onClose={closeSearch} onOpenApp={openApp} />}
      </AnimatePresence>
      <AnimatePresence>
        {isCenterOpen && <MobileNotificationSheet key="notifications" onClose={closeCenter} />}
      </AnimatePresence>
    </div>
  )
}