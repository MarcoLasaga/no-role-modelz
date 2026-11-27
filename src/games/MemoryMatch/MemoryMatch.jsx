import { useEffect, useRef, useState } from 'react'
import { Anchor, Cloud, Flame, Leaf, Moon, Music, Star, Sun } from 'lucide-react'
import useGameScores from '../../hooks/useGameScores'
import useWindowFocus from '../../hooks/useWindowFocus'

const SYMBOLS = [
  { id: 'star', name: 'Star', Icon: Star },
  { id: 'moon', name: 'Moon', Icon: Moon },
  { id: 'sun', name: 'Sun', Icon: Sun },
  { id: 'cloud', name: 'Cloud', Icon: Cloud },
  { id: 'leaf', name: 'Leaf', Icon: Leaf },
  { id: 'flame', name: 'Flame', Icon: Flame },
  { id: 'anchor', name: 'Anchor', Icon: Anchor },
  { id: 'music', name: 'Note', Icon: Music },
]

// Two of every symbol, shuffled (Fisher-Yates shuffle).
function createDeck() {
  const deck = [...SYMBOLS, ...SYMBOLS].map((symbol, index) => ({ id: index, symbolId: symbol.id }))
  for (let index = deck.length - 1; index > 0; index -= 1) {
    const swapWith = Math.floor(Math.random() * (index + 1))
    ;[deck[index], deck[swapWith]] = [deck[swapWith], deck[index]]
  }
  return deck
}

const formatTime = (seconds) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
const symbolById = (symbolId) => SYMBOLS.find((symbol) => symbol.id === symbolId)

export default function MemoryMatch() {
  const rootRef = useRef(null)
  const [cards, setCards] = useState(createDeck)
  const [flipped, setFlipped] = useState([]) // ids of face-up cards that are not matched yet (max 2)
  const [matched, setMatched] = useState([]) // ids of matched cards
  const [moves, setMoves] = useState(0)
  const [seconds, setSeconds] = useState(0)
  const [hasStarted, setHasStarted] = useState(false)
  const [result, setResult] = useState(null) // { newBestMoves, newBestTime } after winning

  const { scores, recordBest } = useGameScores()
  const hasFocus = useWindowFocus(rootRef)

  const isWon = matched.length === cards.length

  // When two cards are up: keep them if they match, otherwise flip them back after a moment.
  useEffect(() => {
    if (flipped.length !== 2) return
    const [first, second] = flipped.map((id) => cards.find((card) => card.id === id))
    const isMatch = first.symbolId === second.symbolId

    const timeoutId = setTimeout(
      () => {
        if (isMatch) setMatched((previous) => [...previous, first.id, second.id])
        setFlipped([])
      },
      isMatch ? 350 : 800,
    )
    return () => clearTimeout(timeoutId)
  }, [flipped, cards])

  // The timer runs once you flip the first card, and pauses when this window is not in use.
  useEffect(() => {
    if (!hasStarted || isWon || !hasFocus) return
    const intervalId = setInterval(() => setSeconds((previous) => previous + 1), 1000)
    return () => clearInterval(intervalId)
  }, [hasStarted, isWon, hasFocus])

  // When every pair is found, save the records.
  useEffect(() => {
    if (!isWon) return
    setResult({
      newBestMoves: recordBest('memory', 'bestMoves', moves, { lowerIsBetter: true }),
      newBestTime: recordBest('memory', 'bestSeconds', seconds, { lowerIsBetter: true }),
    })
    // Only run once, at the moment of winning.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isWon])

  function handleFlip(card) {
    if (flipped.length === 2 || flipped.includes(card.id) || matched.includes(card.id) || isWon) return
    setHasStarted(true)
    setFlipped((previous) => [...previous, card.id])
    if (flipped.length === 1) setMoves((previous) => previous + 1) // a move = turning over a pair
  }

  function restart() {
    setCards(createDeck())
    setFlipped([])
    setMatched([])
    setMoves(0)
    setSeconds(0)
    setHasStarted(false)
    setResult(null)
  }

  const record = scores.memory

  return (
    <div ref={rootRef} className="mx-auto flex max-w-[360px] flex-col gap-3 p-4">
      <div role="status" className="flex items-center justify-between text-sm">
        <p>
          Moves <span className="font-medium tabular-nums">{moves}</span>
        </p>
        <p>
          Time <span className="font-medium tabular-nums">{formatTime(seconds)}</span>
        </p>
        <p className="text-ink-muted">
          Pairs <span className="tabular-nums">{matched.length / 2}/{SYMBOLS.length}</span>
        </p>
      </div>

      <div className="grid grid-cols-4 gap-2">
        {cards.map((card, index) => {
          const symbol = symbolById(card.symbolId)
          const isMatched = matched.includes(card.id)
          const isFaceUp = isMatched || flipped.includes(card.id)
          const Icon = symbol.Icon
          return (
            <button
              key={card.id}
              type="button"
              disabled={isMatched}
              onClick={() => handleFlip(card)}
              aria-label={
                isFaceUp
                  ? `Card ${index + 1}, ${symbol.name}${isMatched ? ', matched' : ''}`
                  : `Card ${index + 1}, face down`
              }
              className={`grid aspect-square place-items-center rounded-control border transition-colors ${
                isMatched
                  ? 'border-line bg-ink/10 text-ink'
                  : isFaceUp
                    ? 'border-ink bg-surface text-ink'
                    : 'border-ink bg-ink text-desktop hover:opacity-90'
              }`}
            >
              {isFaceUp ? <Icon size={28} strokeWidth={1.5} aria-hidden="true" /> : null}
            </button>
          )
        })}
      </div>

      {isWon && result && (
        <div role="status" className="rounded-control border border-line p-3 text-center text-sm">
          <p className="font-medium">
            You found every pair in {moves} moves and {formatTime(seconds)}.
          </p>
          {result.newBestMoves && <p className="mt-1">New best for moves!</p>}
          {result.newBestTime && <p className="mt-1">New best time!</p>}
        </div>
      )}

      <div className="text-center">
        <button
          type="button"
          onClick={restart}
          className="rounded-control border border-line px-4 py-2 text-sm transition-colors hover:bg-ink/5"
        >
          {isWon ? 'Play again' : 'Restart'}
        </button>
        <p className="mt-3 text-xs text-ink-muted">
          {record?.bestMoves
            ? `Best: ${record.bestMoves} moves, ${formatTime(record.bestSeconds)}`
            : 'Find all eight pairs in as few moves as you can.'}
        </p>
      </div>
    </div>
  )
}