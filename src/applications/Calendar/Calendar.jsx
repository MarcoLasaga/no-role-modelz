import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { Check, ChevronLeft, ChevronRight, Pencil, Plus, Trash2, X } from 'lucide-react'
import useLocalStorage from '../../hooks/useLocalStorage'
import createId from '../../utils/createId'
import { STORAGE_KEYS } from '../../utils/storageKeys'

// ----- Date helpers. Everything uses the visitor's local date and time zone. -----
const pad = (number) => String(number).padStart(2, '0')
const toKey = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
const fromKey = (key) => {
  const [year, month, day] = key.split('-').map(Number)
  return new Date(year, month - 1, day)
}

// "14:30" -> "2:30 PM" (in the visitor's own format)
function formatTime(time) {
  return new Date(`2000-01-01T${time}`).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
}

// Sunday-first weekday names in the visitor's language. (2023-01-01 was a Sunday.)
const WEEKDAYS = Array.from({ length: 7 }, (_, index) =>
  new Date(2023, 0, 1 + index).toLocaleDateString([], { weekday: 'short' }),
)

// 42 days (6 weeks) covering the month, including a few days from the months around it.
function buildMonthGrid(year, month) {
  const firstWeekday = new Date(year, month, 1).getDay()
  return Array.from({ length: 42 }, (_, index) => {
    const date = new Date(year, month, 1 - firstWeekday + index)
    return { date, key: toKey(date), inMonth: date.getMonth() === month }
  })
}

const KEY_STEPS = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }

const inputClass = 'h-8 rounded-control border border-line bg-surface px-2 text-sm'
const smallButtonClass =
  'grid size-8 shrink-0 place-items-center rounded-control transition-colors hover:bg-ink/5'

