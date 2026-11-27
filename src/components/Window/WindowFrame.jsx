import { Suspense, memo, useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Maximize2, Minimize2, Minus, X } from 'lucide-react'
import { APP_COMPONENTS } from '../../applications/appRegistry'
import { clampPosition, computeResizedBounds } from '../../utils/windowGeometry'
import { workspaceToBounds } from '../../utils/workspace'
import ErrorBoundary from '../ErrorBoundary/ErrorBoundary'
import AppLoading from './AppLoading'
import PlaceholderApp from './PlaceholderApp'

const MOVE_THRESHOLD = 3 // pixels before a title-bar press counts as a drag
const KEYBOARD_STEP = 20 // pixels per arrow-key press

// Invisible strips around the window that start a resize when dragged.
// On touch screens ([@media(pointer:coarse)]) they are bigger so fingers can hit them.
const RESIZE_HANDLES = [
  { direction: 'n', className: 'inset-x-5 -top-1 h-2 cursor-n-resize [@media(pointer:coarse)]:-top-2 [@media(pointer:coarse)]:h-4' },
  { direction: 's', className: 'inset-x-5 -bottom-1 h-2 cursor-s-resize [@media(pointer:coarse)]:-bottom-2 [@media(pointer:coarse)]:h-4' },
  { direction: 'e', className: 'inset-y-5 -right-1 w-2 cursor-e-resize [@media(pointer:coarse)]:-right-2 [@media(pointer:coarse)]:w-4' },
  { direction: 'w', className: 'inset-y-5 -left-1 w-2 cursor-w-resize [@media(pointer:coarse)]:-left-2 [@media(pointer:coarse)]:w-4' },
  { direction: 'ne', className: '-right-1 -top-1 size-4 cursor-ne-resize [@media(pointer:coarse)]:-right-2 [@media(pointer:coarse)]:-top-2 [@media(pointer:coarse)]:size-7' },
  { direction: 'nw', className: '-left-1 -top-1 size-4 cursor-nw-resize [@media(pointer:coarse)]:-left-2 [@media(pointer:coarse)]:-top-2 [@media(pointer:coarse)]:size-7' },
  { direction: 'se', className: '-bottom-1 -right-1 size-4 cursor-se-resize [@media(pointer:coarse)]:-bottom-2 [@media(pointer:coarse)]:-right-2 [@media(pointer:coarse)]:size-7' },
  { direction: 'sw', className: '-bottom-1 -left-1 size-4 cursor-sw-resize [@media(pointer:coarse)]:-bottom-2 [@media(pointer:coarse)]:-left-2 [@media(pointer:coarse)]:size-7' },
]

const ARROW_KEYS = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
}

// Animation states. "minimized" shrinks the window toward the dock and hides it
// (it stays mounted, so whatever is inside keeps its state).
const frameVariants = {
  hidden: { opacity: 0, scale: 0.96, y: 8 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    visibility: 'visible',
    transition: { duration: 0.2, ease: [0.22, 1, 0.36, 1] },
  },
  minimized: {
    opacity: 0,
    scale: 0.85,
    y: 60,
    transition: { duration: 0.2 },
    transitionEnd: { visibility: 'hidden' },
  },
  exit: { opacity: 0, scale: 0.96, transition: { duration: 0.15 } },
}

// One small round button in the title bar (close / minimize / maximize).
// isLarge = bigger, for phones.
function ControlButton({ label, colorClass, isActive, isLarge, onClick, children }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      // after:... makes the clickable area bigger than the visible dot.
      className={`relative grid place-items-center rounded-full text-black/60 after:absolute after:-inset-1.5 after:content-[''] ${
        isLarge ? 'size-5' : 'size-3 [@media(pointer:coarse)]:size-4'
      } ${isActive ? colorClass : 'bg-line'}`}
    >
      <span className="opacity-0 transition-opacity group-focus-within/controls:opacity-100 group-hover/controls:opacity-100">
        {children}
      </span>
    </button>
  )
}

// Shown inside a window if its app crashes (or its code could not be downloaded).
function AppCrashMessage({ appName, reset }) {
  return (
    <div role="alert" className="grid h-full place-items-center p-6 text-center">
      <div>
        <p className="text-sm font-medium">{appName} ran into a problem.</p>
        <p className="mt-1 text-xs text-ink-muted">Your saved notes, scores and settings are safe.</p>
        <div className="mt-3 flex justify-center gap-2">
          <button
            type="button"
            onClick={reset}
            className="rounded-control border border-line px-3 py-2 text-sm transition-colors hover:bg-ink/5"
          >
            Try again
          </button>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="rounded-control border border-line px-3 py-2 text-sm transition-colors hover:bg-ink/5"
          >
            Reload page
          </button>
        </div>
      </div>
    </div>
  )
}

