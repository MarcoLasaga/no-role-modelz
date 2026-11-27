import { useCallback, useEffect, useRef } from 'react'

const MOVE_TOLERANCE = 10 // pixels a finger may wiggle before it stops counting as a hold

// Detects a long press with a finger (touch only; a mouse uses a normal right-click).
// Returns four event handlers to spread onto an element:
//   const longPress = useLongPress(({ x, y }) => openMenu(x, y), { shouldIgnore: (event) => ... })
//   <div onPointerDown={longPress.onPointerDown} onPointerMove={longPress.onPointerMove}
//        onPointerUp={longPress.onPointerUp} onPointerCancel={longPress.onPointerCancel} />
export default function useLongPress(onLongPress, { delay = 550, shouldIgnore } = {}) {
  const timeoutRef = useRef(null)
  const startRef = useRef(null)
  const callbackRef = useRef(onLongPress)
  const ignoreRef = useRef(shouldIgnore)

  useEffect(() => {
    callbackRef.current = onLongPress
    ignoreRef.current = shouldIgnore
  })
  useEffect(() => () => clearTimeout(timeoutRef.current), [])

  const cancel = useCallback(() => {
    clearTimeout(timeoutRef.current)
    startRef.current = null
  }, [])

  const onPointerDown = useCallback(
    (event) => {
      if (event.pointerType !== 'touch' || ignoreRef.current?.(event)) return
      startRef.current = { x: event.clientX, y: event.clientY }
      clearTimeout(timeoutRef.current)
      timeoutRef.current = setTimeout(() => {
        const point = startRef.current
        startRef.current = null
        if (point) callbackRef.current(point)
      }, delay)
    },
    [delay],
  )

  const onPointerMove = useCallback(
    (event) => {
      const start = startRef.current
      if (start && Math.hypot(event.clientX - start.x, event.clientY - start.y) > MOVE_TOLERANCE) cancel()
    },
    [cancel],
  )

  return { onPointerDown, onPointerMove, onPointerUp: cancel, onPointerCancel: cancel }
}