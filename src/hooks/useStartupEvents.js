import { useEffect, useRef } from 'react'
import { PROJECTS } from '../data/projectsData'
import { STORAGE_KEYS } from '../utils/storageKeys'
import useAchievements from './useAchievements'
import useLocalStorage from './useLocalStorage'
import useNotifications from './useNotifications'

const HINT_DELAY_MS = 150000 // 2.5 minutes

// Things that happen once the desktop is ready (after the startup intro):
// the welcome notification, the First Boot achievement, "new project" announcements,
// and (on desktop only) a cryptic hint a little later.
export default function useStartupEvents(isBooting, deviceMode) {
  const { notify } = useNotifications()
  const { unlock } = useAchievements()
  const [announcedProjects, setAnnouncedProjects] = useLocalStorage(STORAGE_KEYS.announcedProjects, [])
  const hasRunRef = useRef(false)

  useEffect(() => {
    if (isBooting || hasRunRef.current) return
    hasRunRef.current = true

    unlock('first_boot')
    notify(
      deviceMode === 'desktop'
        ? {
            title: 'Welcome to my desktop!',
            message: 'Double-click an icon, use the dock, or ask the assistant to get started.',
          }
        : {
            title: 'Welcome!',
            message: 'Tap an app to explore, or ask the assistant for help.',
          },
    )

    // Announce projects marked isNew: true in projectsData.js (once each).
    const freshProjects = PROJECTS.filter((project) => project.isNew && !announcedProjects.includes(project.id))
    freshProjects.forEach((project) => notify({ title: 'New project available', message: project.name }))
    if (freshProjects.length > 0) {
      setAnnouncedProjects([...announcedProjects, ...freshProjects.map((project) => project.id)])
    }
  }, [isBooting, deviceMode, notify, unlock, announcedProjects, setAnnouncedProjects])

  // A hint for the curious (the Konami code needs a keyboard, so desktop only).
  useEffect(() => {
    if (deviceMode !== 'desktop') return
    const timeoutId = setTimeout(() => {
      notify({ kind: 'discovery', title: 'Psst…', message: 'Old arcade habits might still work here.' })
    }, HINT_DELAY_MS)
    return () => clearTimeout(timeoutId)
  }, [notify, deviceMode])
}