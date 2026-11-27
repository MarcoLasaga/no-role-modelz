import { useEffect, useRef, useState } from 'react'
import useGameScores from '../../hooks/useGameScores'

const LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
  [0, 3, 6], [1, 4, 7], [2, 5, 8], // columns
  [0, 4, 8], [2, 4, 6], // diagonals
]
const EMPTY_BOARD = Array(9).fill(null)

const pickRandom = (list) => list[Math.floor(Math.random() * list.length)]

// Returns { player: 'X' | 'O', line: [a, b, c] } if someone has three in a row.
function getWinner(board) {
  for (const line of LINES) {
    const [a, b, c] = line
    if (board[a] && board[a] === board[b] && board[a] === board[c]) return { player: board[a], line }
  }
  return null
}

function placeMark(board, index, mark) {
  const next = [...board]
  next[index] = mark
  return next
}

// A simple opponent: win if it can, block if it must, otherwise usually take the
// center or a corner, and sometimes just a random square (so it is beatable).
function chooseComputerMove(board) {
  for (const mark of ['O', 'X']) {
    for (const line of LINES) {
      const values = line.map((index) => board[index])
      if (values.filter((value) => value === mark).length === 2 && values.includes(null)) {
        return line[values.indexOf(null)]
      }
    }
  }
  if (board[4] === null && Math.random() < 0.85) return 4
  const corners = [0, 2, 6, 8].filter((index) => board[index] === null)
  if (corners.length > 0 && Math.random() < 0.8) return pickRandom(corners)
  return pickRandom(board.map((value, index) => (value === null ? index : null)).filter((index) => index !== null))
}

const modeButtonClass = (isActive) =>
  `rounded-control border px-3 py-1.5 text-sm transition-colors ${
    isActive ? 'border-ink bg-ink/5' : 'border-line hover:bg-ink/5'
  }`

export default function TicTacToe() {
  const [mode, setMode] = useState('computer') // 'computer' or 'two'
  const [board, setBoard] = useState(EMPTY_BOARD)
  const [xIsNext, setXIsNext] = useState(true) // the player (or Player 1) is always X and goes first
  const recordedRef = useRef(false) // makes sure each finished game is counted once

  const { scores, increment } = useGameScores()

  const result = getWinner(board)
  const winnerMark = result?.player ?? null
  const isDraw = !result && board.every(Boolean)
  const isOver = Boolean(result) || isDraw
  const isComputerTurn = mode === 'computer' && !xIsNext && !isOver

  // The computer "thinks" for a moment, then plays.
  useEffect(() => {
    if (!isComputerTurn) return
    const timeoutId = setTimeout(() => {
      setBoard((previous) => placeMark(previous, chooseComputerMove(previous), 'O'))
      setXIsNext(true)
    }, 450)
    return () => clearTimeout(timeoutId)
  }, [isComputerTurn, board])

  // Keep a win/loss/draw record against the computer.
  useEffect(() => {
    if (!isOver || mode !== 'computer' || recordedRef.current) return
    recordedRef.current = true
    if (winnerMark === 'X') increment('tictactoe', 'wins')
    else if (winnerMark === 'O') increment('tictactoe', 'losses')
    else increment('tictactoe', 'draws')
  }, [isOver, mode, winnerMark, increment])

  function newGame() {
    setBoard(EMPTY_BOARD)
    setXIsNext(true)
    recordedRef.current = false
  }

  function switchMode(nextMode) {
    setMode(nextMode)
    newGame()
  }

  function handleCellClick(index) {
    if (board[index] || isOver || isComputerTurn) return
    setBoard((previous) => placeMark(previous, index, xIsNext ? 'X' : 'O'))
    setXIsNext(!xIsNext)
  }

  let statusText
  if (winnerMark) {
    if (mode === 'computer') statusText = winnerMark === 'X' ? 'You win!' : 'The computer wins.'
    else statusText = `${winnerMark} wins!`
  } else if (isDraw) statusText = "It's a draw."
  else if (isComputerTurn) statusText = 'Computer is thinking…'
  else if (mode === 'computer') statusText = 'Your turn (X)'
  else statusText = `${xIsNext ? 'X' : 'O'}'s turn`

  const record = scores.tictactoe

  return (
    <div className="mx-auto flex max-w-[320px] flex-col gap-4 p-4">
      <div role="group" aria-label="Game mode" className="flex justify-center gap-2">
        <button type="button" aria-pressed={mode === 'computer'} onClick={() => switchMode('computer')} className={modeButtonClass(mode === 'computer')}>
          Vs computer
        </button>
        <button type="button" aria-pressed={mode === 'two'} onClick={() => switchMode('two')} className={modeButtonClass(mode === 'two')}>
          Two players
        </button>
      </div>

      <p role="status" className="text-center text-sm font-medium">
        {statusText}
      </p>

      <div className="grid grid-cols-3 gap-2">
        {board.map((cell, index) => {
          const isWinningCell = result?.line.includes(index)
          return (
            <button
              key={index}
              type="button"
              aria-label={`Row ${Math.floor(index / 3) + 1}, column ${(index % 3) + 1}, ${cell ?? 'empty'}`}
              onClick={() => handleCellClick(index)}
              disabled={Boolean(cell) || isOver || isComputerTurn}
              className={`grid aspect-square place-items-center rounded-control border text-4xl font-medium transition-colors ${
                isWinningCell ? 'border-ink bg-ink/10' : 'border-line bg-surface hover:bg-ink/5'
              } disabled:hover:bg-surface`}
            >
              {cell}
            </button>
          )
        })}
      </div>

      <div className="text-center">
        <button
          type="button"
          onClick={newGame}
          className="rounded-control border border-line px-4 py-2 text-sm transition-colors hover:bg-ink/5"
        >
          New game
        </button>
        {mode === 'computer' && (
          <p className="mt-3 text-xs text-ink-muted">
            Your record: {record?.wins ?? 0} won, {record?.losses ?? 0} lost, {record?.draws ?? 0} drawn
          </p>
        )}
      </div>
    </div>
  )
}