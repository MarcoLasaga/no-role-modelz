import { Loader2 } from 'lucide-react'

// Shown inside a window for a moment while its app's code downloads (first open only).
export default function AppLoading() {
  return (
    <div role="status" className="grid h-full place-items-center text-sm text-ink-muted">
      <span className="flex items-center gap-2">
        <Loader2 size={16} aria-hidden="true" className="animate-spin" />
        Loading…
      </span>
    </div>
  )
}