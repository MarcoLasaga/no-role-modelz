// Full date and time, in the visitor's own language and time zone.
export function formatDateTime(isoString) {
  return new Date(isoString).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })
}

// Short form for lists: just the time for today, otherwise just the date.
export function formatShortDate(isoString) {
  const date = new Date(isoString)
  const isToday = date.toDateString() === new Date().toDateString()
  return isToday
    ? date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
    : date.toLocaleDateString([], { dateStyle: 'medium' })
}