import { useRef } from 'react'
import { Z_LAYERS } from '../../utils/zLayers'

// The bar at the bottom of the screen.
// Inside an app it is a button: tap it, or swipe up, to go to the home screen.
// On the home screen it is just decoration.
export default function HomeIndicator({ isInteractive, onHome }) {
  const startYRef = useRef(null)
  const swipedRef = useRef(false)

  if (!isInteractive) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 bottom-0 flex h-7 items-center justify-center"
        style={{ zIndex: Z_LAYERS.systemControls }}
      >
        <span className="h-1 w-32 rounded-full bg-ink/40" />
      </div>
    )
  }

  return (
    <button
      type="button"
      aria-label="Go to home screen"
      onPointerDown={(event) => {
        startYRef.current = event.clientY
      }}
      onPointerUp={(event) => {
        const startY = startYRef.current
        startYRef.current = null
        if (startY !== null && startY - event.clientY > 30) {
          swipedRef.current = true // ignore the click that follows a swipe
          onHome()
        }
      }}
      onClick={() => {
        if (swipedRef.current) {
          swipedRef.current = false
          return
        }
        onHome()
      }}
      className="fixed inset-x-0 bottom-0 flex h-7 touch-none items-center justify-center"
      style={{ zIndex: Z_LAYERS.systemControls }}
    >
      <span className="h-1 w-32 rounded-full bg-ink/80" />
    </button>
  )
}