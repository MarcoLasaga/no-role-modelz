import ProjectThumbnail from './ProjectThumbnail'

// One project as a card: screenshot area, name, status and role, and up to three technologies.
// If the project has no screenshot yet, the thumbnail is a plain initials tile.
export default function ProjectCard({ project, onOpen }) {
  const meta = [project.status, project.role].filter(Boolean).join(', ')
  const technologies = project.technologies?.slice(0, 3) ?? []

  return (
    <button
      type="button"
      onClick={() => onOpen(project.id)}
      className="flex h-full w-full flex-col overflow-hidden rounded-control border border-line bg-surface text-left transition-colors hover:bg-ink/5"
    >
      {/* key makes the thumbnail start fresh for each project */}
      <ProjectThumbnail
        key={project.id}
        project={project}
        className="aspect-video w-full border-b border-line"
      />
      <span className="flex flex-1 flex-col gap-2 p-3">
        <span className="text-sm font-medium">{project.name}</span>
        {meta && <span className="text-xs text-ink-muted">{meta}</span>}
        {technologies.length > 0 && (
          <span className="mt-auto flex flex-wrap gap-1.5">
            {technologies.map((technology) => (
              <span key={technology} className="rounded-control border border-line px-1.5 py-0.5 text-[11px]">
                {technology}
              </span>
            ))}
          </span>
        )}
      </span>
    </button>
  )
}