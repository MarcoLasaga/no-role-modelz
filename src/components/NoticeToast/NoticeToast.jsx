import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { Z_LAYERS } from '../../utils/zLayers'

const VISIBLE_MS = 3500

// A small message that appears above the dock and disappears by itself.
// notice: { id, message } or null
export default function NoticeToast({ notice, onDismiss }) {
  useEffect(() => {
    if (!notice) return
    const timeoutId = setTimeout(onDismiss, VISIBLE_MS)
    return () => clearTimeout(timeoutId)
  }, [notice, onDismiss])

  return (
    // role="status" lets screen readers announce new messages.
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-28 flex justify-center px-4"
      style={{ zIndex: Z_LAYERS.notice }}
    >
      <AnimatePresence>
        {notice && (
          <motion.div
            key={notice.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="pointer-events-auto flex max-w-sm items-start gap-3 rounded-control border border-line bg-surface px-4 py-3 text-sm shadow-window"
          >
            <p>{notice.message}</p>
            <button
              type="button"
              onClick={onDismiss}
              aria-label="Dismiss message"
              className="mt-0.5 shrink-0 text-ink-muted hover:text-ink"
            >
              <X size={16} aria-hidden="true" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}