export default function Calendar() {
  const baseId = useId()
  const [events, setEvents] = useLocalStorage(STORAGE_KEYS.calendarEvents, [])

  const todayKey = toKey(new Date())
  const [view, setView] = useState(() => {
    const now = new Date()
    return { year: now.getFullYear(), month: now.getMonth() }
  })
  const [selectedKey, setSelectedKey] = useState(todayKey)

  const [draftTitle, setDraftTitle] = useState('')
  const [draftTime, setDraftTime] = useState('')
  const [editing, setEditing] = useState(null) // { id, title, time } while an event is being edited
  const pendingFocusRef = useRef(false)

  const grid = useMemo(() => buildMonthGrid(view.year, view.month), [view])

  // date -> list of events on that date
  const eventsByDate = useMemo(() => {
    const map = new Map()
    for (const event of events) {
      const list = map.get(event.date) ?? []
      list.push(event)
      map.set(event.date, list)
    }
    return map
  }, [events])

  // Only one day in the grid is a Tab stop; arrow keys move between days.
  const firstOfMonthKey = toKey(new Date(view.year, view.month, 1))
  const tabStopKey = grid.some((cell) => cell.key === selectedKey) ? selectedKey : firstOfMonthKey

  // After an arrow-key move, put keyboard focus on the newly selected day.
  useEffect(() => {
    if (!pendingFocusRef.current) return
    pendingFocusRef.current = false
    document.getElementById(`${baseId}-day-${selectedKey}`)?.focus()
  }, [selectedKey, view, baseId])

  const monthTitle = new Date(view.year, view.month, 1).toLocaleDateString([], {
    month: 'long',
    year: 'numeric',
  })
  const selectedTitle = fromKey(selectedKey).toLocaleDateString([], {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })

  // Events on the selected day: all-day first, then by time.
  const dayEvents = [...(eventsByDate.get(selectedKey) ?? [])].sort((a, b) =>
    (a.time || '').localeCompare(b.time || ''),
  )

  // ----- Navigation -----
  function moveMonth(step) {
    setView((previous) => {
      const next = new Date(previous.year, previous.month + step, 1)
      return { year: next.getFullYear(), month: next.getMonth() }
    })
  }

  function goToToday() {
    const now = new Date()
    setView({ year: now.getFullYear(), month: now.getMonth() })
    setSelectedKey(toKey(now))
  }

  function selectDay(cell) {
    setSelectedKey(cell.key)
    setEditing(null)
    // Clicking a grey day from the next or previous month switches to that month.
    if (!cell.inMonth) setView({ year: cell.date.getFullYear(), month: cell.date.getMonth() })
  }

  function handleGridKeyDown(event) {
    const step = KEY_STEPS[event.key]
    if (!step) return
    event.preventDefault()
    const fromDate = fromKey(event.target.dataset.key ?? selectedKey)
    const next = new Date(fromDate.getFullYear(), fromDate.getMonth(), fromDate.getDate() + step)
    pendingFocusRef.current = true
    setSelectedKey(toKey(next))
    setView({ year: next.getFullYear(), month: next.getMonth() })
    setEditing(null)
  }

  // ----- Events -----
  function handleAdd(event) {
    event.preventDefault()
    const title = draftTitle.trim()
    if (!title) return
    setEvents((previous) => [...previous, { id: createId(), date: selectedKey, title, time: draftTime }])
    setDraftTitle('')
    setDraftTime('')
  }

  function handleSaveEdit(event) {
    event.preventDefault()
    const title = editing.title.trim()
    if (!title) return
    setEvents((previous) =>
      previous.map((item) => (item.id === editing.id ? { ...item, title, time: editing.time } : item)),
    )
    setEditing(null)
  }

  function handleDelete(id) {
    setEvents((previous) => previous.filter((item) => item.id !== id))
    if (editing?.id === id) setEditing(null)
  }

  return (
    <div className="@container min-h-full">
      <div className="flex min-h-full flex-col @2xl:flex-row">
        {/* Month view */}
        <section aria-label="Month" className="min-w-0 flex-1 p-4">
          <div className="mb-3 flex items-center gap-2">
            <h1 aria-live="polite" className="flex-1 text-base font-medium">
              {monthTitle}
            </h1>
            <button
              type="button"
              onClick={goToToday}
              className="rounded-control border border-line px-3 py-1.5 text-sm transition-colors hover:bg-ink/5"
            >
              Today
            </button>
            <button type="button" onClick={() => moveMonth(-1)} aria-label="Previous month" className={smallButtonClass}>
              <ChevronLeft size={18} aria-hidden="true" />
            </button>
            <button type="button" onClick={() => moveMonth(1)} aria-label="Next month" className={smallButtonClass}>
              <ChevronRight size={18} aria-hidden="true" />
            </button>
          </div>

          <div aria-hidden="true" className="mb-1 grid grid-cols-7 text-center text-xs text-ink-muted">
            {WEEKDAYS.map((weekday) => (
              <span key={weekday}>{weekday}</span>
            ))}
          </div>

          <div onKeyDown={handleGridKeyDown} className="grid grid-cols-7 gap-1">
            {grid.map((cell) => {
              const dayCount = eventsByDate.get(cell.key)?.length ?? 0
              const isSelected = cell.key === selectedKey
              const isToday = cell.key === todayKey
              const label = `${cell.date.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}${
                dayCount ? `, ${dayCount} ${dayCount === 1 ? 'event' : 'events'}` : ''
              }`

              let tone = cell.inMonth ? 'hover:bg-ink/5' : 'text-ink-muted/60 hover:bg-ink/5'
              if (isSelected) tone = 'bg-ink text-desktop'
              else if (isToday) tone = 'border border-ink font-semibold hover:bg-ink/5'

              return (
                <button
                  key={cell.key}
                  id={`${baseId}-day-${cell.key}`}
                  data-key={cell.key}
                  type="button"
                  aria-label={label}
                  aria-pressed={isSelected}
                  aria-current={isToday ? 'date' : undefined}
                  tabIndex={cell.key === tabStopKey ? 0 : -1}
                  onClick={() => selectDay(cell)}
                  className={`flex h-11 flex-col items-center justify-center gap-0.5 rounded-control text-sm transition-colors ${tone}`}
                >
                  {cell.date.getDate()}
                  <span aria-hidden="true" className="flex h-1 gap-0.5">
                    {Array.from({ length: Math.min(dayCount, 3) }, (_, index) => (
                      <span key={index} className="size-1 rounded-full bg-current" />
                    ))}
                  </span>
                </button>
              )
            })}
          </div>
        </section>

        {/* Selected day and its events */}
        <section
          aria-labelledby={`${baseId}-selected`}
          className="border-t border-line p-4 @2xl:w-72 @2xl:shrink-0 @2xl:border-l @2xl:border-t-0"
        >
          <h2 id={`${baseId}-selected`} className="text-sm font-medium">
            {selectedTitle}
          </h2>

          {dayEvents.length === 0 ? (
            <p className="mt-3 text-sm text-ink-muted">No events on this day.</p>
          ) : (
            <ul className="mt-3 list-none space-y-2 p-0">
              {dayEvents.map((item) =>
                editing?.id === item.id ? (
                  <li key={item.id}>
                    <form onSubmit={handleSaveEdit} className="flex flex-wrap items-center gap-2">
                      <input
                        aria-label="Event title"
                        value={editing.title}
                        onChange={(event) => setEditing({ ...editing, title: event.target.value })}
                        className={`${inputClass} min-w-0 flex-1`}
                        autoFocus
                      />
                      <input
                        type="time"
                        aria-label="Event time"
                        value={editing.time}
                        onChange={(event) => setEditing({ ...editing, time: event.target.value })}
                        className={inputClass}
                      />
                      <button type="submit" aria-label="Save changes" title="Save changes" className={smallButtonClass}>
                        <Check size={16} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        aria-label="Cancel editing"
                        title="Cancel editing"
                        onClick={() => setEditing(null)}
                        className={smallButtonClass}
                      >
                        <X size={16} aria-hidden="true" />
                      </button>
                    </form>
                  </li>
                ) : (
                  <li key={item.id} className="flex items-center gap-2 rounded-control border border-line px-3 py-2">
                    <div className="min-w-0 flex-1">
                      <p className="break-words text-sm">{item.title}</p>
                      <p className="text-xs text-ink-muted">{item.time ? formatTime(item.time) : 'All day'}</p>
                    </div>
                    <button
                      type="button"
                      aria-label={`Edit ${item.title}`}
                      title="Edit"
                      onClick={() => setEditing({ id: item.id, title: item.title, time: item.time })}
                      className={smallButtonClass}
                    >
                      <Pencil size={14} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete ${item.title}`}
                      title="Delete"
                      onClick={() => handleDelete(item.id)}
                      className={smallButtonClass}
                    >
                      <Trash2 size={14} aria-hidden="true" />
                    </button>
                  </li>
                ),
              )}
            </ul>
          )}

          <form onSubmit={handleAdd} className="mt-4 flex flex-wrap items-center gap-2">
            <input
              aria-label="New event title"
              placeholder="Add an event"
              value={draftTitle}
              onChange={(event) => setDraftTitle(event.target.value)}
              className={`${inputClass} min-w-0 flex-1`}
            />
            <input
              type="time"
              aria-label="New event time (optional)"
              value={draftTime}
              onChange={(event) => setDraftTime(event.target.value)}
              className={inputClass}
            />
            <button
              type="submit"
              disabled={!draftTitle.trim()}
              className="inline-flex h-8 items-center gap-1 rounded-control bg-ink px-3 text-sm text-desktop transition-opacity disabled:opacity-40"
            >
              <Plus size={14} aria-hidden="true" />
              Add
            </button>
          </form>
          <p className="mt-2 text-xs text-ink-muted">Leave the time empty for an all-day event.</p>
        </section>
      </div>
    </div>
  )
}