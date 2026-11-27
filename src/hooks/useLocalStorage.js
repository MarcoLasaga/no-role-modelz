import { useEffect, useRef, useState } from 'react'

// Custom event used to keep several hook instances in sync on the same page.
const SYNC_EVENT = 'portfolio-os:storage-sync'

// Works like useState, but the value is also saved in LocalStorage and restored on the next visit.
// NEW: if two components use the same key (say Notes and Trash), a change in one
// shows up in the other right away. Other browser tabs stay in sync too.
export default function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const stored = window.localStorage.getItem(key)
      return stored !== null ? JSON.parse(stored) : initialValue
    } catch {
      // Storage blocked or the saved data is corrupted: use the default.
      return initialValue
    }
  })

  const instanceId = useRef(Symbol('useLocalStorage'))
  const valueRef = useRef(value) // always holds the latest value
  const receivedRef = useRef(null) // the last value that arrived from somewhere else

  // Save on change and tell the other instances.
  useEffect(() => {
    valueRef.current = value
    const raw = JSON.stringify(value)

    // This value just came from another instance, so it is already saved. Do not echo it back.
    if (receivedRef.current === raw) {
      receivedRef.current = null
      return
    }
    receivedRef.current = null

    try {
      window.localStorage.setItem(key, raw)
    } catch {
      // Storage full or blocked (e.g. private mode). The app still works, it just won't remember.
    }
    window.dispatchEvent(new CustomEvent(SYNC_EVENT, { detail: { key, raw, source: instanceId.current } }))
  }, [key, value])

  // Listen for changes made elsewhere.
  useEffect(() => {
    function applyIncoming(raw) {
      if (raw === null || raw === JSON.stringify(valueRef.current)) return
      try {
        const next = JSON.parse(raw)
        receivedRef.current = raw
        setValue(next)
      } catch {
        // Ignore data we cannot read.
      }
    }
    function handleSync(event) {
      if (event.detail.key === key && event.detail.source !== instanceId.current) {
        applyIncoming(event.detail.raw)
      }
    }
    function handleStorage(event) {
      if (event.key === key) applyIncoming(event.newValue)
    }

    window.addEventListener(SYNC_EVENT, handleSync)
    window.addEventListener('storage', handleStorage)
    return () => {
      window.removeEventListener(SYNC_EVENT, handleSync)
      window.removeEventListener('storage', handleStorage)
    }
  }, [key])

  return [value, setValue]
}