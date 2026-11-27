import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import useAchievements from '../../hooks/useAchievements'
import { Z_LAYERS } from '../../utils/zLayers'

const SHOW_MS = 4200
const COLOR_CLASSES = ['bg-ink', 'bg-ink/50', 'bg-accent']

// Small squares and circles falling from the top of the screen.
function createParticles() {
  return Array.from({ length: 36 }, (_, index) => ({
    id: index,
    left: Math.random() * 100,
    size: 6 + Math.random() * 8,
    delay: Math.random() * 0.8,
    duration: 2 + Math.random() * 1.5,
    spin: (Math.random() > 0.5 ? 1 : -1) * (180 + Math.random() * 360),
    round: Math.random() > 0.5,
    color: COLOR_CLASSES[index % COLOR_CLASSES.length],
  }))
}

// A short celebration, played whenever an Easter egg asks for one (e.g. the Konami code).
// It is skipped when animations are off or the device asks for reduced motion.
export default function EasterEggEffect() {
  const { celebration } = useAchievements()
  const prefersReducedMotion = useReducedMotion()
  const [particles, setParticles] = useState([])

  useEffect(() => {
    if (celebration === 0) return
    setParticles(createParticles())
    const timeoutId = setTimeout(() => setParticles([]), SHOW_MS)
    return () => clearTimeout(timeoutId)
  }, [celebration])

  if (prefersReducedMotion || particles.length === 0) return null

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden"
      style={{ zIndex: Z_LAYERS.easterEgg }}
    >
      {particles.map((particle) => (
        <motion.span
          key={`${celebration}-${particle.id}`}
          initial={{ y: '-8vh', rotate: 0, opacity: 1 }}
          animate={{ y: '108vh', rotate: particle.spin, opacity: [1, 1, 0] }}
          transition={{ duration: particle.duration, delay: particle.delay, ease: 'easeIn' }}
          className={`absolute top-0 ${particle.color} ${particle.round ? 'rounded-full' : 'rounded-[2px]'}`}
          style={{ left: `${particle.left}%`, width: particle.size, height: particle.size }}
        />
      ))}
    </div>
  )
}