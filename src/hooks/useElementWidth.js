import { useEffect, useState } from 'react'

// Returns the current width of an element, and updates when it is resized.
// Usage: const width = useElementWidth(ref)
export default function useElementWidth(ref) {
  const [width, setWidth] = useState(0)

  useEffect(() => {
    const element = ref.current
    if (!element) return
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width))
    observer.observe(element)
    return () => observer.disconnect()
  }, [ref])

  return width
}