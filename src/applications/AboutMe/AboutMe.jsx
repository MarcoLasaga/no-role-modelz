import { useId, useState } from 'react'
import { ChevronRight, ExternalLink, MapPin, UserRound } from 'lucide-react'
import EmptyState from '../../components/EmptyState/EmptyState'
import ProfileAvatar from '../../components/ProfileAvatar/ProfileAvatar'
import Tabs from '../../components/Tabs/Tabs'
import { PORTFOLIO } from '../../data/portfolioData'
import { PROJECTS } from '../../data/projectsData'
import useProjectRequest from '../../hooks/useProjectRequest'
import useWindowManager from '../../hooks/useWindowManager'

const hasItems = (list) => Array.isArray(list) && list.length > 0
const PROJECTS_SHOWN = 4 // how many projects the Overview lists before "See all projects"

// Everything shown here comes from src/data/portfolioData.js and projectsData.js.
// A tab only appears if there is something to put in it.
export default function AboutMe() {
  const { owner, about, contact } = PORTFOLIO
  const baseId = useId()
  const [activeTab, setActiveTab] = useState('overview')
  const { requestProject } = useProjectRequest()
  const { openWindow } = useWindowManager()

  const links = contact.links ?? []

  const tabs = [
    { id: 'overview', label: 'Overview' },
    hasItems(about.experience) && { id: 'experience', label: 'Experience' },
    hasItems(about.education) && { id: 'education', label: 'Education' },
    hasItems(about.skills) && { id: 'skills', label: 'Skills' },
    hasItems(about.interests) && { id: 'interests', label: 'Interests' },
  ].filter(Boolean)

  const hasOverview =
    owner.tagline ||
    hasItems(about.intro) ||
    about.background ||
    hasItems(PROJECTS) ||
    hasItems(about.personalInfo)

  return (
    <div className="flex h-full flex-col">
      <header className="flex items-center gap-4 px-5 pb-3 pt-5">
        <ProfileAvatar owner={owner} className="size-16 text-2xl" />
        <div className="min-w-0">
          <h1 className="text-xl font-medium">{owner.name}</h1>
          {owner.role && <p className="text-sm text-ink-muted">{owner.role}</p>}
          {owner.location && (
            <p className="mt-1 flex items-center gap-1 text-sm text-ink-muted">
              <MapPin size={14} aria-hidden="true" />
              {owner.location}
            </p>
          )}
        </div>
      </header>

      {links.length > 0 && (
        <ul className="m-0 flex list-none flex-wrap gap-2 px-5 pb-4 pt-0">
          {links.map((link) => (
            <li key={link.id}>
              <a
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-control border border-line px-3 py-1.5 text-sm transition-colors hover:bg-ink/5"
              >
                {link.label}
                <ExternalLink size={12} aria-hidden="true" />
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </li>
          ))}
        </ul>
      )}

      <Tabs tabs={tabs} activeId={activeTab} onChange={setActiveTab} baseId={baseId} label="About sections" />

      <div
        role="tabpanel"
        id={`${baseId}-panel-${activeTab}`}
        aria-labelledby={`${baseId}-tab-${activeTab}`}
        tabIndex={0}
        className="min-h-0 flex-1 overflow-y-auto p-5"
      >
        {activeTab === 'overview' &&
          (hasOverview ? (
            <div className="max-w-prose space-y-6">
              {owner.tagline && <p className="text-base">{owner.tagline}</p>}

              {hasItems(about.intro) && (
                <div className="space-y-3 text-sm leading-relaxed">
                  {about.intro.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
              )}

              {about.background && (
                <section>
                  <h2 className="text-sm font-medium">Background</h2>
                  <p className="mt-2 text-sm leading-relaxed">{about.background}</p>
                </section>
              )}

              {hasItems(PROJECTS) && (
                <section>
                  <h2 className="text-sm font-medium">Projects</h2>
                  <ul className="mt-2 list-none divide-y divide-line overflow-hidden rounded-control border border-line p-0">
                    {PROJECTS.slice(0, PROJECTS_SHOWN).map((project) => (
                      <li key={project.id}>
                        <button
                          type="button"
                          onClick={() => requestProject(project.id)}
                          className="flex w-full items-center justify-between gap-3 px-3 py-2.5 text-left transition-colors hover:bg-ink/5"
                        >
                          <span className="min-w-0">
                            <span className="block truncate text-sm font-medium">{project.name}</span>
                            <span className="block truncate text-xs text-ink-muted">
                              {[project.status, project.role].filter(Boolean).join(', ')}
                            </span>
                          </span>
                          <ChevronRight size={16} aria-hidden="true" className="shrink-0 text-ink-muted" />
                        </button>
                      </li>
                    ))}
                  </ul>
                  {PROJECTS.length > PROJECTS_SHOWN && (
                    <button
                      type="button"
                      onClick={() => openWindow('projects')}
                      className="mt-2 rounded-control px-2 py-1 text-sm text-ink-muted transition-colors hover:bg-ink/5 hover:text-ink"
                    >
                      See all projects
                    </button>
                  )}
                </section>
              )}

              {hasItems(about.personalInfo) && (
                <section>
                  <h2 className="text-sm font-medium">Personal info</h2>
                  <dl className="mt-2 divide-y divide-line text-sm">
                    {about.personalInfo.map((item) => (
                      <div key={item.label} className="flex justify-between gap-4 py-2">
                        <dt className="text-ink-muted">{item.label}</dt>
                        <dd className="text-right">{item.value}</dd>
                      </div>
                    ))}
                  </dl>
                </section>
              )}
            </div>
          ) : (
            <EmptyState icon={UserRound} title="Nothing here yet" hint="This section will fill in once the information is added." />
          ))}

        {activeTab === 'experience' && (
          <ul className="max-w-prose list-none space-y-5 p-0">
            {about.experience.map((entry) => (
              <li key={`${entry.role}-${entry.dates}`}>
                <h2 className="text-sm font-medium">{entry.role}</h2>
                <p className="text-sm">{[entry.where, entry.dates].filter(Boolean).join(', ')}</p>
                {entry.description && (
                  <p className="mt-1 text-sm leading-relaxed text-ink-muted">{entry.description}</p>
                )}
              </li>
            ))}
          </ul>
        )}

        {activeTab === 'education' && (
          <ul className="max-w-prose list-none space-y-5 p-0">
            {about.education.map((entry) => (
              <li key={`${entry.school}-${entry.program}`}>
                <h2 className="text-sm font-medium">{entry.program}</h2>
                <p className="text-sm">{entry.school}</p>
                {entry.years && <p className="text-sm text-ink-muted">{entry.years}</p>}
                {entry.notes && <p className="mt-1 text-sm leading-relaxed">{entry.notes}</p>}
              </li>
            ))}
          </ul>
        )}

        {activeTab === 'skills' && (
          <div className="max-w-prose space-y-5">
            {about.skills.map((group) => (
              <section key={group.group}>
                <h2 className="text-sm font-medium">{group.group}</h2>
                <ul className="mt-2 flex list-none flex-wrap gap-2 p-0">
                  {group.items.map((skill) => (
                    <li key={skill} className="rounded-control border border-line px-2 py-1 text-xs">
                      {skill}
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}

        {activeTab === 'interests' && (
          <ul className="max-w-prose list-disc space-y-1 pl-5 text-sm">
            {about.interests.map((interest) => (
              <li key={interest}>{interest}</li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}