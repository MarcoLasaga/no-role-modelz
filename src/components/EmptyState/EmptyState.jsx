// A quiet message for places where there is nothing to show yet.
// Usage: <EmptyState icon={Briefcase} title="No experience yet" hint="Optional second line" />
export default function EmptyState({ icon: Icon, title, hint }) {
  return (
    <div className="grid place-items-center p-8 text-center">
      <div>
        {Icon && <Icon size={32} strokeWidth={1.25} aria-hidden="true" className="mx-auto text-ink-muted" />}
        <p className="mt-3 text-sm font-medium">{title}</p>
        {hint && <p className="mt-1 text-xs text-ink-muted">{hint}</p>}
      </div>
    </div>
  )
}