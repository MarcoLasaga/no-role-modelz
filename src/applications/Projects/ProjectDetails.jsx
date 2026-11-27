import { useState } from 'react'
import { ArrowLeft, Code, ExternalLink } from 'lucide-react'
import ProjectThumbnail from './ProjectThumbnail'

const linkClass =
  'inline-flex items-center gap-2 rounded-control border border-line px-3 py-2 text-sm transition-colors hover:bg-ink/5'

// One extra screenshot. If the file cannot be found, it simply does not appear.
function GalleryImage({ src, alt }) {
  const [hasFailed, setHasFailed] = useState(false)
  if (hasFailed) return null
  return (
    <li>
      <img
        src={src}
        alt={alt}
        loading="lazy"
        onError={() => setHasFailed(true)}
        className="w-full rounded-control border border-line object-cover"
      />
    </li>
  )
}

// The full page for one project. A link button only appears if that URL exists in projectsData.js.
// Optional: add  gallery: ['images/projects/stylesense-2.png', ...]  to a project for more screenshots.
export default function ProjectDetails({ project, onBack }) {
  return (
    <article className="max-w-2xl space-y-5 p-5">
      {/* key makes the thumbnail start fresh when you switch projects */}
      <ProjectThumbnail
        key={project.id}
        project={project}
        className="aspect-video w-full rounded-control border border-line"
      />

      <header>
        <h1 className="text-xl font-medium">{project.name}</h1>
        <p className="mt-2 text-xs">
          <span className="rounded-control border border-line px-2 py-0.5">{project.status}</span>
        </p>
        {project.role && (
          <p className="mt-3 text-sm text-ink-muted">
            My role: <span className="text-ink">{project.role}</span>
          </p>
        )}
      </header>

      {project.description && <p className="text-sm leading-relaxed">{project.description}</p>}

      {project.technologies?.length > 0 && (
        <section>
          <h2 className="text-sm font-medium">Technologies</h2>
          <ul className="mt-2 flex list-none flex-wrap gap-2 p-0">
            {project.technologies.map((technology) => (
              <li key={technology} className="rounded-control border border-line px-2 py-1 text-xs">
                {technology}
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={onBack} className={linkClass}>
          <ArrowLeft size={16} aria-hidden="true" />
          Back to Projects
        </button>
        {project.liveUrl && (
          <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className={linkClass}>
            <ExternalLink size={16} aria-hidden="true" />
            View live project
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        )}
        {project.githubUrl && (
          <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className={linkClass}>
            <Code size={16} aria-hidden="true" />
            View source code
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        )}
      </div>

      {project.gallery?.length > 0 && (
        <section>
          <h2 className="text-sm font-medium">Screenshots</h2>
          <ul className="mt-2 grid list-none grid-cols-1 gap-3 p-0 @md:grid-cols-2">
            {project.gallery.map((src, index) => (
              <GalleryImage
                key={src}
                src={src}
                alt={`${project.name} screenshot ${index + 1}`}
              />
            ))}
          </ul>
        </section>
      )}
    </article>
  )
}