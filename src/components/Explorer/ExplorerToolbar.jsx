import { ArrowLeft, ArrowRight, ChevronRight, LayoutGrid, List, Search } from 'lucide-react'

function IconButton({ label, onClick, disabled, pressed, children }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      onClick={onClick}
      disabled={disabled}
      className={`grid size-8 shrink-0 place-items-center rounded-control transition-colors disabled:opacity-30 disabled:hover:bg-transparent ${
        pressed ? 'bg-ink/10' : 'hover:bg-ink/5'
      }`}
    >
      {children}
    </button>
  )
}

// The bar at the top of Files and Projects: back/forward, breadcrumbs, search, view switch.
//   breadcrumbs: [{ label, onClick }]  (onClick = null for the current location)
//   showListControls: false hides search and the grid/list switch (used on detail views)
// Needs an ancestor with the "@container" class so the search box can grow with the window.
export default function ExplorerToolbar({
  canGoBack,
  canGoForward,
  onBack,
  onForward,
  breadcrumbs,
  showListControls,
  searchValue,
  onSearchChange,
  searchLabel,
  viewMode,
  onViewModeChange,
}) {
  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 border-b border-line px-3 py-2">
      <div className="flex items-center gap-1">
        <IconButton label="Back" onClick={onBack} disabled={!canGoBack}>
          <ArrowLeft size={16} aria-hidden="true" />
        </IconButton>
        <IconButton label="Forward" onClick={onForward} disabled={!canGoForward}>
          <ArrowRight size={16} aria-hidden="true" />
        </IconButton>
      </div>

      <nav aria-label="Breadcrumb" className="min-w-0 flex-1">
        <ol className="flex list-none items-center gap-1 overflow-hidden p-0 text-sm">
          {breadcrumbs.map((crumb, index) => (
            <li key={`${crumb.label}-${index}`} className="flex min-w-0 items-center gap-1">
              {index > 0 && (
                <ChevronRight size={14} aria-hidden="true" className="shrink-0 text-ink-muted" />
              )}
              {crumb.onClick ? (
                <button
                  type="button"
                  onClick={crumb.onClick}
                  className="truncate rounded-control px-1.5 py-0.5 text-ink-muted transition-colors hover:bg-ink/5 hover:text-ink"
                >
                  {crumb.label}
                </button>
              ) : (
                <span aria-current="page" className="truncate px-1.5 py-0.5 font-medium">
                  {crumb.label}
                </span>
              )}
            </li>
          ))}
        </ol>
      </nav>

      {showListControls && (
        <div className="flex items-center gap-2">
          <label className="relative block">
            <span className="sr-only">{searchLabel}</span>
            <Search
              size={14}
              aria-hidden="true"
              className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-ink-muted"
            />
            <input
              type="search"
              value={searchValue}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Search"
              className="h-8 w-32 rounded-control border border-line bg-desktop pl-8 pr-2 text-sm @lg:w-44"
            />
          </label>
          <div role="group" aria-label="View" className="flex items-center gap-1">
            <IconButton label="Grid view" pressed={viewMode === 'grid'} onClick={() => onViewModeChange('grid')}>
              <LayoutGrid size={16} aria-hidden="true" />
            </IconButton>
            <IconButton label="List view" pressed={viewMode === 'list'} onClick={() => onViewModeChange('list')}>
              <List size={16} aria-hidden="true" />
            </IconButton>
          </div>
        </div>
      )}
    </div>
  )
}