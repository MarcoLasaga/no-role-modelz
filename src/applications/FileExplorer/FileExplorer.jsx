import { useMemo, useState } from 'react'
import { Briefcase, Download, FileText, Folder, Home, Image as ImageIcon } from 'lucide-react'
import ExplorerItems from '../../components/Explorer/ExplorerItems'
import ExplorerSidebar from '../../components/Explorer/ExplorerSidebar'
import ExplorerToolbar from '../../components/Explorer/ExplorerToolbar'
import { FILE_SYSTEM } from '../../data/fileSystemData'
import useExplorerHistory from '../../hooks/useExplorerHistory'
import { resolvePath } from '../../utils/fileSystem'
import FilePreview from './FilePreview'

const FILE_TYPE_ICONS = { text: FileText, image: ImageIcon, project: Briefcase }
const FILE_TYPE_LABELS = { text: 'Text file', image: 'Image', project: 'Project' }
const SIDEBAR_ICONS = {
  home: Home,
  documents: FileText,
  projects: Briefcase,
  pictures: ImageIcon,
  downloads: Download,
}

const pluralize = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`

// The Files app. Its "path" is a list of folder ids, optionally ending in a file id (which opens the preview).
export default function FileExplorer() {
  const { path, navigate, goBack, goForward, canGoBack, canGoForward } = useExplorerHistory([])
  const [query, setQuery] = useState('')
  const [viewMode, setViewMode] = useState('grid')
  const [selectedId, setSelectedId] = useState(null)

  // trail = every node from Home down to where we are now.
  const trail = resolvePath(FILE_SYSTEM, path)
  const current = trail[trail.length - 1]
  const isPreview = current.kind === 'file'
  const folder = isPreview ? trail[trail.length - 2] : current

  function go(nextPath) {
    setQuery('')
    setSelectedId(null)
    navigate(nextPath)
  }
  function handleBack() {
    setQuery('')
    setSelectedId(null)
    goBack()
  }
  function handleForward() {
    setQuery('')
    setSelectedId(null)
    goForward()
  }

  // The items in the current folder: filtered by search, folders first, then A to Z.
  const items = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return folder.children
      .filter((node) => node.name.toLowerCase().includes(needle))
      .sort((a, b) => {
        if (a.kind === b.kind) return a.name.localeCompare(b.name)
        return a.kind === 'folder' ? -1 : 1
      })
      .map((node) => ({
        id: node.id,
        name: node.name,
        icon: node.kind === 'folder' ? Folder : FILE_TYPE_ICONS[node.fileType],
        subtitle:
          node.kind === 'folder' ? pluralize(node.children.length, 'item') : FILE_TYPE_LABELS[node.fileType],
      }))
  }, [folder, query])

  const breadcrumbs = trail.map((node, index) => ({
    label: node.name,
    onClick: index === trail.length - 1 ? null : () => go(path.slice(0, index)),
  }))

  const sidebarSections = [
    {
      title: 'Places',
      items: [
        { id: 'home', label: 'Home', icon: SIDEBAR_ICONS.home },
        ...FILE_SYSTEM.children.map((node) => ({ id: node.id, label: node.name, icon: SIDEBAR_ICONS[node.id] })),
      ],
    },
  ]

  const selectedItem = items.find((item) => item.id === selectedId)
  const statusText = isPreview
    ? current.name
    : selectedItem
      ? `${selectedItem.name} selected`
      : pluralize(items.length, 'item')

  return (
    <div className="@container flex h-full flex-col">
      <ExplorerToolbar
        canGoBack={canGoBack}
        canGoForward={canGoForward}
        onBack={handleBack}
        onForward={handleForward}
        breadcrumbs={breadcrumbs}
        showListControls={!isPreview}
        searchValue={query}
        onSearchChange={setQuery}
        searchLabel={`Search in ${folder.name}`}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
      />

      <div className="flex min-h-0 flex-1">
        <ExplorerSidebar
          label="Places"
          sections={sidebarSections}
          activeId={path[0] ?? 'home'}
          onSelect={(id) => go(id === 'home' ? [] : [id])}
        />

        <div className="flex min-w-0 flex-1 flex-col">
          <div className="min-h-0 flex-1 overflow-y-auto">
            {isPreview ? (
              <FilePreview node={current} />
            ) : (
              <ExplorerItems
                items={items}
                viewMode={viewMode}
                selectedId={selectedId}
                onSelect={setSelectedId}
                onOpen={(item) => go([...path, item.id])}
                emptyMessage={query ? `Nothing in ${folder.name} matches "${query}".` : 'This folder is empty.'}
              />
            )}
          </div>
          <footer className="border-t border-line px-3 py-1.5 text-xs text-ink-muted">{statusText}</footer>
        </div>
      </div>
    </div>
  )
}