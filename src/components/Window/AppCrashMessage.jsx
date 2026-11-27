// Shown inside an app if it crashes (or its code could not be downloaded).
export default function AppCrashMessage({ appName, reset }) {
  return (
    <div role="alert" className="grid h-full place-items-center p-6 text-center">
      <div>
        <p className="text-sm font-medium">{appName} ran into a problem.</p>
        <p className="mt-1 text-xs text-ink-muted">Your saved notes, scores and settings are safe.</p>
        <div className="mt-3 flex justify-center gap-2">
          <button
            type="button"
            onClick={reset}
            className="rounded-control border border-line px-3 py-2 text-sm transition-colors hover:bg-ink/5"
          >
            Try again
          </button>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="rounded-control border border-line px-3 py-2 text-sm transition-colors hover:bg-ink/5"
          >
            Reload page
          </button>
        </div>
      </div>
    </div>
  )
}