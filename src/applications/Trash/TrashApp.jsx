import { useState } from 'react'
import { FileText, RotateCcw, Trash2 } from 'lucide-react'
import { SAMPLE_NOTES } from '../../data/sampleNotes'
import useLocalStorage from '../../hooks/useLocalStorage'
import useTrash from '../../hooks/useTrash'
import createId from '../../utils/createId'
import { formatDateTime } from '../../utils/formatDate'
import { STORAGE_KEYS } from '../../utils/storageKeys'

// A simulated Trash. It only holds things deleted inside this desktop (notes, for now).
// Restoring a note puts it back in the Notes app. Nothing here touches the visitor's real files.
export default function TrashApp() {
  const { items, removeItem, emptyTrash } = useTrash()
  const [, setNotes] = useLocalStorage(STORAGE_KEYS.notes, SAMPLE_NOTES)

  // Which button is waiting for a second click: an item id, or 'all' for Empty Trash.
  const [confirmingId, setConfirmingId] = useState(null)
  const [message, setMessage] = useState('')

  function handleRestore(item) {
    setNotes((previous) => {
      // Give the note a fresh id in the unlikely case one with the same id already exists.
      const note = previous.some((existing) => existing.id === item.payload.id)
        ? { ...item.payload, id: createId() }
        : item.payload
      return [note, ...previous]
    })
    removeItem(item.id)
    setMessage(`Restored "${item.name}" to Notes.`)
  }

  function handleDeleteForever(item) {
    if (confirmingId !== item.id) {
      setConfirmingId(item.id)
      return
    }
    removeItem(item.id)
    setConfirmingId(null)
    setMessage(`"${item.name}" was deleted permanently.`)
  }

  function handleEmpty() {
    if (confirmingId !== 'all') {
      setConfirmingId('all')
      return
    }
    emptyTrash()
    setConfirmingId(null)
    setMessage('Trash emptied.')
  }

  const buttonClass =
    'rounded-control border border-line px-3 py-1.5 text-sm transition-colors hover:bg-ink/5 disabled:opacity-40 disabled:hover:bg-transparent'

  return (
    <div className="flex h-full flex-col">
      <header className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
        <h1 className="text-sm font-medium">
          Trash <span className="font-normal text-ink-muted">({items.length})</span>
        </h1>
        <button
          type="button"
          disabled={items.length === 0}
          onClick={handleEmpty}
          onBlur={() => setConfirmingId(null)}
          className={buttonClass}
        >
          {confirmingId === 'all' ? 'Click again to empty' : 'Empty Trash'}
        </button>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto">
        {items.length === 0 ? (
          <div className="grid h-full place-items-center p-8 text-center">
            <div>
              <Trash2 size={40} strokeWidth={1.25} className="mx-auto text-ink-muted" aria-hidden="true" />
              <h2 className="mt-3 text-sm font-medium">Trash is empty</h2>
              <p className="mt-1 text-sm text-ink-muted">Notes you delete will show up here.</p>
            </div>
          </div>
        ) : (
          <ul className="list-none p-2">
            {items.map((item) => (
              <li key={item.id} className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-control px-3 py-2">
                <FileText size={20} strokeWidth={1.25} aria-hidden="true" className="shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm">{item.name}</p>
                  <p className="text-xs text-ink-muted">Note, deleted {formatDateTime(item.deletedAt)}</p>
                </div>
                <div className="flex gap-2">
                  <button type="button" onClick={() => handleRestore(item)} className={`${buttonClass} flex items-center gap-2`}>
                    <RotateCcw size={14} aria-hidden="true" />
                    Restore
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteForever(item)}
                    onBlur={() => setConfirmingId(null)}
                    className={buttonClass}
                  >
                    {confirmingId === item.id ? 'Click again to delete' : 'Delete permanently'}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <p role="status" className="min-h-8 border-t border-line px-4 py-2 text-xs text-ink-muted">
        {message}
      </p>
    </div>
  )
}