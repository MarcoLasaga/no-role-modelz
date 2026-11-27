import { useEffect, useRef } from 'react'

// Listens for key presses anywhere inside the app's window (not just one focused element).
// It ignores keys pressed in the title bar (where arrows move the window) and in text fields.
// Usage: useWindowKeyDown(rootRef, (event) => { ... })
// Note: game screens should not use a <header> element, because those keys are ignored.
export default function useWindowKeyDown(ref, handler) {
  const handlerRef = useRef(handler)
  useEffect(() => {
    handlerRef.current = handler
  })

  useEffect(() => {
    const target = ref.current?.closest('[role="dialog"]') ?? ref.current
    if (!target) return

    function handleKeyDown(event) {
      if (event.ctrlKey || event.metaKey || event.altKey) return
      if (event.target.closest('header, input, textarea, select')) return
      handlerRef.current(event)
    }

    target.addEventListener('keydown', handleKeyDown)
    return () => target.removeEventListener('keydown', handleKeyDown)
  }, [ref])
}