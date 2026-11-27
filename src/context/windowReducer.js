import { fitBounds, getInitialBounds } from '../utils/windowGeometry'

// All window state lives in one object:
//   windows: { [appId]: { appId, x, y, width, height, minWidth, minHeight, isMinimized, isMaximized } }
//   stack:   appIds ordered from the back to the front (last one is on top)
//
// A window's own x/y/width/height are always its normal (restored) size.
// "Maximized" is just a flag, so restoring is automatic.
// On phones and tablets the same state is used, but each app is shown full-screen.
export const initialWindowState = { windows: {}, stack: [] }

function bringToFront(stack, appId) {
  return [...stack.filter((id) => id !== appId), appId]
}

export function windowReducer(state, action) {
  switch (action.type) {
    // Open a window, or focus/restore it if it already exists (never a duplicate).
    case 'OPEN': {
      const existing = state.windows[action.appId]
      if (existing) {
        return {
          windows: { ...state.windows, [action.appId]: { ...existing, isMinimized: false } },
          stack: bringToFront(state.stack, action.appId),
        }
      }
      const bounds = getInitialBounds(action.size, action.workspace, state.stack.length)
      return {
        windows: {
          ...state.windows,
          [action.appId]: {
            appId: action.appId,
            ...bounds,
            minWidth: action.size.minWidth,
            minHeight: action.size.minHeight,
            isMinimized: false,
            isMaximized: false,
          },
        },
        stack: [...state.stack, action.appId],
      }
    }

    case 'FOCUS': {
      if (!state.windows[action.appId]) return state
      if (state.stack[state.stack.length - 1] === action.appId) return state // already on top
      return { ...state, stack: bringToFront(state.stack, action.appId) }
    }

    case 'CLOSE': {
      if (!state.windows[action.appId]) return state
      const windows = { ...state.windows }
      delete windows[action.appId]
      return { windows, stack: state.stack.filter((id) => id !== action.appId) }
    }

    case 'MINIMIZE': {
      const target = state.windows[action.appId]
      if (!target || target.isMinimized) return state
      return {
        ...state,
        windows: { ...state.windows, [action.appId]: { ...target, isMinimized: true } },
      }
    }

    // "Go to the home screen": minimize every window that is showing.
    case 'MINIMIZE_ALL': {
      let changed = false
      const windows = {}
      for (const [appId, win] of Object.entries(state.windows)) {
        if (win.isMinimized) {
          windows[appId] = win
        } else {
          changed = true
          windows[appId] = { ...win, isMinimized: true }
        }
      }
      return changed ? { ...state, windows } : state
    }

    case 'TOGGLE_MAXIMIZE': {
      const target = state.windows[action.appId]
      if (!target) return state
      return {
        windows: {
          ...state.windows,
          [action.appId]: { ...target, isMaximized: !target.isMaximized },
        },
        stack: bringToFront(state.stack, action.appId),
      }
    }

    case 'SET_BOUNDS': {
      const target = state.windows[action.appId]
      if (!target) return state
      const { x, y, width, height } = action.bounds
      return {
        ...state,
        windows: { ...state.windows, [action.appId]: { ...target, x, y, width, height } },
      }
    }

    // The browser window changed size: pull every window back inside the workspace.
    case 'CLAMP_ALL': {
      let changed = false
      const windows = {}
      for (const [appId, win] of Object.entries(state.windows)) {
        const fitted = fitBounds(win, action.workspace)
        const isSame =
          fitted.x === win.x &&
          fitted.y === win.y &&
          fitted.width === win.width &&
          fitted.height === win.height
        if (isSame) {
          windows[appId] = win
        } else {
          changed = true
          windows[appId] = { ...win, ...fitted }
        }
      }
      return changed ? { ...state, windows } : state
    }

    default:
      return state
  }
}