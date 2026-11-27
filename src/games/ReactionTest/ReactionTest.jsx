import { useEffect, useRef, useState } from 'react'
import useGameScores from '../../hooks/useGameScores'

// phase: 'idle' -> 'waiting' -> 'go' -> 'result'   (or 'waiting' -> 'early' if you click too soon)
const PHASES = {
  idle: {
    title: 'Click to start',
    hint: 'When the screen turns green, click as fast as you can.',
    className: 'bg-desktop',
  },
  waiting: { title: 'Wait for green…', hint: 'Do not click yet.', className: 'bg-ink text-desktop' },
  go: { title: 'Click now!', hint: '', className: 'bg-emerald-500 text-black' },
  early: { title: 'Too soon!', hint: 'Click to try again.', className: 'bg-red-500/20' },
  result: { title: '', hint: 'Click to try again.', className: 'bg-desktop' },
}

export default function ReactionTest() {
  const [phase, setPhase] = useState('idle')
  const [lastMs, setLastMs] = useState(null)
  const [attempts, setAttempts] = useState([]) // newest first, up to five
  const [isNewBest, setIsNewBest] = useState(false)

  const timeoutRef = useRef(null)
  const goTimeRef = useRef(0)
  const lastHandledRef = useRef(0)

  const { scores, recordBest } = useGameScores()
  const bestMs = scores.reaction?.bestMs

  // Stop any pending timer if the window closes.
  useEffect(() => () => clearTimeout(timeoutRef.current), [])

  function startWaiting() {
    setPhase('waiting')
    setIsNewBest(false)
    const delay = 1500 + Math.random() * 2500 // between 1.5 and 4 seconds
    timeoutRef.current = setTimeout(() => {
      goTimeRef.current = performance.now()
      setPhase('go')
    }, delay)
  }

  function handleAction() {
    const now = performance.now()
    lastHandledRef.current = now

    if (phase === 'waiting') {
      clearTimeout(timeoutRef.current)
      setPhase('early')
    } else if (phase === 'go') {
      const ms = Math.round(now - goTimeRef.current)
      setLastMs(ms)
      setAttempts((previous) => [ms, ...previous].slice(0, 5))
      setIsNewBest(recordBest('reaction', 'bestMs', ms, { lowerIsBetter: true }))
      setPhase('result')
    } else {
      startWaiting()
    }
  }

  // Mouse and touch react on press (not release) so the time is not padded.
  // Space and Enter also work. The click handler is only a fallback (e.g. screen readers).
  function handleKeyDown(event) {
    if ((event.key === ' ' || event.key === 'Enter') && !event.repeat) {
      event.preventDefault()
      handleAction()
    }
  }
  function handleKeyUp(event) {
    if (event.key === ' ') event.preventDefault() // stops Space from also "clicking" on release
  }
  function handleClick() {
    if (performance.now() - lastHandledRef.current > 500) handleAction()
  }

  const config = PHASES[phase]
  const title = phase === 'result' ? `${lastMs} ms` : config.title
  const average =
    attempts.length > 0 ? Math.round(attempts.reduce((sum, value) => sum + value, 0) / attempts.length) : null

  return (
    <div className="mx-auto flex max-w-md flex-col gap-4 p-4">
      <button
        type="button"
        onPointerDown={handleAction}
        onKeyDown={handleKeyDown}
        onKeyUp={handleKeyUp}
        onClick={handleClick}
        className={`flex h-56 w-full flex-col items-center justify-center gap-2 rounded-control border border-line text-center transition-colors ${config.className}`}
      >
        <span className="text-3xl font-light">{title}</span>
        {config.hint && <span className="text-sm opacity-80">{config.hint}</span>}
        {phase === 'result' && isNewBest && <span className="text-sm">New best time!</span>}
      </button>

      <p role="status" className="sr-only">
        {title}. {config.hint}
      </p>

      <dl className="grid grid-cols-3 gap-2 text-center text-sm">
        <div className="rounded-control border border-line p-2">
          <dt className="text-xs text-ink-muted">Last</dt>
          <dd className="tabular-nums">{lastMs !== null ? `${lastMs} ms` : '-'}</dd>
        </div>
        <div className="rounded-control border border-line p-2">
          <dt className="text-xs text-ink-muted">Average</dt>
          <dd className="tabular-nums">{average !== null ? `${average} ms` : '-'}</dd>
        </div>
        <div className="rounded-control border border-line p-2">
          <dt className="text-xs text-ink-muted">Best</dt>
          <dd className="tabular-nums">{bestMs ? `${bestMs} ms` : '-'}</dd>
        </div>
      </dl>

      {attempts.length > 0 && (
        <p className="text-center text-xs text-ink-muted">
          Recent attempts: {attempts.map((value) => `${value} ms`).join(', ')}
        </p>
      )}
    </div>
  )
}