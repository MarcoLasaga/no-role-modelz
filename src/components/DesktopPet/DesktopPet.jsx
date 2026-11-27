import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useAnimationControls } from 'framer-motion'
import { PET_CLICK_MESSAGES, PET_IDLE_MESSAGES } from '../../data/petData'
import useAchievements from '../../hooks/useAchievements'
import useMediaQuery from '../../hooks/useMediaQuery'
import usePreferences from '../../hooks/usePreferences'
import useWindowManager from '../../hooks/useWindowManager'
import { COMPACT_QUERY } from '../../utils/workspace'
import { Z_LAYERS } from '../../utils/zLayers'

const pickRandom = (list) => list[Math.floor(Math.random() * list.length)]

// The pet's face, drawn with the theme colors so it looks right in light and dark mode.
function PetFace() {
  const stroke = { stroke: 'var(--text-primary)', strokeWidth: 2 }
  const fill = 'var(--bg-surface)'
  const blink = { duration: 4.5, repeat: Infinity, times: [0, 0.9, 0.93, 0.96, 1] }

  return (
    <svg viewBox="0 0 64 64" className="size-14" aria-hidden="true">
      <path d="M14 28 L17 8 L30 21 Z" fill={fill} strokeLinejoin="round" {...stroke} />
      <path d="M50 28 L47 8 L34 21 Z" fill={fill} strokeLinejoin="round" {...stroke} />
      <ellipse cx="32" cy="39" rx="22" ry="19" fill={fill} {...stroke} />
      {/* The eyes blink every few seconds by squashing their height. */}
      <motion.ellipse cx="24" cy="37" rx="2.5" ry="3" fill="var(--text-primary)" animate={{ ry: [3, 3, 0.4, 3, 3] }} transition={blink} />
      <motion.ellipse cx="40" cy="37" rx="2.5" ry="3" fill="var(--text-primary)" animate={{ ry: [3, 3, 0.4, 3, 3] }} transition={blink} />
      <path d="M29 44 Q32 47 35 44" fill="none" strokeLinecap="round" {...stroke} />
    </svg>
  )
}

// A small companion in the bottom-left corner. It sits below the windows, so it never gets in the way.
// Click it for a hop and a message. Click it ten times quickly for a surprise.
export default function DesktopPet() {
  const { preferences } = usePreferences()
  const { activeId } = useWindowManager()
  const { discoverEgg } = useAchievements()
  const isCompact = useMediaQuery(COMPACT_QUERY)
  const hopControls = useAnimationControls()

  const [message, setMessage] = useState(null) // { id, text }
  const messageCounter = useRef(0)
  const clickTimesRef = useRef([])

  // On phones it steps aside whenever an app is open.
  const isVisible = preferences.showPet && !(isCompact && activeId)

  const say = useCallback((text) => {
    messageCounter.current += 1
    setMessage({ id: messageCounter.current, text })
  }, [])

  // The speech bubble disappears by itself.
  useEffect(() => {
    if (!message) return
    const timeoutId = setTimeout(() => setMessage(null), 4500)
    return () => clearTimeout(timeoutId)
  }, [message])

  // Now and then (every 45 to 90 seconds) the pet says something on its own.
  useEffect(() => {
    if (!isVisible) return
    let timeoutId
    function scheduleNext() {
      timeoutId = setTimeout(
        () => {
          say(pickRandom(PET_IDLE_MESSAGES))
          scheduleNext()
        },
        45000 + Math.random() * 45000,
      )
    }
    scheduleNext()
    return () => clearTimeout(timeoutId)
  }, [isVisible, say])

  function handleClick() {
    hopControls.start({ y: [0, -16, 0], transition: { duration: 0.45, ease: 'easeOut' } })
    say(pickRandom(PET_CLICK_MESSAGES))

    // Ten clicks within eight seconds is an Easter egg.
    const now = Date.now()
    clickTimesRef.current = [...clickTimesRef.current.filter((time) => now - time < 8000), now]
    if (clickTimesRef.current.length >= 10) {
      clickTimesRef.current = []
      discoverEgg('pet-party', { message: 'You and your desktop pet are having a party.', celebrate: true })
    }
  }

  if (!isVisible) return null

  return (
    <div className="fixed bottom-28 left-4" style={{ zIndex: Z_LAYERS.pet }}>
      <div role="status" aria-live="polite" className="absolute bottom-full left-0 mb-2">
        <AnimatePresence>
          {message && (
            <motion.p
              key={message.id}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="w-max max-w-52 rounded-[12px] border border-line bg-surface px-3 py-2 text-xs shadow-window"
            >
              {message.text}
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      <motion.button
        type="button"
        aria-label="Desktop pet. Click to say hi."
        onClick={handleClick}
        animate={hopControls}
        className="block rounded-full"
      >
        {/* A gentle, endless bob. */}
        <motion.div animate={{ y: [0, -3, 0] }} transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}>
          <PetFace />
        </motion.div>
      </motion.button>
    </div>
  )
}