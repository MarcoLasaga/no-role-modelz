import { Brain, Hand, Hash, Worm, Zap } from 'lucide-react'

// The games shown on the selection screen.
// getSummary(scores) returns the line of text under the game's name (your record).
export const GAMES = [
  {
    id: 'snake',
    name: 'Snake',
    description: 'Eat, grow, and avoid the walls and your own tail.',
    icon: Worm,
    getSummary: (scores) => (scores.snake?.best ? `Best score: ${scores.snake.best}` : 'No score yet'),
  },
  {
    id: 'tictactoe',
    name: 'Tic-Tac-Toe',
    description: 'Play a friend, or take on the computer.',
    icon: Hash,
    getSummary: (scores) => {
      const record = scores.tictactoe
      return record
        ? `Vs computer: ${record.wins ?? 0} won, ${record.losses ?? 0} lost, ${record.draws ?? 0} drawn`
        : 'No games yet'
    },
  },
  {
    id: 'memory',
    name: 'Memory Match',
    description: 'Flip cards and find all eight pairs.',
    icon: Brain,
    getSummary: (scores) =>
      scores.memory?.bestMoves
        ? `Best: ${scores.memory.bestMoves} moves, ${scores.memory.bestSeconds}s`
        : 'No record yet',
  },
  {
    id: 'reaction',
    name: 'Reaction Time Test',
    description: 'Click the moment the screen turns green.',
    icon: Zap,
    getSummary: (scores) => (scores.reaction?.bestMs ? `Best: ${scores.reaction.bestMs} ms` : 'No record yet'),
  },
  {
    id: 'rps',
    name: 'Rock Paper Scissors',
    description: 'Beat the computer and build a winning streak.',
    icon: Hand,
    getSummary: (scores) =>
      scores.rps?.bestStreak ? `Best streak: ${scores.rps.bestStreak}` : 'No streak yet',
  },
]