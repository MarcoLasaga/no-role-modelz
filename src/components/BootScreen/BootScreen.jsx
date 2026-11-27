import { useEffect, useRef } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { STARTUP_NAME } from '../../utils/systemInfo'
import { Z_LAYERS } from '../../utils/zLayers'

// How long the intro lasts before it hands over to the desktop (the fade-out comes after this).
const FULL_SEQUENCE_MS = 3000
const REDUCED_SEQUENCE_MS = 1600

// The startup intro. It plays by itself on every visit and has NO skip control.
// Full version:    blank screen -> name fades in -> loading line fills -> soft zoom and fade into the desktop
// Reduced motion:  the same steps using only gentle fades (nothing moves), and it is shorter.
export default function BootScreen({ onFinish }) {
  const prefersReducedMotion = useReducedMotion()
  // Also treat Settings > "Desktop animations: off" as reduced motion.
  const isReduced = prefersReducedMotion || document.documentElement.classList.contains('no-animations')

  // The timer is the only thing that ends the intro. (Keeping onFinish in a ref means a re-render
  // of the parent can never restart the timer.)
  const finishRef = useRef(onFinish)
  useEffect(() => {
    finishRef.current = onFinish
  })
  const durationMs = isReduced ? REDUCED_SEQUENCE_MS : FULL_SEQUENCE_MS
  useEffect(() => {
    const timeoutId = setTimeout(() => finishRef.current(), durationMs)
    return () => clearTimeout(timeoutId)
  }, [durationMs])

  // "Marco Lasaga MarcOS" -> "Marco Lasaga" on one line and "MarcOS" under it.
  const words = STARTUP_NAME.trim().split(/\s+/)
  const systemWord = words.length > 1 ? words[words.length - 1] : STARTUP_NAME
  const ownerWords = words.length > 1 ? words.slice(0, -1).join(' ') : ''

  const rise = isReduced ? 0 : 8

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={isReduced ? { opacity: 0 } : { opacity: 0, scale: 1.04 }}
      transition={{ duration: isReduced ? 0.5 : 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 grid place-items-center bg-desktop"
      style={{ zIndex: Z_LAYERS.boot }}
    >
      {/* Screen readers hear a short status instead of the animation. */}
      <p role="status" className="sr-only">
        Starting {STARTUP_NAME}
      </p>

      <div aria-hidden="true" className="flex flex-col items-center px-6 text-center">
        {ownerWords && (
          <motion.p
            initial={{ opacity: 0, y: rise }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="font-display text-5xl italic leading-none sm:text-6xl"
          >
            {ownerWords}
          </motion.p>
        )}
        <motion.p
          initial={{ opacity: 0, y: rise }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className={`text-xl font-light tracking-[0.25em] ${ownerWords ? 'mt-4' : 'font-display text-5xl italic tracking-normal'}`}
        >
          {systemWord}
        </motion.p>

        {/* The loading line. In the reduced version it simply fades in at full length. */}
        <div className="mt-12 h-px w-40 overflow-hidden bg-line">
          {isReduced ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.5 }}
              className="h-full bg-ink"
            />
          ) : (
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 1.7, delay: 1.0, ease: 'easeInOut' }}
              className="h-full origin-left bg-ink"
            />
          )}
        </div>
      </div>
    </motion.div>
  )
}