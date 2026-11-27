import { useEffect, useState } from 'react'

// Tells a game whether its window is the one the visitor is using right now.
// It turns false when another window is clicked, the window is minimized,
// or the browser tab loses focus, so games can pause themselves.
// Usage: const hasFocus = useWindowFocus(rootRef)   (rootRef points at the game's top element)
export default function useWindowFocus(ref) {
  const [hasFocus, setHasFocus] = useState(true)

  useEffect(() => {
    const frame = ref.current?.closest('[role="dialog"]')
    if (!frame) return

    let isTabFocused = true
    let timeoutId

    function update() {
      setHasFocus(isTabFocused && frame.contains(document.activeElement))
    }
    // While focus is moving, the new element is only known a moment later.
    function updateSoon() {
      clearTimeout(timeoutId)
      timeoutId = setTimeout(update, 0)
    }
    function handleTabFocus() {
      isTabFocused = true
      update()
    }
    function handleTabBlur() {
      isTabFocused = false
      update()
    }

    document.addEventListener('focusin', update)
    document.addEventListener('focusout', updateSoon)
    window.addEventListener('focus', handleTabFocus)
    window.addEventListener('blur', handleTabBlur)
    return () => {
      clearTimeout(timeoutId)
      document.removeEventListener('focusin', update)
      document.removeEventListener('focusout', updateSoon)
      window.removeEventListener('focus', handleTabFocus)
      window.removeEventListener('blur', handleTabBlur)
    }
  }, [ref])

  return hasFocus
}