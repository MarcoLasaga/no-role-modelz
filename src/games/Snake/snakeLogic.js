// Snake's rules as pure functions (no React). The board is GRID_SIZE x GRID_SIZE cells.
// state = { snake, direction, queue, food, score, status }
//   snake      list of cells, head first: [{ x, y }, ...]
//   direction  'up' | 'down' | 'left' | 'right' (the way it is moving now)
//   queue      turns waiting for the next step (so quick double-taps are not lost)
//   status     'ready' | 'playing' | 'over'

export const GRID_SIZE = 20

const MOVES = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
}
const OPPOSITES = { up: 'down', down: 'up', left: 'right', right: 'left' }

// The snake speeds up a little with every apple, down to a minimum delay.
export function getTickDelay(score) {
  return Math.max(70, 140 - score * 4)
}

// A random empty cell for the next apple.
function placeFood(snake) {
  const taken = new Set(snake.map((cell) => `${cell.x},${cell.y}`))
  const free = []
  for (let y = 0; y < GRID_SIZE; y += 1) {
    for (let x = 0; x < GRID_SIZE; x += 1) {
      if (!taken.has(`${x},${y}`)) free.push({ x, y })
    }
  }
  return free[Math.floor(Math.random() * free.length)]
}

export function createInitialState() {
  const snake = [
    { x: 10, y: 10 },
    { x: 9, y: 10 },
    { x: 8, y: 10 },
  ]
  return { snake, direction: 'right', queue: [], food: placeFood(snake), score: 0, status: 'ready' }
}

export function snakeReducer(state, action) {
  switch (action.type) {
    case 'start':
      return state.status === 'ready' ? { ...state, status: 'playing' } : state

    case 'restart':
      return { ...createInitialState(), status: 'playing' }

    case 'turn': {
      if (state.status === 'over') return state
      // Compare with the last turn waiting in the queue (or the current direction).
      const last = state.queue[state.queue.length - 1] ?? state.direction
      if (action.direction === last || action.direction === OPPOSITES[last] || state.queue.length >= 2) {
        return state
      }
      return {
        ...state,
        queue: [...state.queue, action.direction],
        status: state.status === 'ready' ? 'playing' : state.status, // the first turn starts the game
      }
    }

    case 'tick': {
      if (state.status !== 'playing') return state

      const [queuedTurn, ...restOfQueue] = state.queue
      const direction = queuedTurn ?? state.direction
      const head = state.snake[0]
      const newHead = { x: head.x + MOVES[direction].x, y: head.y + MOVES[direction].y }

      const hitsWall =
        newHead.x < 0 || newHead.y < 0 || newHead.x >= GRID_SIZE || newHead.y >= GRID_SIZE
      const willEat = newHead.x === state.food.x && newHead.y === state.food.y

      // The tail moves out of the way unless the snake just ate, so it is safe to step there.
      const bodyThatBlocks = willEat ? state.snake : state.snake.slice(0, -1)
      const hitsSelf = bodyThatBlocks.some((cell) => cell.x === newHead.x && cell.y === newHead.y)

      if (hitsWall || hitsSelf) return { ...state, direction, queue: restOfQueue, status: 'over' }

      const snake = [newHead, ...(willEat ? state.snake : state.snake.slice(0, -1))]
      return {
        ...state,
        snake,
        direction,
        queue: restOfQueue,
        food: willEat ? placeFood(snake) : state.food,
        score: state.score + (willEat ? 1 : 0),
      }
    }

    default:
      return state
  }
}