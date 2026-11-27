import { Briefcase } from 'lucide-react'
import { PROJECTS } from '../../data/projectsData'
import useProjectRequest from '../../hooks/useProjectRequest'

// Shows the contents of a file. Which preview appears depends on the file's fileType.
export default function FilePreview({ node }) {
  const { requestProject } = useProjectRequest()

  if (node.fileType === 'text') {
    return (
      <div className="p-5">
        <h1 className="text-sm font-medium">{node.name}</h1>
        <pre className="mt-3 whitespace-pre-wrap break-words font-mono text-[13px] leading-relaxed">
          {node.content}
        </pre>
      </div>
    )
  }

  if (node.fileType === 'image') {
    return (
      <div className="space-y-3 p-5">
        <h1 className="text-sm font-medium">{node.name}</h1>
        {node.src ? (
          <img
            src={node.src}
            alt={node.caption ?? node.name}
            loading="lazy"
            className="max-h-80 w-full max-w-lg rounded-control object-contain"
          />
        ) : (
          <div
            role="img"
            aria-label={node.caption ?? node.name}
            className="aspect-[4/3] w-full max-w-md rounded-control border border-line"
            style={node.swatch}
          />
        )}
        {node.caption && <p className="text-xs text-ink-muted">{node.caption}</p>}
      </div>
    )
  }

  if (node.fileType === 'project') {
    const project = PROJECTS.find((item) => item.id === node.projectId)
    if (!project) return <p className="p-5 text-sm text-ink-muted">This project is no longer available.</p>

    return (
      <div className="max-w-xl space-y-4 p-5">
        <h1 className="text-sm font-medium">{project.name}</h1>
        <p className="text-sm leading-relaxed">{project.description}</p>
        <p className="text-xs text-ink-muted">
          {project.status}. Built with {project.technologies.join(', ')}.
        </p>
        {/* Opens the Projects app straight on this project. */}
        <button
          type="button"
          onClick={() => requestProject(project.id)}
          className="inline-flex items-center gap-2 rounded-control border border-line px-3 py-2 text-sm transition-colors hover:bg-ink/5"
        >
          <Briefcase size={16} aria-hidden="true" />
          Open project
        </button>
      </div>
    )
  }

  return <p className="p-5 text-sm text-ink-muted">No preview available for this file.</p>
}