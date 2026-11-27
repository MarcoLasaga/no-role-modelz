import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Search } from 'lucide-react'
import { APPLICATIONS } from '../../data/applicationsData'
import { Z_LAYERS } from '../../utils/zLayers'

// The Search pill opens this: type to find an app, tap it (or press Enter) to open it.
export default function MobileSearch({ onClose, onOpenApp }) {
  const [query, setQuery] = useState('')

  const needle = query.trim().toLowerCase()
  const results = APPLICATIONS.filter((app) => app.name.toLowerCase().includes(needle))

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  function handleSubmit(event) {
    event.preventDefault()
    if (results[0]) onOpenApp(results[0].id)
  }

  return (
    <motion.div
      role="dialog"
      aria-label="Search"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 flex flex-col bg-surface/85 pt-12 backdrop-blur-2xl"
      style={{ zIndex: Z_LAYERS.dialog }}
    >
      <form onSubmit={handleSubmit} className="mx-auto flex w-full max-w-xl items-center gap-3 px-4">
        <label className="relative block flex-1">
          <span className="sr-only">Search apps</span>
          <Search
            size={16}
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted"
          />
          <input
            type="search"
            autoFocus
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search"
            autoComplete="off"
            className="h-11 w-full rounded-[0.8rem] border border-line bg-desktop pl-10 pr-3 text-sm"
          />
        </label>
        <button type="button" onClick={onClose} className="min-h-11 px-1 text-sm font-medium">
          Cancel
        </button>
      </form>

      <ul className="mx-auto mt-4 min-h-0 w-full max-w-xl flex-1 list-none overflow-y-auto px-2 pb-8">
        {results.length === 0 ? (
          <li className="p-6 text-center text-sm text-ink-muted">No apps match "{query}".</li>
        ) : (
          results.map((app) => {
            const Icon = app.icon
            return (
              <li key={app.id}>
                <button
                  type="button"
                  onClick={() => onOpenApp(app.id)}
                  className="flex min-h-14 w-full items-center gap-3 rounded-control px-3 text-left transition-colors hover:bg-ink/5"
                >
                  <span className="grid size-10 place-items-center rounded-[0.7rem] border border-line bg-surface">
                    <Icon size={20} strokeWidth={1.5} aria-hidden="true" />
                  </span>
                  <span className="text-sm">{app.name}</span>
                </button>
              </li>
            )
          })
        )}
      </ul>
    </motion.div>
  )
}