function WindowFrame({
  win,
  app,
  zIndex,
  isActive,
  isCompact,
  workspace,
  onFocus,
  onClose,
  onMinimize,
  onToggleMaximize,
  onBoundsChange,
}) {
  const frameRef = useRef(null)
  const interactionRef = useRef(null) // the drag or resize that is happening right now
  const [liveBounds, setLiveBounds] = useState(null) // bounds while dragging (not saved until release)

  // On phones every window is full-screen. Maximized windows fill the workspace too.
  const isFullscreen = isCompact || win.isMaximized
  const bounds = liveBounds ?? (isFullscreen ? workspaceToBounds(workspace) : win)

  const AppComponent = APP_COMPONENTS[app.id]

  // When this window becomes the active one (new, restored, or picked from the dock),
  // move keyboard focus into it.
  useEffect(() => {
    if (!isActive || win.isMinimized) return
    const frame = frameRef.current
    if (frame && !frame.contains(document.activeElement)) frame.focus({ preventScroll: true })
  }, [isActive, win.isMinimized])

  // ----- Dragging and resizing (pointer events) -----
  function startInteraction(event, kind) {
    if (event.button !== 0) return
    interactionRef.current = {
      kind, // 'move' or a resize direction like 'se'
      startX: event.clientX,
      startY: event.clientY,
      origin: { x: win.x, y: win.y, width: win.width, height: win.height },
      started: kind !== 'move',
      latest: null,
    }
    // Keeps sending us pointer events even if the pointer leaves the element.
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function handleInteractionMove(event) {
    const interaction = interactionRef.current
    if (!interaction) return

    const deltaX = event.clientX - interaction.startX
    const deltaY = event.clientY - interaction.startY

    if (!interaction.started) {
      if (Math.hypot(deltaX, deltaY) < MOVE_THRESHOLD) return
      interaction.started = true
    }

    const { origin } = interaction
    const next =
      interaction.kind === 'move'
        ? {
            ...origin,
            ...clampPosition({ x: origin.x + deltaX, y: origin.y + deltaY, width: origin.width }, workspace),
          }
        : computeResizedBounds(
            interaction.kind,
            origin,
            deltaX,
            deltaY,
            { width: win.minWidth, height: win.minHeight },
            workspace,
          )

    interaction.latest = next
    setLiveBounds(next)
  }

  // Save the final position/size when the pointer is released.
  function endInteraction() {
    const interaction = interactionRef.current
    interactionRef.current = null
    if (interaction?.latest) onBoundsChange(win.appId, interaction.latest)
    setLiveBounds(null)
  }

  function handleHeaderPointerDown(event) {
    if (isFullscreen || event.target.closest('button')) return
    startInteraction(event, 'move')
  }

  function handleHeaderDoubleClick(event) {
    if (isCompact || event.target.closest('button')) return
    onToggleMaximize(win.appId)
  }

  // ----- Keyboard: arrows move the window, Shift + arrows resize it -----
  function handleTitleKeyDown(event) {
    const arrow = ARROW_KEYS[event.key]
    if (!arrow || isFullscreen) return
    event.preventDefault()

    const deltaX = arrow[0] * KEYBOARD_STEP
    const deltaY = arrow[1] * KEYBOARD_STEP
    const origin = { x: win.x, y: win.y, width: win.width, height: win.height }

    const next = event.shiftKey
      ? computeResizedBounds('se', origin, deltaX, deltaY, { width: win.minWidth, height: win.minHeight }, workspace)
      : { ...origin, ...clampPosition({ x: origin.x + deltaX, y: origin.y + deltaY, width: origin.width }, workspace) }

    onBoundsChange(win.appId, next)
  }

  // The controls (and the matching spacer on the right) are a bit wider on touch screens.
  const controlsWidthClass = isCompact ? 'w-20' : 'w-16 [@media(pointer:coarse)]:w-20'

  return (
    <motion.section
      ref={frameRef}
      role="dialog"
      aria-label={app.name}
      tabIndex={-1}
      data-no-desktop-menu
      variants={frameVariants}
      initial="hidden"
      animate={win.isMinimized ? 'minimized' : 'visible'}
      exit="exit"
      onPointerDownCapture={() => onFocus(win.appId)}
      className={`pointer-events-auto absolute focus:outline-none ${
        liveBounds ? '' : 'transition-[left,top,width,height] duration-200 ease-out'
      }`}
      style={{
        left: bounds.x,
        top: bounds.y,
        width: bounds.width,
        height: bounds.height,
        zIndex,
        transformOrigin: '50% 100%',
      }}
    >
      {/* The visible window. Clipped with overflow-hidden so the corners stay rounded. */}
      <div
        className={`flex h-full flex-col overflow-hidden border border-line bg-surface ${
          isFullscreen ? '' : 'rounded-window'
        } ${isActive ? 'shadow-window' : 'shadow-sm'}`}
      >
        <header
          onPointerDown={handleHeaderPointerDown}
          onPointerMove={handleInteractionMove}
          onPointerUp={endInteraction}
          onPointerCancel={endInteraction}
          onDoubleClick={handleHeaderDoubleClick}
          className={`flex h-10 shrink-0 items-center border-b border-line px-3 ${
            isFullscreen ? '' : 'touch-none'
          } ${isActive ? 'bg-surface' : 'bg-desktop'}`}
        >
          <div
            role="group"
            aria-label="Window controls"
            className={`group/controls flex items-center gap-2 ${controlsWidthClass}`}
          >
            <ControlButton
              label={`Close ${app.name}`}
              colorClass="bg-[#FF5F57]"
              isActive={isActive}
              isLarge={isCompact}
              onClick={() => onClose(win.appId)}
            >
              <X size={8} strokeWidth={3} aria-hidden="true" />
            </ControlButton>
            <ControlButton
              label={`Minimize ${app.name}`}
              colorClass="bg-[#FEBC2E]"
              isActive={isActive}
              isLarge={isCompact}
              onClick={() => onMinimize(win.appId)}
            >
              <Minus size={8} strokeWidth={3} aria-hidden="true" />
            </ControlButton>
            {!isCompact && (
              <ControlButton
                label={`${win.isMaximized ? 'Restore' : 'Maximize'} ${app.name}`}
                colorClass="bg-[#28C840]"
                isActive={isActive}
                onClick={() => onToggleMaximize(win.appId)}
              >
                {win.isMaximized ? (
                  <Minimize2 size={8} strokeWidth={3} aria-hidden="true" />
                ) : (
                  <Maximize2 size={8} strokeWidth={3} aria-hidden="true" />
                )}
              </ControlButton>
            )}
          </div>

          <div
            role="group"
            tabIndex={0}
            onKeyDown={handleTitleKeyDown}
            aria-label={
              isFullscreen
                ? `${app.name} title bar`
                : `${app.name} title bar. Arrow keys move the window. Shift plus arrow keys resize it.`
            }
            className={`min-w-0 flex-1 select-none truncate text-center text-xs font-medium ${
              isActive ? 'text-ink' : 'text-ink-muted'
            }`}
          >
            {app.name}
          </div>

          <div aria-hidden="true" className={controlsWidthClass} />
        </header>

        <div className="min-h-0 flex-1 select-text overflow-auto">
          {/* ErrorBoundary = a crash stays inside this window. Suspense = "Loading…" while the app's code downloads. */}
          <ErrorBoundary
            fallback={({ reset }) => <AppCrashMessage appName={app.name} reset={reset} />}
          >
            <Suspense fallback={<AppLoading />}>
              {AppComponent ? <AppComponent /> : <PlaceholderApp app={app} />}
            </Suspense>
          </ErrorBoundary>
        </div>
      </div>

      {/* Resize handles (not needed when the window fills the screen) */}
      {!isFullscreen &&
        RESIZE_HANDLES.map((handle) => (
          <div
            key={handle.direction}
            aria-hidden="true"
            onPointerDown={(event) => startInteraction(event, handle.direction)}
            onPointerMove={handleInteractionMove}
            onPointerUp={endInteraction}
            onPointerCancel={endInteraction}
            className={`absolute touch-none ${handle.className}`}
          />
        ))}
    </motion.section>
  )
}

// memo = skip re-rendering this window when nothing about it changed.
// That keeps dragging one window smooth even with many open.
export default memo(WindowFrame)