import { useId, useState } from 'react'
import { Bell, Lock, Sparkles, Trophy, X } from 'lucide-react'
import Tabs from '../Tabs/Tabs'
import { ACHIEVEMENTS, EXPLORER_APP_IDS } from '../../data/achievementsData'
import { APPLICATIONS } from '../../data/applicationsData'
import useAchievements from '../../hooks/useAchievements'
import useNotifications from '../../hooks/useNotifications'
import { formatDateTime, formatShortDate } from '../../utils/formatDate'

const KIND_ICONS = { info: Bell, achievement: Trophy, discovery: Sparkles }
const TABS = [
  { id: 'notifications', label: 'Notifications' },
  { id: 'achievements', label: 'Achievements' },
]

// The inside of the Notification Center: the notification list and the achievements.
// The desktop shows it in a popover under the bell; phones and tablets show it in a sheet.
export default function NotificationPanelContent() {
  const baseId = useId()
  const { notifications, removeNotification, clearNotifications } = useNotifications()
  const { unlocked, openedApps, eggCount, resetAchievements } = useAchievements()

  const [activeTab, setActiveTab] = useState('notifications')
  const [confirmReset, setConfirmReset] = useState(false)

  const unlockedCount = ACHIEVEMENTS.filter((achievement) => unlocked[achievement.id]).length

  // Extra progress text for the two "open apps" achievements.
  function getProgressText(achievementId) {
    if (achievementId === 'explorer') {
      const done = EXPLORER_APP_IDS.filter((id) => openedApps.includes(id)).length
      return `${done} of ${EXPLORER_APP_IDS.length} apps opened`
    }
    if (achievementId === 'completionist') {
      const done = APPLICATIONS.filter((app) => openedApps.includes(app.id)).length
      return `${done} of ${APPLICATIONS.length} apps opened`
    }
    return null
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <Tabs tabs={TABS} activeId={activeTab} onChange={setActiveTab} baseId={baseId} label="Notification center sections" />

      <div
        role="tabpanel"
        id={`${baseId}-panel-${activeTab}`}
        aria-labelledby={`${baseId}-tab-${activeTab}`}
        className="min-h-0 flex-1 overflow-y-auto p-3"
      >
        {activeTab === 'notifications' && (
          <>
            {notifications.length === 0 ? (
              <p className="p-4 text-center text-sm text-ink-muted">No notifications.</p>
            ) : (
              <>
                <ul className="list-none space-y-2 p-0">
                  {notifications.map((item) => {
                    const Icon = KIND_ICONS[item.kind] ?? Bell
                    return (
                      <li key={item.id} className="flex items-start gap-3 rounded-control border border-line p-3">
                        <Icon size={16} strokeWidth={1.5} aria-hidden="true" className="mt-0.5 shrink-0" />
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium">{item.title}</p>
                          <p className="mt-0.5 break-words text-xs text-ink-muted">{item.message}</p>
                          <p className="mt-1 text-[11px] text-ink-muted">{formatShortDate(item.createdAt)}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeNotification(item.id)}
                          aria-label={`Remove notification: ${item.title}`}
                          className="grid size-7 shrink-0 place-items-center text-ink-muted transition-colors hover:text-ink"
                        >
                          <X size={14} aria-hidden="true" />
                        </button>
                      </li>
                    )
                  })}
                </ul>
                <button
                  type="button"
                  onClick={clearNotifications}
                  className="mt-3 w-full rounded-control border border-line px-3 py-1.5 text-sm transition-colors hover:bg-ink/5"
                >
                  Clear all
                </button>
              </>
            )}
          </>
        )}

        {activeTab === 'achievements' && (
          <>
            <p className="mb-3 text-sm">
              {unlockedCount} of {ACHIEVEMENTS.length} unlocked
              <span className="text-ink-muted">. Hidden things found: {eggCount}</span>
            </p>
            <ul className="list-none space-y-2 p-0">
              {ACHIEVEMENTS.map((achievement) => {
                const earnedAt = unlocked[achievement.id]
                const Icon = earnedAt ? achievement.icon : Lock
                const progressText = earnedAt ? null : getProgressText(achievement.id)
                return (
                  <li
                    key={achievement.id}
                    className={`flex items-start gap-3 rounded-control border border-line p-3 ${
                      earnedAt ? '' : 'opacity-60'
                    }`}
                  >
                    <Icon size={18} strokeWidth={1.5} aria-hidden="true" className="mt-0.5 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-sm font-medium">
                        {achievement.name}
                        <span className="sr-only">{earnedAt ? ' (unlocked)' : ' (locked)'}</span>
                      </p>
                      <p className="text-xs text-ink-muted">{achievement.description}</p>
                      <p className="mt-1 text-[11px] text-ink-muted">
                        {earnedAt ? `Unlocked ${formatDateTime(earnedAt)}` : (progressText ?? 'Locked')}
                      </p>
                    </div>
                  </li>
                )
              })}
            </ul>
            <button
              type="button"
              onClick={() => {
                if (!confirmReset) {
                  setConfirmReset(true)
                  return
                }
                resetAchievements()
                setConfirmReset(false)
              }}
              onBlur={() => setConfirmReset(false)}
              className="mt-3 w-full rounded-control border border-line px-3 py-1.5 text-sm transition-colors hover:bg-ink/5"
            >
              {confirmReset ? 'Click again to reset achievements' : 'Reset achievements'}
            </button>
          </>
        )}
      </div>
    </div>
  )
}