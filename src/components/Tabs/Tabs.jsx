// Accessible tab buttons. Left/Right arrows (and Home/End) move between tabs.
// The row scrolls sideways if there are more tabs than fit.
//   tabs:     [{ id, label }]
//   baseId:   a unique string from React's useId(); the parent uses the same value
//             to give each panel id={`${baseId}-panel-${tabId}`}
export default function Tabs({ tabs, activeId, onChange, baseId, label }) {
  function handleKeyDown(event) {
    const currentIndex = tabs.findIndex((tab) => tab.id === activeId)
    let nextIndex = null

    if (event.key === 'ArrowRight') nextIndex = (currentIndex + 1) % tabs.length
    else if (event.key === 'ArrowLeft') nextIndex = (currentIndex - 1 + tabs.length) % tabs.length
    else if (event.key === 'Home') nextIndex = 0
    else if (event.key === 'End') nextIndex = tabs.length - 1

    if (nextIndex === null) return
    event.preventDefault()
    const nextTab = tabs[nextIndex]
    onChange(nextTab.id)
    document.getElementById(`${baseId}-tab-${nextTab.id}`)?.focus()
  }

  return (
    <div
      role="tablist"
      aria-label={label}
      onKeyDown={handleKeyDown}
      className="flex shrink-0 gap-1 overflow-x-auto border-b border-line px-4"
    >
      {tabs.map((tab) => {
        const isActive = tab.id === activeId
        return (
          <button
            key={tab.id}
            id={`${baseId}-tab-${tab.id}`}
            type="button"
            role="tab"
            aria-selected={isActive}
            aria-controls={`${baseId}-panel-${tab.id}`}
            tabIndex={isActive ? 0 : -1}
            onClick={() => onChange(tab.id)}
            className={`-mb-px shrink-0 whitespace-nowrap border-b-2 px-3 py-2 text-sm transition-colors ${
              isActive
                ? 'border-ink text-ink'
                : 'border-transparent text-ink-muted hover:text-ink'
            }`}
          >
            {tab.label}
          </button>
        )
      })}
    </div>
  )
}