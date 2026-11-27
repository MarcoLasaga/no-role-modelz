// The left column of Files and Projects. Shows icons + labels in wide windows
// and shrinks to icons only in narrow ones (needs an ancestor with "@container").
//   sections: [{ title, items: [{ id, label, icon }] }]
export default function ExplorerSidebar({ label, sections, activeId, onSelect }) {
  return (
    <nav
      aria-label={label}
      className="w-14 shrink-0 overflow-y-auto border-r border-line bg-desktop/60 p-2 @xl:w-48"
    >
      {sections.map((section) => (
        <div key={section.title} className="mb-3">
          <p className="mb-1 hidden px-2 text-xs text-ink-muted @xl:block">{section.title}</p>
          <ul className="list-none space-y-0.5 p-0">
            {section.items.map((item) => {
              const Icon = item.icon
              const isActive = item.id === activeId
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    aria-label={item.label}
                    aria-current={isActive ? 'page' : undefined}
                    title={item.label}
                    onClick={() => onSelect(item.id)}
                    className={`flex w-full items-center justify-center gap-2 rounded-control px-2 py-1.5 text-left text-sm transition-colors @xl:justify-start ${
                      isActive ? 'bg-ink/10' : 'hover:bg-ink/5'
                    }`}
                  >
                    <Icon size={16} strokeWidth={1.5} aria-hidden="true" className="shrink-0" />
                    <span className="hidden truncate @xl:inline">{item.label}</span>
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      ))}
    </nav>
  )
}