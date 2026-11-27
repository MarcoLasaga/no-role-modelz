import { useEffect, useState } from 'react'
import { getWorkspace } from '../utils/workspace'

function isSameWorkspace(a, b) {
  return a.left === b.left && a.top === b.top && a.right === b.right && a.bottom === b.bottom
}

// Returns the current workspace edges and updates when the browser window is resized.
export default function useWorkspace() {
  const [workspace, setWorkspace] = useState(getWorkspace)

  useEffect(() => {
    function handleResize() {
      setWorkspace((previous) => {
        const next = getWorkspace()
        return isSameWorkspace(previous, next) ? previous : next
      })
    }
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  return workspace
}