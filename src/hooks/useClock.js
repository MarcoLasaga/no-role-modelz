import { useEffect, useState } from 'react'

// Returns the current Date and refreshes it once per minute,
// right when the minute changes (so the clock is never late).
export default function useClock() {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    let timeoutId

    function scheduleNextTick() {
      const msUntilNextMinute = 60000 - (Date.now() % 60000) + 50
      timeoutId = setTimeout(() => {
        setNow(new Date())
        scheduleNextTick()
      }, msUntilNextMinute)
    }

    scheduleNextTick()
    return () => clearTimeout(timeoutId)
  }, [])

  return now
}