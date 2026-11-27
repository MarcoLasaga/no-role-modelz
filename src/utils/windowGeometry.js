// Pure math for placing, moving and resizing windows. No React in here.
// "bounds" always means { x, y, width, height } in pixels.

const TITLE_BAR_HEIGHT = 40 // must match the h-10 title bar in WindowFrame
const MIN_VISIBLE_WIDTH = 120 // at least this much of a window stays on screen sideways
const CASCADE_STEP = 28
const CASCADE_COUNT = 6

const clamp = (value, min, max) => Math.min(Math.max(value, min), max)

// Keeps the title bar reachable: never above the workspace, never under the dock,
// and never pushed so far sideways that you cannot grab it.
export function clampPosition({ x, y, width }, workspace) {
  return {
    x: clamp(x, workspace.left - width + MIN_VISIBLE_WIDTH, workspace.right - MIN_VISIBLE_WIDTH),
    y: clamp(y, workspace.top, Math.max(workspace.top, workspace.bottom - TITLE_BAR_HEIGHT)),
  }
}

// Shrinks a window that is bigger than the workspace, then clamps its position.
export function fitBounds(bounds, workspace) {
  const width = Math.min(bounds.width, workspace.right - workspace.left)
  const height = Math.min(bounds.height, workspace.bottom - workspace.top)
  return { width, height, ...clampPosition({ x: bounds.x, y: bounds.y, width }, workspace) }
}

// Where a brand-new window appears: roughly centered, and each new one is nudged
// down and right a little (cascading) so they do not sit exactly on top of each other.
export function getInitialBounds(size, workspace, openWindowCount) {
  const availableWidth = workspace.right - workspace.left
  const availableHeight = workspace.bottom - workspace.top
  const width = Math.min(size.width, availableWidth - 32)
  const height = Math.min(size.height, availableHeight - 32)
  const cascade = (openWindowCount % CASCADE_COUNT) * CASCADE_STEP

  const x = workspace.left + (availableWidth - width) / 2 - 70 + cascade
  const y = workspace.top + (availableHeight - height) / 2 - 70 + cascade

  return { width, height, ...clampPosition({ x: Math.round(x), y: Math.round(y), width }, workspace) }
}

// Calculates new bounds while a resize handle is dragged.
//   direction: 'n', 's', 'e', 'w', 'ne', 'nw', 'se' or 'sw'
//   start:     the bounds when the drag began
//   deltaX/Y:  how far the pointer has moved since then
export function computeResizedBounds(direction, start, deltaX, deltaY, minSize, workspace) {
  const right = start.x + start.width
  const bottom = start.y + start.height
  let { x, y, width, height } = start

  // 1. Apply the movement to the edges being dragged.
  if (direction.includes('e')) width = start.width + deltaX
  if (direction.includes('s')) height = start.height + deltaY
  if (direction.includes('w')) {
    x = start.x + deltaX
    width = right - x
  }
  if (direction.includes('n')) {
    y = start.y + deltaY
    height = bottom - y
  }

  // 2. Keep the window inside the workspace.
  if (direction.includes('e')) width = Math.min(width, workspace.right - x)
  if (direction.includes('s')) height = Math.min(height, workspace.bottom - y)
  if (direction.includes('w') && x < workspace.left) {
    x = workspace.left
    width = right - x
  }
  if (direction.includes('n') && y < workspace.top) {
    y = workspace.top
    height = bottom - y
  }

  // 3. Respect the minimum size, keeping the opposite edge where it was.
  if (width < minSize.width) {
    width = minSize.width
    if (direction.includes('w')) x = right - width
  }
  if (height < minSize.height) {
    height = minSize.height
    if (direction.includes('n')) y = bottom - height
  }

  return { x, y, width, height }
}