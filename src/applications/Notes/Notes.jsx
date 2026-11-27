import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, Plus, Search, Trash2 } from 'lucide-react'
import { SAMPLE_NOTES } from '../../data/sampleNotes'
import useLocalStorage from '../../hooks/useLocalStorage'
import useTrash from '../../hooks/useTrash'
import createId from '../../utils/createId'
import { formatDateTime, formatShortDate } from '../../utils/formatDate'
import { STORAGE_KEYS } from '../../utils/storageKeys'

const displayTitle = (note) => note.title.trim() || 'Untitled note'
const snippet = (note) => note.content.replace(/\s+/g, ' ').trim().slice(0, 70)

// Notes: create, edit, delete and search. Every keystroke is saved to LocalStorage.
// Deleted notes go to the Trash app, where they can be restored.
// In narrow windows it shows the list OR the editor (with a back button), not both.
export default function Notes() {
  const [notes, setNotes] = useLocalStorage(STORAGE_KEYS.notes, SAMPLE_NOTES)
  const { addItem: moveToTrash } = useTrash()
  const [query, setQuery] = useState('')
  const [selectedId, setSelectedId] = useState(null)
  const [showList, setShowList] = useState(true) // only matters in narrow windows
  const [confirmDeleteId, setConfirmDeleteId] = useState(null)

  const titleInputRef = useRef(null)
  const focusTitleNext = useRef(false)

  // Most recently edited first.
  const sortedNotes = useMemo(
    () => [...notes].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
    [notes],
  )

  const visibleNotes = useMemo(() => {
    const needle = query.trim().toLowerCase()
    if (!needle) return sortedNotes
    return sortedNotes.filter(
      (note) => note.title.toLowerCase().includes(needle) || note.content.toLowerCase().includes(needle),
    )
  }, [sortedNotes, query])

  // If nothing is selected (or the selected note was deleted), fall back to the newest note.
  const selectedNote = notes.find((note) => note.id === selectedId) ?? sortedNotes[0] ?? null

  // After creating a note, put the cursor in its title.
  useEffect(() => {
    if (focusTitleNext.current && titleInputRef.current) {
      titleInputRef.current.focus()
      focusTitleNext.current = false
    }
  }, [selectedId, showList])

  function updateNote(id, changes) {
    setNotes((previous) =>
      previous.map((note) =>
        note.id === id ? { ...note, ...changes, updatedAt: new Date().toISOString() } : note,
      ),
    )
  }

  function handleCreate() {
    const now = new Date().toISOString()
    const note = { id: createId(), title: '', content: '', createdAt: now, updatedAt: now }
    setNotes((previous) => [note, ...previous])
    setQuery('')
    setSelectedId(note.id)
    setShowList(false)
    focusTitleNext.current = true
  }

  function handleDelete() {
    if (!selectedNote) return
    // First click asks for confirmation, second click moves the note to the Trash.
    if (confirmDeleteId !== selectedNote.id) {
      setConfirmDeleteId(selectedNote.id)
      return
    }
    moveToTrash({ type: 'note', name: displayTitle(selectedNote), payload: selectedNote })
    setNotes((previous) => previous.filter((note) => note.id !== selectedNote.id))
    setConfirmDeleteId(null)
    setSelectedId(null)
    setShowList(true)
  }

  return (
    <div className="@container h-full">
      <div className="flex h-full">
        {/* Left: list of notes */}
        <aside
          className={`${showList ? 'flex' : 'hidden'} w-full shrink-0 flex-col border-r border-line bg-desktop/60 @xl:flex @xl:w-60`}
        >
          <div className="flex items-center justify-between gap-2 px-3 pt-3">
            <h1 className="text-sm font-medium">Notes</h1>
            <button
              type="button"
              onClick={handleCreate}
              aria-label="New note"
              title="New note"
              className="grid size-8 place-items-center rounded-control transition-colors hover:bg-ink/5"
            >
              <Plus size={16} aria-hidden="true" />
            </button>
          </div>

          <label className="relative mx-3 my-2 block">
            <span className="sr-only">Search notes</span>
            <Search
              size={14}
              aria-hidden="true"
              className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-ink-muted"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search"
              className="h-8 w-full rounded-control border border-line bg-surface pl-8 pr-2 text-sm"
            />
          </label>

          <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-2">
            {visibleNotes.length === 0 ? (
              <p className="p-4 text-center text-sm text-ink-muted">
                {query ? `No notes match "${query}".` : 'No notes yet.'}
              </p>
            ) : (
              <ul className="list-none space-y-0.5 p-0">
                {visibleNotes.map((note) => {
                  const isSelected = selectedNote?.id === note.id
                  return (
                    <li key={note.id}>
                      <button
                        type="button"
                        aria-current={isSelected ? 'true' : undefined}
                        onClick={() => {
                          setSelectedId(note.id)
                          setShowList(false)
                        }}
                        className={`w-full rounded-control px-3 py-2 text-left transition-colors ${
                          isSelected ? 'bg-ink/10' : 'hover:bg-ink/5'
                        }`}
                      >
                        <span className="block truncate text-sm font-medium">{displayTitle(note)}</span>
                        <span className="mt-0.5 flex gap-2 text-xs text-ink-muted">
                          <span className="shrink-0">{formatShortDate(note.updatedAt)}</span>
                          <span className="truncate">{snippet(note) || 'No additional text'}</span>
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        </aside>

        {/* Right: the editor */}
        <section className={`${showList ? 'hidden' : 'flex'} min-w-0 flex-1 flex-col @xl:flex`}>
          {selectedNote ? (
            <>
              <div className="flex items-center justify-between gap-2 border-b border-line px-3 py-2">
                <button
                  type="button"
                  onClick={() => setShowList(true)}
                  className="flex items-center gap-2 rounded-control px-2 py-1 text-sm transition-colors hover:bg-ink/5 @xl:hidden"
                >
                  <ArrowLeft size={16} aria-hidden="true" />
                  All notes
                </button>
                <button
                  type="button"
                  onClick={handleDelete}
                  onBlur={() => setConfirmDeleteId(null)}
                  className="ml-auto flex items-center gap-2 rounded-control px-2 py-1 text-sm transition-colors hover:bg-ink/5"
                >
                  <Trash2 size={16} aria-hidden="true" />
                  {confirmDeleteId === selectedNote.id ? 'Click again to move to Trash' : 'Move to Trash'}
                </button>
              </div>

              <input
                ref={titleInputRef}
                type="text"
                aria-label="Note title"
                value={selectedNote.title}
                onChange={(event) => updateNote(selectedNote.id, { title: event.target.value })}
                placeholder="Title"
                className="w-full bg-transparent px-5 pt-4 text-xl font-medium focus-visible:-outline-offset-2"
              />
              <textarea
                aria-label="Note content"
                value={selectedNote.content}
                onChange={(event) => updateNote(selectedNote.id, { content: event.target.value })}
                placeholder="Start writing…"
                className="min-h-0 w-full flex-1 resize-none bg-transparent px-5 py-3 text-sm leading-relaxed focus-visible:-outline-offset-2"
              />

              <footer className="flex flex-wrap justify-between gap-x-4 gap-y-1 border-t border-line px-5 py-2 text-xs text-ink-muted">
                <span>Created {formatDateTime(selectedNote.createdAt)}</span>
                <span>Edited {formatDateTime(selectedNote.updatedAt)}. Saved automatically.</span>
              </footer>
            </>
          ) : (
            <div className="grid flex-1 place-items-center p-8 text-center">
              <div>
                <p className="text-sm text-ink-muted">You have no notes yet.</p>
                <button
                  type="button"
                  onClick={handleCreate}
                  className="mt-3 inline-flex items-center gap-2 rounded-control border border-line px-3 py-2 text-sm transition-colors hover:bg-ink/5"
                >
                  <Plus size={16} aria-hidden="true" />
                  Create a note
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}