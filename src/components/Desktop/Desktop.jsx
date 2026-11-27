import { useCallback, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Image as ImageIcon, Info, Monitor, RefreshCw } from 'lucide-react'

import AboutThisComputer from '../AboutThisComputer/AboutThisComputer'
import ContextMenu from '../ContextMenu/ContextMenu'
import DesktopIcon from '../DesktopIcon/DesktopIcon'
import Dock from '../Dock/Dock'
import NoticeToast from '../NoticeToast/NoticeToast'
import NotificationCenter from '../NotificationCenter/NotificationCenter'
import ThemeToggle from '../ThemeToggle/ThemeToggle'
import WindowLayer from '../Window/WindowLayer'
import DesktopClock from './DesktopClock'

import { DESKTOP_APPS } from '../../data/applicationsData'
import { WALLPAPERS, getWallpaperStyle } from '../../data/wallpapers'
import useLocalStorage from '../../hooks/useLocalStorage'
import useLongPress from '../../hooks/useLongPress'
import useMediaQuery from '../../hooks/useMediaQuery'
import usePreferences from '../../hooks/usePreferences'
import useTheme from '../../hooks/useTheme'
import useWindowManager from '../../hooks/useWindowManager'
import { STORAGE_KEYS } from '../../utils/storageKeys'
import { COMPACT_QUERY } from '../../utils/workspace'
import { Z_LAYERS } from '../../utils/zLayers'

