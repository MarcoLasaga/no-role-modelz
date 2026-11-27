import { useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import MemoryMatch from '../../games/MemoryMatch/MemoryMatch'
import ReactionTest from '../../games/ReactionTest/ReactionTest'
import RockPaperScissors from '../../games/RockPaperScissors/RockPaperScissors'
import Snake from '../../games/Snake/Snake'
import TicTacToe from '../../games/TicTacToe/TicTacToe'
import { GAMES } from '../../data/gamesData'
import useAchievements from '../../hooks/useAchievements'
import useGameScores from '../../hooks/useGameScores'

// Which component plays which game (the ids match gamesData.js).
const GAME_COMPONENTS = {
  snake: Snake,
  tictactoe: TicTacToe,
  memory: MemoryMatch,
  reaction: ReactionTest,
  rps: RockPaperScissors,
}

// The Games app: a selection screen, and one game at a time.
export default function GamesApp() {
  const [activeId, setActiveId] = useState(null)
  const { scores } = useGameScores()
  const { unlock } = useAchievements()

  const activeGame = GAMES.find((game) => game.id === activeId)

  if (activeGame) {
    const Game = GAME_COMPONENTS[activeGame.id]
    return (
      <div className="flex h-full flex-col">
        {/* A <div>, not a <header>: games ignore keys pressed inside <header> elements. */}
        <div className="flex items-center gap-2 border-b border-line px-3 py-2">
          <button
            type="button"
            onClick={() => setActiveId(null)}
            className="flex items-center gap-2 rounded-control px-2 py-1 text-sm transition-colors hover:bg-ink/5"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            All games
          </button>
          <h1 className="text-sm font-medium">{activeGame.name}</h1>
        </div>
        {/* The first click or key press inside a game counts as playing it ("Gamer" achievement). */}
        <div
          onPointerDownCapture={() => unlock('gamer')}
          onKeyDownCapture={() => unlock('gamer')}
          className="min-h-0 flex-1 overflow-y-auto"
        >
          <Game />
        </div>
      </div>
    )
  }

  return (
    <div className="p-5">
      <h1 className="text-xl font-medium">Games</h1>
      <p className="mt-1 text-sm text-ink-muted">Pick a game. Your records are saved in this browser.</p>

      <ul className="mt-5 grid list-none grid-cols-[repeat(auto-fill,minmax(14rem,1fr))] gap-3 p-0">
        {GAMES.map((game) => {
          const Icon = game.icon
          return (
            <li key={game.id}>
              <button
                type="button"
                onClick={() => setActiveId(game.id)}
                className="flex h-full w-full flex-col items-start gap-1 rounded-control border border-line bg-surface p-4 text-left transition-colors hover:bg-ink/5"
              >
                <Icon size={28} strokeWidth={1.25} aria-hidden="true" />
                <span className="mt-2 text-sm font-medium">{game.name}</span>
                <span className="text-xs text-ink-muted">{game.description}</span>
                <span className="mt-2 text-xs">{game.getSummary(scores)}</span>
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}