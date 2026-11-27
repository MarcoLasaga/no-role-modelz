import { useState } from 'react'
import { Hand, Mountain, Scissors } from 'lucide-react'
import useGameScores from '../../hooks/useGameScores'

// "beats" says which choice each one wins against.
const CHOICES = [
  { id: 'rock', label: 'Rock', Icon: Mountain, beats: 'scissors' },
  { id: 'paper', label: 'Paper', Icon: Hand, beats: 'rock' },
  { id: 'scissors', label: 'Scissors', Icon: Scissors, beats: 'paper' },
]
const choiceById = (id) => CHOICES.find((choice) => choice.id === id)

const OUTCOME_TEXT = { win: 'You win this round!', lose: 'The computer wins this round.', tie: "It's a tie." }

export default function RockPaperScissors() {
  const [tally, setTally] = useState({ player: 0, computer: 0, ties: 0 })
  const [round, setRound] = useState(null) // { player, computer, outcome } for the latest round
  const [streak, setStreak] = useState(0) // wins in a row
  const [isNewBest, setIsNewBest] = useState(false)

  const { scores, recordBest } = useGameScores()
  const bestStreak = scores.rps?.bestStreak ?? 0

  function play(playerId) {
    const computerId = CHOICES[Math.floor(Math.random() * CHOICES.length)].id
    let outcome = 'tie'
    if (playerId !== computerId) {
      outcome = choiceById(playerId).beats === computerId ? 'win' : 'lose'
    }

    // A tie keeps your streak alive. A loss ends it.
    const nextStreak = outcome === 'win' ? streak + 1 : outcome === 'lose' ? 0 : streak

    setRound({ player: playerId, computer: computerId, outcome })
    setStreak(nextStreak)
    setIsNewBest(outcome === 'win' && recordBest('rps', 'bestStreak', nextStreak))
    setTally((previous) => ({
      player: previous.player + (outcome === 'win' ? 1 : 0),
      computer: previous.computer + (outcome === 'lose' ? 1 : 0),
      ties: previous.ties + (outcome === 'tie' ? 1 : 0),
    }))
  }

  function resetScore() {
    setTally({ player: 0, computer: 0, ties: 0 })
    setRound(null)
    setStreak(0)
    setIsNewBest(false)
  }

  const playerChoice = round && choiceById(round.player)
  const computerChoice = round && choiceById(round.computer)

  return (
    <div className="mx-auto flex max-w-md flex-col gap-4 p-4">
      <dl className="grid grid-cols-3 gap-2 text-center text-sm">
        <div className="rounded-control border border-line p-2">
          <dt className="text-xs text-ink-muted">You</dt>
          <dd className="text-lg tabular-nums">{tally.player}</dd>
        </div>
        <div className="rounded-control border border-line p-2">
          <dt className="text-xs text-ink-muted">Ties</dt>
          <dd className="text-lg tabular-nums">{tally.ties}</dd>
        </div>
        <div className="rounded-control border border-line p-2">
          <dt className="text-xs text-ink-muted">Computer</dt>
          <dd className="text-lg tabular-nums">{tally.computer}</dd>
        </div>
      </dl>

      <div role="status" className="grid min-h-32 place-items-center rounded-control border border-line p-4 text-center">
        {round ? (
          <div>
            <div className="flex items-center justify-center gap-6">
              <div>
                <playerChoice.Icon size={32} strokeWidth={1.25} aria-hidden="true" className="mx-auto" />
                <p className="mt-1 text-xs text-ink-muted">You: {playerChoice.label}</p>
              </div>
              <span aria-hidden="true" className="text-sm text-ink-muted">
                vs
              </span>
              <div>
                <computerChoice.Icon size={32} strokeWidth={1.25} aria-hidden="true" className="mx-auto" />
                <p className="mt-1 text-xs text-ink-muted">Computer: {computerChoice.label}</p>
              </div>
            </div>
            <p className="mt-3 text-sm font-medium">{OUTCOME_TEXT[round.outcome]}</p>
            {isNewBest && <p className="mt-1 text-sm">New best streak: {streak}!</p>}
          </div>
        ) : (
          <p className="text-sm text-ink-muted">Pick rock, paper, or scissors to play.</p>
        )}
      </div>

      <div className="grid grid-cols-3 gap-2">
        {CHOICES.map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => play(id)}
            className="flex flex-col items-center gap-2 rounded-control border border-line bg-surface px-3 py-4 text-sm transition-colors hover:bg-ink/5"
          >
            <Icon size={24} strokeWidth={1.5} aria-hidden="true" />
            {label}
          </button>
        ))}
      </div>

      <div className="flex items-center justify-between text-xs text-ink-muted">
        <p>
          Streak {streak}, best {bestStreak}
        </p>
        <button
          type="button"
          onClick={resetScore}
          className="rounded-control border border-line px-3 py-1.5 text-sm text-ink transition-colors hover:bg-ink/5"
        >
          Reset score
        </button>
      </div>
    </div>
  )
}