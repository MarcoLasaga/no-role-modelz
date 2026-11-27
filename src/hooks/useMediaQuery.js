import { useEffect, useState } from 'react'

// Usage: const isSmall = useMediaQuery('(max-width: 639px)')
// Returns true while the screen matches the query, and updates live.
export default function useMediaQuery(query) {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches)

  useEffect(() => {
    const media = window.matchMedia(query)
    const handleChange = (event) => setMatches(event.matches)
    media.addEventListener('change', handleChange)
    return () => media.removeEventListener('change', handleChange)
  }, [query])

  return matches
}