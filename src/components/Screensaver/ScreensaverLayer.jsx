import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import useClock from '../../hooks/useClock'
import useScreensaver from '../../hooks/useScreensaver'
import { OS_NAME } from '../../utils/systemInfo'
import { Z_LAYERS } from '../../utils/zLayers'

function Screensaver({ onDismiss }) {
  const now = useClock()
  const [offset, setOffset] = useState({ x: 0, y: 0 }) // how far the clock has drifted, in vw / vh
  const shownAtRef = useRef(Date.now())

  // Every few seconds the clock drifts to a new spot (so no pixel stays lit for long).
  useEffect(() => {
    const intervalId = setInterval(() => {
      setOffset({ x: Math.random() * 40 - 20, y: Math.random() * 40 - 20 })
    }, 9000)
    return () => clearInterval(intervalId)
  }, [])

  // Wake up on any key, click, touch, scroll, or real mouse movement.
  useEffect(() => {
    function wake(event) {
      if (Date.now() - shownAtRef.current < 700) return // ignore the activity that started us
      if (event.type === 'keydown') {
        // The key that wakes the screen should not also type into whatever is behind it.
        event.preventDefault()
        event.stopPropagation()
      }
      onDismiss()
    }
    function handleMove(event) {
      if (Math.abs(event.movementX) + Math.abs(event.movementY) > 4) wake(event)
    }

    window.addEventListener('keydown', wake, true)
    window.addEventListener('pointerdown', wake, true)
    window.addEventListener('wheel', wake, true)
    window.addEventListener('touchstart', wake, true)
    window.addEventListener('pointermove', handleMove, true)
    return () => {
      window.removeEventListener('keydown', wake, true)
      window.removeEventListener('pointerdown', wake, true)
      window.removeEventListener('wheel', wake, true)
      window.removeEventListener('touchstart', wake, true)
      window.removeEventListener('pointermove', handleMove, true)
    }
  }, [onDismiss])

  const time = now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
  const date = now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })

  return (
    <motion.div
      role="dialog"
      aria-label="Screensaver. Move the pointer or press any key to return."
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.8 }}
      className="fixed inset-0 grid place-items-center overflow-hidden bg-[#0E0E0E] text-[#EDEDED]"
      style={{ zIndex: Z_LAYERS.screensaver }}
    >
      <motion.div
        animate={{ x: `${offset.x}vw`, y: `${offset.y}vh` }}
        transition={{ duration: 9, ease: 'easeInOut' }}
        className="text-center"
      >
        <p className="text-7xl font-light tabular-nums">{time}</p>
        <p className="mt-2 text-base text-[#A0A0A0]">{date}</p>
        <p className="mt-8 font-display text-3xl italic text-[#A0A0A0]">{OS_NAME.toLowerCase()}</p>
      </motion.div>
      <p className="absolute bottom-8 text-xs text-[#8F8F8F]">Move the pointer or press any key to return.</p>
    </motion.div>
  )
}

// Shows the screensaver while it is active.
export default function ScreensaverLayer() {
  const { isActive, stop } = useScreensaver()
  return <AnimatePresence>{isActive && <Screensaver key="screensaver" onDismiss={stop} />}</AnimatePresence>
}