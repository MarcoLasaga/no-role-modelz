import { PORTFOLIO } from '../../data/portfolioData'
import { getAvailability, getSelectedProjects } from '../../utils/printLayout'

// Turns your information into "blocks" of the printable document.
// A block is a piece that is never split across two pages (a project card, one job, one paragraph group).
// Everything comes from portfolioData.js and projectsData.js. Nothing is made up here.

const hasItems = (list) => Array.isArray(list) && list.length > 0

// "https://www.github.com/MarcoLasaga/" -> "github.com/MarcoLasaga"
const formatUrl = (url) => url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')

// If an image file cannot be found, hide it instead of printing a broken-image icon.
const hideBrokenImage = (event) => {
  event.currentTarget.style.display = 'none'
}

// Name, title line, tagline, contact line, and (optionally) the photo.
function HeaderBlock({ options }) {
  const { owner, contact } = PORTFOLIO
  const titleLine = [owner.role, owner.location].filter(Boolean).join(', ')

  const contactItems = options.sections.contact
    ? [
        contact.email?.address && {
          key: 'email',
          label: 'Email',
          text: contact.email.address,
          href: `mailto:${contact.email.address}`,
        },
        ...(contact.links ?? []).map((link) => ({
          key: link.id,
          label: link.label,
          text: formatUrl(link.url),
          href: link.url,
        })),
      ].filter(Boolean)
    : []

  return (
    <header className="pf-header">
      <div className="pf-header-text">
        <h1 className="pf-name">{owner.name}</h1>
        {titleLine && <p className="pf-title">{titleLine}</p>}
        {options.sections.intro && owner.tagline && <p className="pf-tagline">{owner.tagline}</p>}
        {contactItems.length > 0 && (
          <ul className="pf-contact">
            {contactItems.map((item) => (
              <li key={item.key}>
                <span className="pf-contact-label">{item.label}:</span> <a href={item.href}>{item.text}</a>
              </li>
            ))}
          </ul>
        )}
      </div>
      {options.sections.photo && owner.photo && (
        <img className="pf-photo" src={owner.photo} alt={`Photo of ${owner.name}`} onError={hideBrokenImage} />
      )}
    </header>
  )
}

// One project as a bordered card.
function ProjectCard({ project, showScreenshot }) {
  const meta = [project.status, project.role && `Role: ${project.role}`].filter(Boolean).join(' | ')

  return (
    <article className="pf-card">
      <h3 className="pf-card-title">{project.name}</h3>
      {meta && <p className="pf-meta">{meta}</p>}
      {project.description && <p className="pf-card-text">{project.description}</p>}
      {hasItems(project.technologies) && (
        <p className="pf-card-text">
          <strong>Technologies:</strong> {project.technologies.join(', ')}
        </p>
      )}
      {(project.liveUrl || project.githubUrl) && (
        <ul className="pf-links">
          {project.liveUrl && (
            <li>
              <strong>Live:</strong> <a href={project.liveUrl}>{formatUrl(project.liveUrl)}</a>
            </li>
          )}
          {project.githubUrl && (
            <li>
              <strong>Source:</strong> <a href={project.githubUrl}>{formatUrl(project.githubUrl)}</a>
            </li>
          )}
        </ul>
      )}
      {showScreenshot && project.thumbnail && (
        <div className="pf-shot">
          <img src={project.thumbnail} alt={`Screenshot of ${project.name}`} onError={hideBrokenImage} />
        </div>
      )}
    </article>
  )
}

// Makes one block per item. The heading travels with the FIRST item, so a heading is never
// left alone at the bottom of a page.
function sectionBlocks(sectionKey, title, items, renderItem) {
  return items.map((item, index) => ({
    key: `${sectionKey}-${index}`,
    node:
      index === 0 ? (
        <section>
          <h2 className="pf-heading">{title}</h2>
          {renderItem(item)}
        </section>
      ) : (
        renderItem(item)
      ),
  }))
}

// options = the choices made in the Print Portfolio app.
export default function buildPrintBlocks(options) {
  const { about } = PORTFOLIO
  const available = getAvailability()
  const isIncluded = (sectionId) => available[sectionId] && options.sections[sectionId]

  const blocks = [{ key: 'header', node: <HeaderBlock options={options} /> }]

  if (isIncluded('intro')) {
    blocks.push({
      key: 'intro',
      node: (
        <section>
          <h2 className="pf-heading">About</h2>
          {(about.intro ?? []).map((paragraph) => (
            <p key={paragraph} className="pf-text">
              {paragraph}
            </p>
          ))}
          {about.background && <p className="pf-text">{about.background}</p>}
        </section>
      ),
    })
  }

  if (isIncluded('experience')) {
    blocks.push(
      ...sectionBlocks('experience', 'Experience', about.experience, (entry) => (
        <div className="pf-entry">
          <p className="pf-entry-title">{entry.role}</p>
          <p className="pf-meta">{[entry.where, entry.dates].filter(Boolean).join(', ')}</p>
          {entry.description && <p className="pf-text">{entry.description}</p>}
        </div>
      )),
    )
  }

  if (isIncluded('education')) {
    blocks.push(
      ...sectionBlocks('education', 'Education', about.education, (entry) => (
        <div className="pf-entry">
          <p className="pf-entry-title">{entry.program}</p>
          <p className="pf-meta">{[entry.school, entry.years].filter(Boolean).join(', ')}</p>
          {entry.notes && <p className="pf-text">{entry.notes}</p>}
        </div>
      )),
    )
  }

  if (isIncluded('skills')) {
    blocks.push({
      key: 'skills',
      node: (
        <section>
          <h2 className="pf-heading">Skills</h2>
          {about.skills.map((group) => (
            <p key={group.group} className="pf-text">
              <strong>{group.group}:</strong> {group.items.join(', ')}
            </p>
          ))}
        </section>
      ),
    })
  }

  if (isIncluded('interests')) {
    blocks.push({
      key: 'interests',
      node: (
        <section>
          <h2 className="pf-heading">Interests</h2>
          <p className="pf-text">{about.interests.join(', ')}</p>
        </section>
      ),
    })
  }

  if (isIncluded('projects')) {
    const selectedProjects = getSelectedProjects(options)
    blocks.push(
      ...sectionBlocks('project', 'Projects', selectedProjects, (project) => (
        <ProjectCard project={project} showScreenshot={options.showScreenshots} />
      )),
    )
  }

  return blocks
}