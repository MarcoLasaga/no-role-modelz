import useClock from '../../hooks/useClock'

// Shows time, weekday and date on one line, using the visitor's own language and time zone.
// On very narrow phones the date is hidden so the top-right controls always fit.
export default function DesktopClock() {
  const now = useClock()
  const time = now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
  const date = now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })

  return (
    <div className="flex items-baseline gap-3">
      <time dateTime={now.toISOString()} className="text-xl font-light leading-none tabular-nums sm:text-2xl">
        {time}
      </time>
      <span className="hidden text-sm text-ink-muted min-[480px]:inline">{date}</span>
    </div>
  )
}