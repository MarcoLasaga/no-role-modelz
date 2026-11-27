import { useEffect, useRef } from 'react'

const SEQUENCE = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a']

// Calls onSuccess when the Konami code is typed anywhere (but not while typing in a text field).
export default function useKonamiCode(onSuccess) {
  const callbackRef = useRef(onSuccess)
  useEffect(() => {
    callbackRef.current = onSuccess
  })

  useEffect(() => {
    let position = 0 // how many keys of the sequence have been typed correctly

    function handleKeyDown(event) {
      if (event.target.closest?.('input, textarea, select, [contenteditable="true"]')) return

      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key
      if (key === SEQUENCE[position]) {
        position += 1
        if (position === SEQUENCE.length) {
          position = 0
          callbackRef.current()
        }
      } else {
        position = key === SEQUENCE[0] ? 1 : 0
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])
}