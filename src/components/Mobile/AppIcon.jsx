import { motion } from 'framer-motion'
import { VARIANT_STYLES } from './mobileLayout'

// One app icon: a rounded tile with the app's glyph, and its label underneath.
// onOpen receives the app id and the icon's position, so the app can zoom out of the icon.
export default function AppIcon({ app, variant, showLabel = true, onOpen }) {
  const styles = VARIANT_STYLES[variant]
  const Icon = app.icon

  return (
    <motion.button
      type="button"
      aria-label={app.name}
      onClick={(event) => onOpen(app.id, event.currentTarget.getBoundingClientRect())}
      whileTap={{ scale: 0.92 }}
      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
      className="flex flex-col items-center gap-1.5"
    >
      <span
        className={`grid place-items-center border border-line bg-surface/90 text-ink shadow-sm ${styles.tile}`}
      >
        <Icon size={styles.glyph} strokeWidth={1.5} aria-hidden="true" />
      </span>
      {showLabel && (
        <span
          aria-hidden="true"
          className={`truncate text-center leading-tight [text-shadow:0_0_8px_var(--bg-main)] ${styles.label}`}
        >
          {app.name}
        </span>
      )}
    </motion.button>
  )
}