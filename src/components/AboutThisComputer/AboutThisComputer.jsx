import { motion } from 'framer-motion'
import useTheme from '../../hooks/useTheme'
import { OS_NAME, OS_VERSION } from '../../utils/systemInfo'
import { Z_LAYERS } from '../../utils/zLayers'

// Small dialog with system details. Closes with the button, Escape, or a click outside.
export default function AboutThisComputer({ onClose, onReplayBoot }) {
  const { resolvedTheme } = useTheme()

  const details = [
    ['System', `${OS_NAME} ${OS_VERSION}`],
    ['Display', `${window.innerWidth} × ${window.innerHeight}`],
    ['Appearance', resolvedTheme === 'dark' ? 'Dark' : 'Light'],
    ['Time zone', Intl.DateTimeFormat().resolvedOptions().timeZone],
  ]

  // Keeps Tab inside the dialog while it is open, and closes on Escape.
  function handleKeyDown(event) {
    if (event.key === 'Escape') {
      onClose()
      return
    }
    if (event.key !== 'Tab') return
    const buttons = event.currentTarget.querySelectorAll('button')
    const first = buttons[0]
    const last = buttons[buttons.length - 1]
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }

  return (
    <motion.div
      data-no-desktop-menu
      onKeyDown={handleKeyDown}
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.15 }}
      className="fixed inset-0 grid place-items-center bg-black/20 p-4"
      style={{ zIndex: Z_LAYERS.dialog }}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="about-computer-title"
        initial={{ opacity: 0, scale: 0.97, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97 }}
        transition={{ duration: 0.2 }}
        className="w-full max-w-sm rounded-window border border-line bg-surface p-6 shadow-window"
      >
        <h2 id="about-computer-title" className="font-display text-4xl italic leading-none">
          {OS_NAME.toLowerCase()}
        </h2>

        <dl className="mt-6 divide-y divide-line text-sm">
          {details.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4 py-2">
              <dt className="text-ink-muted">{label}</dt>
              <dd className="text-right">{value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            onClick={onReplayBoot}
            className="rounded-control border border-line px-3 py-2 text-sm transition-colors hover:bg-desktop"
          >
            Replay startup
          </button>
          <button
            type="button"
            autoFocus
            onClick={onClose}
            className="rounded-control bg-ink px-3 py-2 text-sm text-desktop"
          >
            Close
          </button>
        </div>
      </motion.div>
    </motion.div>
  )
}