// The main screen: wallpaper, clock, icons, windows, dock, right-click menu and dialogs.
export default function Desktop({ onReplayBoot }) {
  const { resolvedTheme } = useTheme()
  const { preferences, setPreference, customWallpaper } = usePreferences()
  const { windows, activeId, openWindow, toggleWindow } = useWindowManager()
  const isCompact = useMediaQuery(COMPACT_QUERY) // phones: icons become a grid

  const [selectedIconId, setSelectedIconId] = useState(null)
  const [refreshKey, setRefreshKey] = useState(0)
  const [menu, setMenu] = useState(null) // { x, y } while the right-click menu is open
  const [isAboutOpen, setIsAboutOpen] = useState(false)
  const [notice, setNotice] = useState(null)
  const [savedPositions, setSavedPositions] = useLocalStorage(STORAGE_KEYS.iconPositions, {})

  const iconAreaRef = useRef(null)
  const noticeCounter = useRef(0)

  const wallpaperStyle = getWallpaperStyle(preferences.wallpaperId, resolvedTheme, customWallpaper)

  // ----- Notices -----
  const showNotice = useCallback((message) => {
    noticeCounter.current += 1
    setNotice({ id: noticeCounter.current, message })
  }, [])
  const dismissNotice = useCallback(() => setNotice(null), [])

  // ----- Desktop icons -----
  const handleIconMove = useCallback(
    (appId, position) => setSavedPositions((previous) => ({ ...previous, [appId]: position })),
    [setSavedPositions],
  )

  // Clicking empty space (anything that is not an icon) clears the selection.
  function handleDesktopPointerDown(event) {
    if (!event.target.closest('[data-desktop-icon]')) setSelectedIconId(null)
  }

  // ----- Right-click menu (and its touch-screen twin: press and hold) -----
  function handleContextMenu(event) {
    // The dock, icons, windows and dialogs mark themselves so the normal browser menu is used there.
    if (event.target.closest('[data-no-desktop-menu]')) return
    event.preventDefault()
    setMenu({ x: event.clientX, y: event.clientY })
  }
  const closeMenu = useCallback(() => setMenu(null), [])

  const longPress = useLongPress(({ x, y }) => setMenu({ x, y }), {
    shouldIgnore: (event) => Boolean(event.target.closest('[data-no-desktop-menu]')),
  })

  function handleRefresh() {
    setSelectedIconId(null)
    setRefreshKey((key) => key + 1) // a new key remounts the desktop layer, replaying its fade-in
  }

  // Cycles through the built-in wallpapers (the visitor's own image is chosen in Settings).
  function handleChangeWallpaper() {
    const currentIndex = WALLPAPERS.findIndex((item) => item.id === preferences.wallpaperId)
    const next = WALLPAPERS[(currentIndex + 1) % WALLPAPERS.length]
    setPreference('wallpaperId', next.id)
    showNotice(`Wallpaper changed to ${next.name}.`)
  }

  const menuItems = [
    { id: 'refresh', label: 'Refresh Desktop', icon: RefreshCw, onSelect: handleRefresh },
    { id: 'wallpaper', label: 'Change Wallpaper', icon: ImageIcon, onSelect: handleChangeWallpaper },
    { id: 'separator', separator: true },
    { id: 'display', label: 'Display Settings', icon: Monitor, onSelect: () => openWindow('settings') },
    {
      id: 'about',
      label: 'About This Computer',
      icon: Info,
      onSelect: () => setIsAboutOpen(true),
    },
  ]

  return (
    <div
      className="relative h-full w-full select-none overflow-hidden [-webkit-touch-callout:none]"
      style={wallpaperStyle}
      onContextMenu={handleContextMenu}
      onPointerDown={(event) => {
        handleDesktopPointerDown(event)
        longPress.onPointerDown(event)
      }}
      onPointerMove={longPress.onPointerMove}
      onPointerUp={longPress.onPointerUp}
      onPointerCancel={longPress.onPointerCancel}
    >
      <motion.div
        key={refreshKey}
        className="absolute inset-0"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.35 }}
      >
        {/* Clock, notifications and theme switch, top right. Windows never cover this strip. */}
        <div
          className="absolute right-4 top-2 flex items-center gap-3"
          style={{ zIndex: Z_LAYERS.systemControls }}
        >
          <DesktopClock />
          <NotificationCenter />
          <ThemeToggle />
        </div>

        {/* The centerpiece of the desktop */}
        <div className="pointer-events-none absolute inset-x-0 bottom-24 top-14 grid place-items-center text-center">
          <div>
            <p className="text-lg font-light text-ink-muted sm:text-xl">welcome to my</p>
            <p className="font-display text-6xl italic leading-none min-[420px]:text-7xl sm:text-8xl">portfolio</p>
          </div>
        </div>

        {/* Icon area: everything between the clock strip and the dock (can be hidden in Settings) */}
        {preferences.showDesktopIcons && (
          <div
            ref={iconAreaRef}
            className={
              isCompact
                ? 'absolute inset-x-0 bottom-24 top-16 flex flex-wrap content-start gap-2 p-4'
                : 'absolute inset-x-0 bottom-24 top-14'
            }
            style={{ zIndex: Z_LAYERS.icons }}
          >
            {DESKTOP_APPS.map((app) => (
              <DesktopIcon
                key={app.id}
                app={app}
                position={savedPositions[app.id] ?? app.desktop.position}
                isSelected={selectedIconId === app.id}
                isDraggable={!isCompact}
                boundsRef={iconAreaRef}
                onSelect={setSelectedIconId}
                onOpen={openWindow}
                onMove={handleIconMove}
              />
            ))}
          </div>
        )}
      </motion.div>

      <WindowLayer />

      {/* The dock uses toggleWindow: launch, bring to front, minimize, or restore. */}
      <Dock windows={windows} activeAppId={activeId} onSelectApp={toggleWindow} />

      <AnimatePresence>
        {menu && (
          <ContextMenu
            key={`${menu.x}-${menu.y}`}
            x={menu.x}
            y={menu.y}
            items={menuItems}
            onClose={closeMenu}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isAboutOpen && (
          <AboutThisComputer
            onClose={() => setIsAboutOpen(false)}
            onReplayBoot={() => {
              setIsAboutOpen(false)
              onReplayBoot()
            }}
          />
        )}
      </AnimatePresence>

      <NoticeToast notice={notice} onDismiss={dismissNotice} />
    </div>
  )
}