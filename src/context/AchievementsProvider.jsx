import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AchievementsContext } from './AchievementsContext'
import { ACHIEVEMENTS, EXPLORER_APP_IDS } from '../data/achievementsData'
import { APPLICATIONS } from '../data/applicationsData'
import useKonamiCode from '../hooks/useKonamiCode'
import useLocalStorage from '../hooks/useLocalStorage'
import useNotifications from '../hooks/useNotifications'
import useWindowManager from '../hooks/useWindowManager'
import { STORAGE_KEYS } from '../utils/storageKeys'

// What is saved in this browser:
//   unlocked    { achievementId: 'date when it was earned' }
//   openedApps  ids of apps that have been opened at least once
//   eggs        ids of Easter eggs that have been discovered
const EMPTY_PROGRESS = { unlocked: {}, openedApps: [], eggs: [] }

export default function AchievementsProvider({ children }) {
  const [storedProgress, setStoredProgress] = useLocalStorage(STORAGE_KEYS.achievements, EMPTY_PROGRESS)
  const progress = useMemo(() => ({ ...EMPTY_PROGRESS, ...storedProgress }), [storedProgress])

  const { windows } = useWindowManager()
  const { notify } = useNotifications()
  const [celebration, setCelebration] = useState(0) // goes up by one each time we should celebrate

  // The ref is always the newest progress, even between renders.
  // That way two unlocks in the same moment cannot overwrite each other.
  const progressRef = useRef(progress)

  const commit = useCallback(
    (updater) => {
      const next = updater(progressRef.current)
      progressRef.current = next
      setStoredProgress(next)
    },
    [setStoredProgress],
  )

  // Earn an achievement (does nothing if you already have it).
  const unlock = useCallback(
    (achievementId) => {
      const achievement = ACHIEVEMENTS.find((item) => item.id === achievementId)
      if (!achievement || progressRef.current.unlocked[achievementId]) return

      commit((previous) => ({
        ...previous,
        unlocked: { ...previous.unlocked, [achievementId]: new Date().toISOString() },
      }))
      notify({
        kind: 'achievement',
        title: 'Achievement unlocked',
        message: `${achievement.name}: ${achievement.description}`,
      })
    },
    [commit, notify],
  )

  // Record a hidden discovery. celebrate = also play the falling-stars animation.
  const discoverEgg = useCallback(
    (eggId, { message = 'A hidden secret. Nice find.', celebrate = false } = {}) => {
      if (celebrate) setCelebration((count) => count + 1)
      if (progressRef.current.eggs.includes(eggId)) return false

      commit((previous) => ({ ...previous, eggs: [...previous.eggs, eggId] }))
      notify({ kind: 'discovery', title: "You've discovered something!", message })
      unlock('curious_mind')
      return true
    },
    [commit, notify, unlock],
  )

  const resetAchievements = useCallback(() => commit(() => EMPTY_PROGRESS), [commit])

  // Watch the windows: remember which apps have been opened, and check Explorer / Completionist.
  const openIds = Object.keys(windows).sort().join(',')
  useEffect(() => {
    const known = progressRef.current.openedApps
    const newIds = openIds.split(',').filter((id) => id && !known.includes(id))
    if (newIds.length === 0) return

    const openedApps = [...known, ...newIds]
    commit((previous) => ({ ...previous, openedApps }))

    if (EXPLORER_APP_IDS.every((id) => openedApps.includes(id))) unlock('explorer')
    if (APPLICATIONS.every((app) => openedApps.includes(app.id))) unlock('completionist')
  }, [openIds, commit, unlock])

  // The Konami code: up up down down left right left right B A
  useKonamiCode(() =>
    discoverEgg('konami', { message: 'An old arcade code still works here.', celebrate: true }),
  )

  const value = useMemo(
    () => ({
      unlocked: progress.unlocked,
      openedApps: progress.openedApps,
      eggCount: progress.eggs.length,
      celebration,
      unlock,
      discoverEgg,
      resetAchievements,
    }),
    [progress, celebration, unlock, discoverEgg, resetAchievements],
  )

  return <AchievementsContext.Provider value={value}>{children}</AchievementsContext.Provider>
}