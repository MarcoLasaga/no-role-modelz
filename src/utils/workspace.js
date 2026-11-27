// The "workspace" is the part of the screen windows are allowed to live in:
// below the clock strip at the top and above the dock at the bottom.

export const COMPACT_QUERY = '(max-width: 639px)' // phones
export const WORKSPACE_TOP = 56 // room for the clock and theme button
export const DOCK_RESERVED_HEIGHT = 96 // room for the dock

export function isCompactScreen() {
  return window.matchMedia(COMPACT_QUERY).matches
}

// Returns the edges of the workspace in pixels.
// On phones windows are full-screen, so the top strip is not reserved.
export function getWorkspace() {
  return {
    left: 0,
    top: isCompactScreen() ? 0 : WORKSPACE_TOP,
    right: window.innerWidth,
    bottom: window.innerHeight - DOCK_RESERVED_HEIGHT,
  }
}

// Converts workspace edges into { x, y, width, height }.
export function workspaceToBounds(workspace) {
  return {
    x: workspace.left,
    y: workspace.top,
    width: workspace.right - workspace.left,
    height: workspace.bottom - workspace.top,
  }
}