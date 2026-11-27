// What happens when a dock icon is clicked. This one function is the single source of truth:
// the window manager uses it to decide what to do, and the dock uses it to draw its indicators
// and screen-reader labels.
//
//   win       the app's window object, or undefined if the app is not open
//   activeId  the id of the front-most visible window (or null)
//
// Returns one of:
//   'launch'    the app is not open        -> open it
//   'restore'   the window is minimized    -> bring it back
//   'minimize'  it is the active window    -> minimize it
//   'focus'     it is open but in the back -> bring it to the front
export function getDockAction(win, activeId) {
  if (!win) return 'launch'
  if (win.isMinimized) return 'restore'
  if (activeId === win.appId) return 'minimize'
  return 'focus'
}