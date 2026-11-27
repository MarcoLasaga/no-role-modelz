import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Bell, Sparkles, Trophy } from 'lucide-react'
import useNotifications from '../../hooks/useNotifications'
import { Z_LAYERS } from '../../utils/zLayers'

const KIND_ICONS = { info: Bell, achievement: Trophy, discovery: Sparkles }
const KIND_LABELS = { info: 'Notification', achievement: 'Achievement', discovery: 'Discovery' }
const BANNER_MS = 5000

function Banner({ banner, onDismiss, onOpen }) {
  const Icon = KIND_ICONS[banner.kind] ?? Bell

  // The banner leaves by itself after a few seconds.
  useEffect(() => {
    const timeoutId = setTimeout(() => onDismiss(banner.id), BANNER_MS)
    return () => clearTimeout(timeoutId)
  }, [banner.id, onDismiss])

  return (
    <motion.div
      role="button"
      tabIndex={0}
      aria-label={`${banner.title}. ${banner.message}. Open notification center.`}
      // Swipe up to dismiss, tap to open the Notification Center.
      drag="y"
      dragConstraints={{ top: -80, bottom: 0 }}
      dragElastic={{ top: 0.4, bottom: 0 }}
      onDragEnd={(_, info) => {
        if (info.offset.y < -24) onDismiss(banner.id)
      }}
      onTap={() => onOpen(banner.id)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          onOpen(banner.id)
        }
      }}
      initial={{ y: -120, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: -120, opacity: 0 }}
      transition={{ type: 'spring', stiffness: 380, damping: 34 }}
      className="pointer-events-auto mx-auto flex w-full max-w-md touch-none items-start gap-3 rounded-[1.4rem] border border-line bg-surface/80 p-3 shadow-window backdrop-blur-xl"
    >
      <span className="grid size-9 shrink-0 place-items-center rounded-[0.6rem] border border-line bg-desktop">
        <Icon size={18} strokeWidth={1.5} aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="flex justify-between text-[11px] text-ink-muted">
          <span>{KIND_LABELS[banner.kind] ?? 'Notification'}</span>
          <span>now</span>
        </p>
        <p className="text-sm font-semibold">{banner.title}</p>
        <p className="break-words text-xs text-ink-muted">{banner.message}</p>
      </div>
    </motion.div>
  )
}

// iOS-style banners that drop from the top of the screen, one at a time.
export default function MobileNotificationBanners() {
  const { toasts, dismissToast, isCenterOpen, toggleCenter } = useNotifications()
  const banner = isCenterOpen ? null : toasts[0] // the newest one

  function handleOpen(id) {
    dismissToast(id)
    toggleCenter()
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 top-11 px-2"
      style={{ zIndex: Z_LAYERS.notice }}
    >
      <AnimatePresence>
        {banner && <Banner key={banner.id} banner={banner} onDismiss={dismissToast} onOpen={handleOpen} />}
      </AnimatePresence>
    </div>
  )
}