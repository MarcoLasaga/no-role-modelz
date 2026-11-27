import { useState } from 'react'

// "Egov Landing Page" -> "EL"
function getInitials(name) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('')
}

// A project's screenshot. If there is no screenshot yet (or the file cannot be found),
// it shows a plain tile with the project's initials instead of anything pretending to be a screenshot.
export default function ProjectThumbnail({ project, className = '' }) {
  const [hasFailed, setHasFailed] = useState(false)

  if (project.thumbnail && !hasFailed) {
    return (
      <img
        src={project.thumbnail}
        alt={`Screenshot of ${project.name}`}
        loading="lazy"
        onError={() => setHasFailed(true)}
        className={`object-cover ${className}`}
      />
    )
  }

  return (
    <div
      role="img"
      aria-label={`No screenshot yet for ${project.name}`}
      className={`grid place-items-center bg-desktop text-ink-muted ${className}`}
    >
      <span className="font-display text-5xl italic">{getInitials(project.name)}</span>
    </div>
  )
} 