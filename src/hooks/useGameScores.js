import { useCallback, useEffect, useRef } from 'react'
import { STORAGE_KEYS } from '../utils/storageKeys'
import useLocalStorage from './useLocalStorage'

// High scores for every game, saved in this browser.
// scores looks like: { snake: { best: 12 }, memory: { bestMoves: 14, bestSeconds: 40 }, ... }
//
//   recordBest('snake', 'best', 12)                              -> true if it is a new record
//   recordBest('reaction', 'bestMs', 250, { lowerIsBetter: true })
//   increment('tictactoe', 'wins')                               -> counts up by one
export default function useGameScores() {
  const [scores, setScores] = useLocalStorage(STORAGE_KEYS.gameScores, {})

  // Always holds the newest scores, so recordBest can compare against them right away.
  const scoresRef = useRef(scores)
  useEffect(() => {
    scoresRef.current = scores
  })

  const recordBest = useCallback(
    (gameId, key, value, { lowerIsBetter = false } = {}) => {
      const current = scoresRef.current[gameId]?.[key]
      const isBetter = current === undefined || (lowerIsBetter ? value < current : value > current)
      if (!isBetter) return false

      scoresRef.current = {
        ...scoresRef.current,
        [gameId]: { ...scoresRef.current[gameId], [key]: value },
      }
      setScores((previous) => ({ ...previous, [gameId]: { ...previous[gameId], [key]: value } }))
      return true
    },
    [setScores],
  )

  const increment = useCallback(
    (gameId, key) => {
      setScores((previous) => ({
        ...previous,
        [gameId]: { ...previous[gameId], [key]: (previous[gameId]?.[key] ?? 0) + 1 },
      }))
    },
    [setScores],
  )

  return { scores, recordBest, increment }
}