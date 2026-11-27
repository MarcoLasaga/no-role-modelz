import { AnimatePresence, motion } from 'framer-motion'
import { Bot } from 'lucide-react'
import useMediaQuery from '../../hooks/useMediaQuery'
import useWindowManager from '../../hooks/useWindowManager'
import { COMPACT_QUERY } from '../../utils/workspace'
import { Z_LAYERS } from '../../utils/zLayers'

// A small round button that opens (or restores) the Assistant.
// On wide screens it sits in the dock strip at the bottom right, where it cannot cover a window.
// On narrower screens it floats just above the dock.
// It steps out of the way while the Assistant is the active window,
// and on phones while any app fills the screen.
export default function FloatingAssistantButton() {
  const { activeId, openWindow } = useWindowManager()
  const isCompact = useMediaQuery(COMPACT_QUERY)

  const isVisible = activeId !== 'assistant' && !(isCompact && activeId)

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.button
          key="floating-assistant"
          type="button"
          aria-label="Ask the Portfolio Assistant"
          title="Ask the Portfolio Assistant"
          onClick={() => openWindow('assistant')}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.8 }}
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.95 }}
          transition={{ type: 'spring', stiffness: 400, damping: 26 }}
          className="fixed bottom-28 right-4 grid size-12 place-items-center rounded-full bg-ink text-desktop shadow-window min-[900px]:bottom-4"
          style={{ zIndex: Z_LAYERS.systemControls }}
        >
          <Bot size={22} strokeWidth={1.5} aria-hidden="true" />
          <span
            aria-hidden="true"
            className="absolute right-0 top-0 size-3 rounded-full border-2 border-desktop bg-emerald-500"
          />
        </motion.button>
      )}
    </AnimatePresence>
  )
}