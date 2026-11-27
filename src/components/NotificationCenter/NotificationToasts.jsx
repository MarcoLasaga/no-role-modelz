import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Bell, Sparkles, Trophy, X } from 'lucide-react'
import useNotifications from '../../hooks/useNotifications'
import { Z_LAYERS } from '../../utils/zLayers'

const TOAST_MS = 6000
const KIND_ICONS = { info: Bell, achievement: Trophy, discovery: Sparkles }

function ToastItem({ toast, onDismiss }) {
  const Icon = KIND_ICONS[toast.kind] ?? Bell

  // Each popup removes itself after a few seconds.
  useEffect(() => {
    const timeoutId = setTimeout(() => onDismiss(toast.id), TOAST_MS)
    return () => clearTimeout(timeoutId)
  }, [toast.id, onDismiss])

  return (
    <motion.div
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 24 }}
      transition={{ duration: 0.2 }}
      className="pointer-events-auto flex items-start gap-3 rounded-control border border-line bg-surface p-3 shadow-window"
    >
      <Icon size={18} strokeWidth={1.5} aria-hidden="true" className="mt-0.5 shrink-0" />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium">{toast.title}</p>
        <p className="mt-0.5 break-words text-xs text-ink-muted">{toast.message}</p>
      </div>
      <button
        type="button"
        onClick={() => onDismiss(toast.id)}
        aria-label={`Dismiss notification: ${toast.title}`}
        className="shrink-0 text-ink-muted transition-colors hover:text-ink"
      >
        <X size={16} aria-hidden="true" />
      </button>
    </motion.div>
  )
}

// The popups at the top right. They hide while the Notification Center is open (it shows the same things).
export default function NotificationToasts() {
  const { toasts, dismissToast, isCenterOpen } = useNotifications()

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed right-4 top-14 flex w-80 max-w-[calc(100vw-2rem)] flex-col gap-2"
      style={{ zIndex: Z_LAYERS.notice }}
    >
      <AnimatePresence>
        {!isCenterOpen &&
          toasts.map((toast) => <ToastItem key={toast.id} toast={toast} onDismiss={dismissToast} />)}
      </AnimatePresence>
    </div>
  )
}