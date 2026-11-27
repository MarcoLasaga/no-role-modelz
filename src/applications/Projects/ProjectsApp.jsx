import { useEffect, useMemo, useState } from 'react'
import ExplorerItems from '../../components/Explorer/ExplorerItems'
import ExplorerSidebar from '../../components/Explorer/ExplorerSidebar'
import ExplorerToolbar from '../../components/Explorer/ExplorerToolbar'
import { PROJECT_CATEGORIES, PROJECTS } from '../../data/projectsData'
import useExplorerHistory from '../../hooks/useExplorerHistory'
import useProjectRequest from '../../hooks/useProjectRequest'
import ProjectCard from './ProjectCard'
import ProjectDetails from './ProjectDetails'

// The Projects app. Its "path" is [categoryId] for a list, or [categoryId, projectId] for a project page.
//   Grid view = project cards.   List view = the compact explorer list.
export default function ProjectsApp() {
  const { path, navigate, goBack, goForward, canGoBack, canGoForward } = useExplorerHistory(['all'])
  const { requestedProjectId, clearRequest } = useProjectRequest()
  const [query, setQuery] = useState('')
  const [viewMode, setViewMode] = useState('grid')
  const [selectedId, setSelectedId] = useState(null)

  const categoryId = path[0] ?? 'all'
  const category = PROJECT_CATEGORIES.find((item) => item.id === categoryId) ?? PROJECT_CATEGORIES[0]
  const project = path[1] ? PROJECTS.find((item) => item.id === path[1]) : null

  // Someone asked to see a specific project (About Me, the Files app, later the assistant):
  // jump straight to its page. The request is kept until this app is ready to read it.
  useEffect(() => {
    if (!requestedProjectId) return
    const requested = PROJECTS.find((item) => item.id === requestedProjectId)
    if (requested) {
      setQuery('')
      setSelectedId(null)
      navigate([requested.category, requested.id])
    }
    clearRequest()
  }, [requestedProjectId, navigate, clearRequest])

  // Go somewhere new and reset the search and selection.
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

  const visibleProjects = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return PROJECTS.filter(
      (item) =>
        (categoryId === 'all' || item.category === categoryId) &&
        (item.name.toLowerCase().includes(needle) || item.description.toLowerCase().includes(needle)),
    )
  }, [categoryId, query])

  // The same projects, shaped for the list view.
  const listItems = useMemo(
    () =>
      visibleProjects.map((item) => ({
        id: item.id,
        name: item.name,
        icon: item.icon,
        thumbnail: item.thumbnail,
        subtitle: item.status,
      })),
    [visibleProjects],
  )

  const breadcrumbs = [
    { label: 'Projects', onClick: () => go(['all']) },
    { label: category.name, onClick: project ? () => go([categoryId]) : null },
    ...(project ? [{ label: project.name, onClick: null }] : []),
  ]

  const sidebarSections = [
    {
      title: 'Projects',
      items: PROJECT_CATEGORIES.map((item) => ({ id: item.id, label: item.name, icon: item.icon })),
    },
  ]

  const selectedItem = listItems.find((item) => item.id === selectedId)
  const countText = `${visibleProjects.length} ${visibleProjects.length === 1 ? 'project' : 'projects'}`
  const statusText = selectedItem ? `${selectedItem.name} selected` : countText
  const emptyMessage = query ? `No projects match "${query}".` : 'No projects in this category yet.'

  let content
  if (project) {
    content = <ProjectDetails project={project} onBack={() => go([categoryId])} />
  } else if (viewMode === 'grid') {
    content =
      visibleProjects.length === 0 ? (
        <p className="p-8 text-center text-sm text-ink-muted">{emptyMessage}</p>
      ) : (
        <ul className="grid list-none grid-cols-[repeat(auto-fill,minmax(13rem,1fr))] gap-3 p-4">
          {visibleProjects.map((item) => (
            <li key={item.id}>
              <ProjectCard project={item} onOpen={(id) => go([categoryId, id])} />
            </li>
          ))}
        </ul>
      )
  } else {
    content = (
      <ExplorerItems
        items={listItems}
        viewMode="list"
        selectedId={selectedId}
        onSelect={setSelectedId}
        onOpen={(item) => go([categoryId, item.id])}
        emptyMessage={emptyMessage}
      />
    )
  }

  return (
    <div className="@container flex h-full flex-col">
      <ExplorerToolbar
        canGoBack={canGoBack}
        canGoForward={canGoForward}
        onBack={handleBack}
        onForward={handleForward}
        breadcrumbs={breadcrumbs}
        showListControls={!project}
        searchValue={query}
        onSearchChange={setQuery}
        searchLabel="Search projects"
        viewMode={viewMode}
        onViewModeChange={setViewMode}
      />

      <div className="flex min-h-0 flex-1">
        <ExplorerSidebar
          label="Project categories"
          sections={sidebarSections}
          activeId={categoryId}
          onSelect={(id) => go([id])}
        />

        <div className="flex min-w-0 flex-1 flex-col">
          <div className="min-h-0 flex-1 overflow-y-auto">{content}</div>
          {!project && (
            <footer className="border-t border-line px-3 py-1.5 text-xs text-ink-muted">{statusText}</footer>
          )}
        </div>
      </div>
    </div>
  )
}