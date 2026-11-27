import { useCallback } from 'react'
import { SAMPLE_TRASH } from '../data/sampleTrash'
import createId from '../utils/createId'
import { STORAGE_KEYS } from '../utils/storageKeys'
import useLocalStorage from './useLocalStorage'

// The simulated Trash. Any app can send things here:
//   addItem({ type: 'note', name: 'My note', payload: theNote })
// Because useLocalStorage keeps instances in sync, the Trash window updates instantly.
export default function useTrash() {
  const [items, setItems] = useLocalStorage(STORAGE_KEYS.trash, SAMPLE_TRASH)

  const addItem = useCallback(
    (item) => {
      const trashed = { ...item, id: createId(), deletedAt: new Date().toISOString() }
      setItems((previous) => [trashed, ...previous])
    },
    [setItems],
  )

  const removeItem = useCallback(
    (id) => setItems((previous) => previous.filter((item) => item.id !== id)),
    [setItems],
  )

  const emptyTrash = useCallback(() => setItems([]), [setItems])

  return { items, addItem, removeItem, emptyTrash }
}