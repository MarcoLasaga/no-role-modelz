import { useCallback, useEffect, useMemo, useReducer, useRef } from 'react'
import { WindowManagerContext } from './WindowManagerContext'
import { initialWindowState, windowReducer } from './windowReducer'
import { DEFAULT_WINDOW_SIZE, getApplication } from '../data/applicationsData'
import usePreferences from '../hooks/usePreferences'
import { getDockAction } from '../utils/dockBehavior'
import { playUiSound } from '../utils/uiSound'
import { getWorkspace, isCompactScreen } from '../utils/workspace'

const DOUBLE_CLICK_GUARD_MS = 400

// The active window is the front-most one that is not minimized.
function findActiveId(state) {
  for (let index = state.stack.length - 1; index >= 0; index -= 1) {
    const id = state.stack[index]
    if (!state.windows[id].isMinimized) return id
  }
  return null
}

// The window manager is shared by every shell: the desktop shows these as windows,
// phones and tablets show the active one full-screen.
export default function WindowManagerProvider({ children }) {
  const [state, dispatch] = useReducer(windowReducer, initialWindowState)
  const { preferences } = usePreferences()

  // Refs hold the latest values so our functions below never need to change.
  const stateRef = useRef(state)
  const preferencesRef = useRef(preferences)
  const lastToggleRef = useRef({ appId: null, time: 0 }) // for the double-click guard
  useEffect(() => {
    stateRef.current = state
    preferencesRef.current = preferences
  })

  // Keep windows reachable when the browser window is resized.
  // (On phones windows are full-screen anyway, so we leave their saved size alone.)
  useEffect(() => {
    function handleResize() {
      if (!isCompactScreen()) dispatch({ type: 'CLAMP_ALL', workspace: getWorkspace() })
    }
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  // Plays an interface sound, but only if the visitor turned sounds on in Settings.
  const playSound = useCallback((type) => {
    const { soundEnabled, soundVolume } = preferencesRef.current
    if (soundEnabled) playUiSound(type, soundVolume)
  }, [])

  // These functions never change between renders, which keeps windows from re-rendering needlessly.
  // openWindow = launch it, or (if it already exists) restore and focus it. Never makes a duplicate.
  const openWindow = useCallback(
    (appId) => {
      const app = getApplication(appId)
      if (!app) return
      if (!stateRef.current.windows[appId]) playSound('open') // only for brand-new windows
      dispatch({
        type: 'OPEN',
        appId,
        size: { ...DEFAULT_WINDOW_SIZE, ...app.window },
        workspace: getWorkspace(),
      })
    },
    [playSound],
  )
  const focusWindow = useCallback((appId) => dispatch({ type: 'FOCUS', appId }), [])
  const closeWindow = useCallback(
    (appId) => {
      playSound('close')
      dispatch({ type: 'CLOSE', appId })
    },
    [playSound],
  )
  const minimizeWindow = useCallback(
    (appId) => {
      playSound('minimize')
      dispatch({ type: 'MINIMIZE', appId })
    },
    [playSound],
  )
  // Phones and tablets: "go to the home screen".
  const minimizeAllWindows = useCallback(() => {
    const hasVisibleWindow = Object.values(stateRef.current.windows).some((win) => !win.isMinimized)
    if (hasVisibleWindow) playSound('minimize')
    dispatch({ type: 'MINIMIZE_ALL' })
  }, [playSound])
  const toggleMaximizeWindow = useCallback((appId) => dispatch({ type: 'TOGGLE_MAXIMIZE', appId }), [])
  const setWindowBounds = useCallback((appId, bounds) => dispatch({ type: 'SET_BOUNDS', appId, bounds }), [])

  // The dock's behavior: launch, bring to front, minimize or restore (see dockBehavior.js).
  const toggleWindow = useCallback(
    (appId) => {
      const current = stateRef.current
      const action = getDockAction(current.windows[appId], findActiveId(current))
      const now = Date.now()

      // A fast double-click should not launch an app and then immediately minimize it.
      const last = lastToggleRef.current
      if (action === 'minimize' && last.appId === appId && now - last.time < DOUBLE_CLICK_GUARD_MS) return
      lastToggleRef.current = { appId, time: now }

      if (action === 'minimize') minimizeWindow(appId)
      else if (action === 'focus') focusWindow(appId)
      else openWindow(appId) // 'launch' and 'restore'
    },
    [openWindow, focusWindow, minimizeWindow],
  )

  const activeId = useMemo(() => findActiveId(state), [state])

  const value = useMemo(
    () => ({
      windows: state.windows,
      stack: state.stack,
      activeId,
      openWindow,
      focusWindow,
      closeWindow,
      minimizeWindow,
      minimizeAllWindows,
      toggleMaximizeWindow,
      setWindowBounds,
      toggleWindow,
    }),
    [
      state,
      activeId,
      openWindow,
      focusWindow,
      closeWindow,
      minimizeWindow,
      minimizeAllWindows,
      toggleMaximizeWindow,
      setWindowBounds,
      toggleWindow,
    ],
  )

  return <WindowManagerContext.Provider value={value}>{children}</WindowManagerContext.Provider>
}