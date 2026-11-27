// Shown inside a window until the real application exists.
export default function PlaceholderApp({ app }) {
  const Icon = app.icon

  return (
    <div className="grid h-full place-items-center p-8 text-center">
      <div className="max-w-xs">
        <Icon size={40} strokeWidth={1.25} className="mx-auto text-ink-muted" aria-hidden="true" />
        <h2 className="mt-4 text-base font-medium">{app.name}</h2>
        <p className="mt-2 text-sm text-ink-muted">
          The real {app.name} app is built in Stage {app.arrivesInStage}. Until then, use this window
          to try dragging, resizing, minimizing and maximizing.
        </p>
      </div>
    </div>
  )
}