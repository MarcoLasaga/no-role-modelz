import { useEffect } from 'react'
import { motion } from 'framer-motion'
import NotificationPanelContent from '../NotificationCenter/NotificationPanelContent'
import { Z_LAYERS } from '../../utils/zLayers'

// The Notification Center on phones and tablets: a sheet that slides down from the top.
// Close it with Done, by tapping outside it, or with Escape.
export default function MobileNotificationSheet({ onClose }) {
  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  return (
    <div className="fixed inset-0" style={{ zIndex: Z_LAYERS.dialog }}>
      <motion.button
        type="button"
        aria-label="Close notification center"
        onClick={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/30"
      />
      <motion.div
        role="dialog"
        aria-label="Notification center"
        initial={{ y: '-100%' }}
        animate={{ y: 0 }}
        exit={{ y: '-100%' }}
        transition={{ type: 'spring', stiffness: 320, damping: 34 }}
        className="absolute inset-x-0 top-0 mx-auto flex max-h-[85dvh] max-w-2xl flex-col rounded-b-[2rem] border-b border-line bg-surface pt-11 shadow-window"
      >
        <div className="flex items-center justify-between px-5 pb-2">
          <h2 className="text-lg font-semibold">Notification Center</h2>
          <button
            type="button"
            autoFocus
            onClick={onClose}
            className="min-h-11 rounded-control px-3 text-sm font-medium transition-colors hover:bg-ink/5"
          >
            Done
          </button>
        </div>
        <NotificationPanelContent />
        <div aria-hidden="true" className="mx-auto my-2 h-1 w-10 rounded-full bg-line" />
      </motion.div>
    </div>
  )
}