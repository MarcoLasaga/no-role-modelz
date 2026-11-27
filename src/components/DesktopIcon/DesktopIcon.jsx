import { useRef } from 'react'

const DRAG_THRESHOLD = 4 // pixels the pointer must move before it counts as a drag
const clamp = (value, min, max) => Math.min(Math.max(value, min), max)

// One icon on the desktop.
//   Click        -> select
//   Double-click -> open (or Enter on the keyboard, or a single tap on touch screens)
//   Drag         -> move it around (position is saved by the parent)
export default function DesktopIcon({
  app,
  position,
  isSelected,
  isDraggable,
  boundsRef,
  onSelect,
  onOpen,
  onMove,
}) {
  const dragRef = useRef(null) // remembers the drag that is currently happening
  const Icon = app.desktop.icon

  function handlePointerDown(event) {
    if (event.button !== 0) return // left button / touch only
    onSelect(app.id)
    if (!isDraggable || !boundsRef.current) return

    dragRef.current = {
      startX: event.clientX,
      startY: event.clientY,
      originX: position.x,
      originY: position.y,
      bounds: boundsRef.current.getBoundingClientRect(),
      moved: false,
    }
    // Keeps sending us pointer events even if the pointer leaves the icon.
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function handlePointerMove(event) {
    const drag = dragRef.current
    if (!drag) return

    const deltaX = event.clientX - drag.startX
    const deltaY = event.clientY - drag.startY
    if (!drag.moved && Math.hypot(deltaX, deltaY) < DRAG_THRESHOLD) return
    drag.moved = true

    // Positions are fractions of the desktop area, so convert pixels to fractions
    // and keep the whole icon inside the area.
    const iconSize = event.currentTarget.getBoundingClientRect()
    const maxX = Math.max(0, 1 - iconSize.width / drag.bounds.width)
    const maxY = Math.max(0, 1 - iconSize.height / drag.bounds.height)

    onMove(app.id, {
      x: clamp(drag.originX + deltaX / drag.bounds.width, 0, maxX),
      y: clamp(drag.originY + deltaY / drag.bounds.height, 0, maxY),
    })
  }

  function handlePointerUp(event) {
    const wasDragged = dragRef.current?.moved ?? false
    dragRef.current = null
    // Touch screens have no double-click, so a simple tap opens the app.
    if (event.pointerType === 'touch' && !wasDragged) onOpen(app.id)
  }

  function handleKeyDown(event) {
    if (event.key === 'Enter') {
      event.preventDefault()
      onOpen(app.id)
    }
  }

  // When draggable, the icon floats at its saved spot.
  // min(...) stops it from sticking out if the screen got smaller.
  const floatingStyle = isDraggable
    ? {
        position: 'absolute',
        left: `min(${position.x * 100}%, calc(100% - 6rem))`,
        top: `min(${position.y * 100}%, calc(100% - 6.5rem))`,
      }
    : undefined

  return (
    <button
      type="button"
      data-desktop-icon
      data-no-desktop-menu
      aria-label={`${app.name} (press Enter to open)`}
      onClick={() => onSelect(app.id)}
      onDoubleClick={() => onOpen(app.id)}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onKeyDown={handleKeyDown}
      style={floatingStyle}
      className={`group flex w-24 flex-col items-center gap-1.5 rounded-control p-2 text-center transition-colors ${
        isDraggable ? 'touch-none' : ''
      } ${isSelected ? 'bg-ink/10' : 'hover:bg-ink/5'}`}
    >
      <Icon
        size={40}
        strokeWidth={1.25}
        aria-hidden="true"
        className="transition-transform duration-200 group-hover:-translate-y-0.5"
      />
      <span className="break-words text-xs leading-tight">{app.name}</span>
    </button>
  )
}