import { motion } from 'framer-motion'

// What the dock tells screen readers about each state (see dockBehavior.js for the states).
const STATE_HINTS = {
  launch: '',
  focus: ', open. Bring to front',
  minimize: ', active. Minimize',
  restore: ', minimized. Restore',
}

// The little marker under each icon. Four clearly different looks:
//   launch   (not open)         nothing
//   focus    (open, behind)     a small dot
//   minimize (active)           a wide bar
//   restore  (minimized)        a hollow ring
const INDICATOR_CLASSES = {
  launch: 'size-1 bg-transparent',
  focus: 'size-1 bg-ink/60',
  minimize: 'h-1 w-3 bg-ink',
  restore: 'size-1.5 border border-ink/60 bg-transparent',
}

// The icon tile itself also changes a little: the active app has a darker border,
// and a minimized app is slightly faded.
const TILE_CLASSES = {
  launch: 'border-line',
  focus: 'border-line',
  minimize: 'border-ink',
  restore: 'border-line opacity-70',
}

// One application button in the dock.
//   action = what a click will do right now: 'launch' | 'focus' | 'minimize' | 'restore'
export default function DockItem({ app, action, onSelect }) {
  const Icon = app.icon

  return (
    <div className="group relative flex flex-col items-center">
      <motion.button
        type="button"
        aria-label={`${app.name}${STATE_HINTS[action]}`}
        aria-current={action === 'minimize' ? 'true' : undefined}
        onClick={() => onSelect(app.id)}
        whileHover={{ scale: 1.18, y: -4 }}
        whileTap={{ scale: 0.94 }}
        transition={{ type: 'spring', stiffness: 400, damping: 24 }}
        className={`grid size-11 place-items-center rounded-[12px] border bg-surface text-ink transition-colors ${TILE_CLASSES[action]}`}
      >
        <Icon size={22} strokeWidth={1.5} aria-hidden="true" />
      </motion.button>

      {/* Tooltip: shown on hover or keyboard focus (hidden on small screens) */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-full mb-3 whitespace-nowrap rounded-control bg-ink px-2 py-1 text-xs text-desktop opacity-0 transition-opacity group-hover:opacity-100 group-has-[:focus-visible]:opacity-100 max-sm:hidden"
      >
        {app.name}
      </span>

      {/* Fixed height, so the dock never jumps when the marker changes. */}
      <span aria-hidden="true" className="mt-1 flex h-1.5 items-center justify-center">
        <span className={`rounded-full ${INDICATOR_CLASSES[action]}`} />
      </span>
    </div>
  )
}