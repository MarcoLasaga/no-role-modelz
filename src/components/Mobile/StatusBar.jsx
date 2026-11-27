import { useRef } from 'react'
import { Wifi } from 'lucide-react'
import useClock from '../../hooks/useClock'
import { Z_LAYERS } from '../../utils/zLayers'

// "9:41 AM" -> "9:41" (like iOS, which hides AM and PM).
function formatStatusTime(date) {
  return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }).replace(/\s*[AP]\.?M\.?/i, '')
}

// These three icons are a visual simulation only. They do not read your device.
function SignalBars() {
  return (
    <svg width="18" height="12" viewBox="0 0 18 12" fill="currentColor">
      <rect x="0" y="8" width="3" height="4" rx="0.8" />
      <rect x="5" y="5.5" width="3" height="6.5" rx="0.8" />
      <rect x="10" y="3" width="3" height="9" rx="0.8" />
      <rect x="15" y="0" width="3" height="12" rx="0.8" />
    </svg>
  )
}

function Battery() {
  return (
    <svg width="26" height="12" viewBox="0 0 26 12" fill="none">
      <rect x="0.5" y="0.5" width="22" height="11" rx="3.5" stroke="currentColor" opacity="0.4" />
      <rect x="2" y="2" width="19" height="8" rx="2" fill="currentColor" />
      <path d="M24 4v4c0.9-0.3 1.6-1.1 1.6-2S24.9 4.3 24 4Z" fill="currentColor" opacity="0.4" />
    </svg>
  )
}

// The bar at the top of phone and tablet screens. Tap the time (or swipe down on it)
// to open the Notification Center.
export default function StatusBar({ unreadCount, onOpenNotifications }) {
  const now = useClock()
  const startYRef = useRef(null)
  const swipedRef = useRef(false)

  function handlePointerUp(event) {
    const startY = startYRef.current
    startYRef.current = null
    if (startY !== null && event.clientY - startY > 30) {
      swipedRef.current = true // the click that follows a swipe should not open it a second time
      onOpenNotifications()
    }
  }

  function handleClick() {
    if (swipedRef.current) {
      swipedRef.current = false
      return
    }
    onOpenNotifications()
  }

  return (
    <div
      className="pointer-events-none fixed inset-x-0 top-0 flex h-11 items-center justify-between px-6 text-ink [text-shadow:0_0_8px_var(--bg-main)]"
      style={{ zIndex: Z_LAYERS.systemControls }}
    >
      <button
        type="button"
        aria-label={`Notification center, ${unreadCount} unread`}
        onClick={handleClick}
        onPointerDown={(event) => {
          startYRef.current = event.clientY
        }}
        onPointerUp={handlePointerUp}
        className="pointer-events-auto flex items-center gap-2 rounded-full px-2 py-1 text-[15px] font-semibold tabular-nums"
      >
        <span>{formatStatusTime(now)}</span>
        {unreadCount > 0 && <span aria-hidden="true" className="size-1.5 rounded-full bg-ink" />}
      </button>

      <div aria-hidden="true" className="flex items-center gap-1.5">
        <SignalBars />
        <Wifi size={16} />
        <Battery />
      </div>
    </div>
  )
}