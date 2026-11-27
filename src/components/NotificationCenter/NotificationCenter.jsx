import { useEffect, useId, useRef } from 'react'
import { Bell } from 'lucide-react'
import useNotifications from '../../hooks/useNotifications'
import NotificationPanelContent from './NotificationPanelContent'

// The desktop's bell button (with an unread badge) and the panel that opens under it.
// (Phones and tablets use the Notification Center sheet in components/Mobile instead.)
export default function NotificationCenter() {
  const panelId = useId()
  const wrapperRef = useRef(null)
  const { unreadCount, isCenterOpen, toggleCenter, closeCenter } = useNotifications()

  // Close when clicking elsewhere or pressing Escape.
  useEffect(() => {
    if (!isCenterOpen) return
    function handlePointerDown(event) {
      if (!wrapperRef.current?.contains(event.target)) closeCenter()
    }
    function handleKeyDown(event) {
      if (event.key === 'Escape') closeCenter()
    }
    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isCenterOpen, closeCenter])

  const badge = unreadCount > 9 ? '9+' : String(unreadCount)

  return (
    <div ref={wrapperRef} className="relative">
      <button
        type="button"
        onClick={toggleCenter}
        aria-label={`Notifications, ${unreadCount} unread`}
        aria-expanded={isCenterOpen}
        aria-controls={panelId}
        className="relative grid size-9 place-items-center rounded-control border border-line bg-surface/70 text-ink transition-colors hover:bg-surface"
      >
        <Bell size={16} aria-hidden="true" />
        {unreadCount > 0 && (
          <span
            aria-hidden="true"
            className="absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-ink px-1 text-[10px] leading-none text-desktop"
          >
            {badge}
          </span>
        )}
      </button>

      {isCenterOpen && (
        <div
          id={panelId}
          role="dialog"
          aria-label="Notification center"
          className="absolute right-0 top-full mt-2 flex max-h-[70vh] w-80 max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-window border border-line bg-surface shadow-window"
        >
          <NotificationPanelContent />
        </div>
      )}
    </div>
  )
}