import useMediaQuery from '../../hooks/useMediaQuery'

function ItemVisual({ item, iconSize, thumbnailClass }) {
  const Icon = item.icon
  if (item.thumbnail) {
    return <img src={item.thumbnail} alt="" loading="lazy" className={`rounded-control object-cover ${thumbnailClass}`} />
  }
  return <Icon size={iconSize} strokeWidth={1.25} aria-hidden="true" className="shrink-0" />
}

// Shows folders/files/projects as a grid of tiles or as a list.
//   items: [{ id, name, icon, subtitle, thumbnail? }]
//   Click selects. Double-click or Enter opens. On touch screens a tap opens.
export default function ExplorerItems({ items, viewMode, selectedId, onSelect, onOpen, emptyMessage }) {
  const isTouch = useMediaQuery('(pointer: coarse)')

  if (items.length === 0) {
    return <p className="p-8 text-center text-sm text-ink-muted">{emptyMessage}</p>
  }

  // Props shared by every item button.
  function getItemProps(item) {
    return {
      type: 'button',
      'aria-pressed': selectedId === item.id,
      onClick: () => (isTouch ? onOpen(item) : onSelect(item.id)),
      onDoubleClick: () => onOpen(item),
      onKeyDown: (event) => {
        if (event.key === 'Enter') {
          event.preventDefault()
          onOpen(item)
        }
      },
    }
  }

  if (viewMode === 'list') {
    return (
      <ul className="list-none p-2">
        {items.map((item) => (
          <li key={item.id}>
            <button
              {...getItemProps(item)}
              className={`flex w-full items-center gap-3 rounded-control px-3 py-2 text-left text-sm transition-colors ${
                selectedId === item.id ? 'bg-ink/10' : 'hover:bg-ink/5'
              }`}
            >
              <ItemVisual item={item} iconSize={18} thumbnailClass="size-8" />
              <span className="min-w-0 flex-1 truncate">{item.name}</span>
              <span className="shrink-0 text-xs text-ink-muted">{item.subtitle}</span>
            </button>
          </li>
        ))}
      </ul>
    )
  }

  return (
    <ul className="grid list-none grid-cols-[repeat(auto-fill,minmax(7rem,1fr))] gap-2 p-4">
      {items.map((item) => (
        <li key={item.id}>
          <button
            {...getItemProps(item)}
            className={`flex h-full w-full flex-col items-center gap-2 rounded-control p-3 text-center transition-colors ${
              selectedId === item.id ? 'bg-ink/10' : 'hover:bg-ink/5'
            }`}
          >
            <ItemVisual item={item} iconSize={36} thumbnailClass="size-14" />
            <span className="line-clamp-2 break-words text-xs leading-tight">{item.name}</span>
            <span className="truncate text-[11px] text-ink-muted">{item.subtitle}</span>
          </button>
        </li>
      ))}
    </ul>
  )
}