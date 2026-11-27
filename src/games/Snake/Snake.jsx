import { useEffect, useReducer, useRef, useState } from 'react'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from 'lucide-react'
import useGameScores from '../../hooks/useGameScores'
import useMediaQuery from '../../hooks/useMediaQuery'
import useWindowFocus from '../../hooks/useWindowFocus'
import useWindowKeyDown from '../../hooks/useWindowKeyDown'
import { GRID_SIZE, createInitialState, getTickDelay, snakeReducer } from './snakeLogic'

const KEY_DIRECTIONS = {
  ArrowUp: 'up', w: 'up', W: 'up',
  ArrowDown: 'down', s: 'down', S: 'down',
  ArrowLeft: 'left', a: 'left', A: 'left',
  ArrowRight: 'right', d: 'right', D: 'right',
}

const CELL_CLASSES = {
  empty: '',
  body: 'bg-ink/70',
  head: 'bg-ink',
  food: 'scale-75 rounded-full bg-ink/50',
}

const overlayButtonClass = 'mt-3 rounded-control bg-ink px-4 py-2 text-sm text-desktop'

export default function Snake() {
  const rootRef = useRef(null)
  const swipeStartRef = useRef(null)
  const [state, dispatch] = useReducer(snakeReducer, undefined, createInitialState)
  const [isPaused, setIsPaused] = useState(false)
  const [isNewBest, setIsNewBest] = useState(false)

  const { scores, recordBest } = useGameScores()
  const hasFocus = useWindowFocus(rootRef)
  const isTouch = useMediaQuery('(pointer: coarse)')

  const best = scores.snake?.best ?? 0
  const isRunning = state.status === 'playing' && !isPaused

  // The game clock: one step every few milliseconds, only while running.
  useEffect(() => {
    if (!isRunning) return
    const intervalId = setInterval(() => dispatch({ type: 'tick' }), getTickDelay(state.score))
    return () => clearInterval(intervalId)
  }, [isRunning, state.score])

  // Pause when the visitor clicks another window, minimizes, or switches tabs.
  useEffect(() => {
    if (!hasFocus) setIsPaused(true)
  }, [hasFocus])

  // Save the score when the game ends.
  useEffect(() => {
    if (state.status === 'over' && state.score > 0) {
      setIsNewBest(recordBest('snake', 'best', state.score))
    }
  }, [state.status, state.score, recordBest])

  function restart() {
    dispatch({ type: 'restart' })
    setIsPaused(false)
    setIsNewBest(false)
  }

  // Space / P / the main button: start, pause, resume, or play again.
  function handlePrimaryAction() {
    if (state.status === 'ready') dispatch({ type: 'start' })
    else if (state.status === 'playing') setIsPaused((paused) => !paused)
    else restart()
  }

  function turn(direction) {
    if (!isPaused) dispatch({ type: 'turn', direction })
  }

  useWindowKeyDown(rootRef, (event) => {
    const direction = KEY_DIRECTIONS[event.key]
    if (direction) {
      event.preventDefault() // stops the arrow keys from scrolling the page
      turn(direction)
      return
    }
    if (event.key === ' ' || event.key === 'p' || event.key === 'P') {
      // A focused button handles Space by itself.
      if (event.key === ' ' && event.target.tagName === 'BUTTON') return
      event.preventDefault()
      handlePrimaryAction()
    }
  })

  // Swipe on the board to steer on touch screens.
  function handleSwipeEnd(event) {
    const start = swipeStartRef.current
    swipeStartRef.current = null
    if (!start) return
    const deltaX = event.clientX - start.x
    const deltaY = event.clientY - start.y
    if (Math.max(Math.abs(deltaX), Math.abs(deltaY)) < 24) return
    if (Math.abs(deltaX) > Math.abs(deltaY)) turn(deltaX > 0 ? 'right' : 'left')
    else turn(deltaY > 0 ? 'down' : 'up')
  }

  // Work out what each of the 400 cells looks like.
  const cells = Array.from({ length: GRID_SIZE * GRID_SIZE }, () => 'empty')
  state.snake.forEach((segment, index) => {
    cells[segment.y * GRID_SIZE + segment.x] = index === 0 ? 'head' : 'body'
  })
  cells[state.food.y * GRID_SIZE + state.food.x] = 'food'

  const showPause = state.status === 'playing' && isPaused

  return (
    <div ref={rootRef} className="mx-auto flex max-w-[360px] flex-col gap-3 p-4">
      <div className="flex items-center justify-between text-sm">
        <p>
          Score <span className="font-medium tabular-nums">{state.score}</span>
        </p>
        <p className="text-ink-muted">
          Best <span className="tabular-nums">{best}</span>
        </p>
      </div>

      <div className="relative">
        <div
          onPointerDown={(event) => {
            swipeStartRef.current = { x: event.clientX, y: event.clientY }
          }}
          onPointerUp={handleSwipeEnd}
          onPointerCancel={() => {
            swipeStartRef.current = null
          }}
          role="img"
          aria-label={`Snake board. Score ${state.score}.`}
          className="grid aspect-square w-full touch-none overflow-hidden rounded-control border border-line bg-desktop"
          style={{ gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)` }}
        >
          {cells.map((type, index) => (
            <div key={index} className={CELL_CLASSES[type]} />
          ))}
        </div>

        {(state.status !== 'playing' || showPause) && (
          <div className="absolute inset-0 grid place-items-center rounded-control bg-surface/85 p-4 text-center">
            <div>
              {state.status === 'ready' && (
                <>
                  <p className="text-sm">Press Space, use the arrow keys, or tap Start.</p>
                  <button type="button" onClick={handlePrimaryAction} className={overlayButtonClass}>
                    Start
                  </button>
                </>
              )}
              {showPause && (
                <>
                  <p className="text-sm font-medium">Paused</p>
                  <button type="button" onClick={() => setIsPaused(false)} className={overlayButtonClass}>
                    Resume
                  </button>
                </>
              )}
              {state.status === 'over' && (
                <>
                  <p className="text-sm font-medium">Game over</p>
                  <p className="mt-1 text-sm text-ink-muted">You scored {state.score}.</p>
                  {isNewBest && <p className="mt-1 text-sm">New high score!</p>}
                  <button type="button" onClick={restart} className={overlayButtonClass}>
                    Play again
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </div>

      {isTouch ? (
        // On-screen D-pad for touch screens.
        <div className="mx-auto grid w-40 grid-cols-3 gap-2">
          {[
            { direction: 'up', label: 'Up', Icon: ArrowUp, position: 'col-start-2' },
            { direction: 'left', label: 'Left', Icon: ArrowLeft, position: 'col-start-1 row-start-2' },
            { direction: 'right', label: 'Right', Icon: ArrowRight, position: 'col-start-3 row-start-2' },
            { direction: 'down', label: 'Down', Icon: ArrowDown, position: 'col-start-2 row-start-3' },
          ].map(({ direction, label, Icon, position }) => (
            <button
              key={direction}
              type="button"
              aria-label={label}
              onPointerDown={() => turn(direction)}
              className={`grid h-12 place-items-center rounded-control border border-line bg-surface ${position}`}
            >
              <Icon size={20} aria-hidden="true" />
            </button>
          ))}
        </div>
      ) : (
        <p className="text-center text-xs text-ink-muted">Arrow keys or WASD to steer. Space pauses.</p>
      )}

      {state.status === 'playing' && !showPause && (
        <button
          type="button"
          onClick={handlePrimaryAction}
          className="mx-auto rounded-control border border-line px-3 py-1.5 text-sm transition-colors hover:bg-ink/5"
        >
          Pause
        </button>
      )}
    </div>
  )
}