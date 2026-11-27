import { useCallback, useState } from 'react'

const isSamePath = (a, b) => a.length === b.length && a.every((id, index) => id === b[index])

// Back / forward navigation for explorer-style apps (Files, Projects).
// A "path" is a list of ids, for example ['documents', 'readme'].
// Navigating somewhere new throws away the "forward" history, like a web browser.
export default function useExplorerHistory(initialPath = []) {
  const [history, setHistory] = useState({ entries: [initialPath], index: 0 })

  const navigate = useCallback((nextPath) => {
    setHistory((previous) => {
      if (isSamePath(previous.entries[previous.index], nextPath)) return previous
      return {
        entries: [...previous.entries.slice(0, previous.index + 1), nextPath],
        index: previous.index + 1,
      }
    })
  }, [])

  const goBack = useCallback(() => {
    setHistory((previous) => (previous.index > 0 ? { ...previous, index: previous.index - 1 } : previous))
  }, [])

  const goForward = useCallback(() => {
    setHistory((previous) =>
      previous.index < previous.entries.length - 1 ? { ...previous, index: previous.index + 1 } : previous,
    )
  }, [])

  return {
    path: history.entries[history.index],
    navigate,
    goBack,
    goForward,
    canGoBack: history.index > 0,
    canGoForward: history.index < history.entries.length - 1,
  }
}