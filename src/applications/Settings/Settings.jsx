import { useId, useState } from 'react'
import { Monitor, Moon, Sun } from 'lucide-react'
import Switch from '../../components/Switch/Switch'
import Tabs from '../../components/Tabs/Tabs'
import useLocalStorage from '../../hooks/useLocalStorage'
import usePreferences from '../../hooks/usePreferences'
import useScreensaver from '../../hooks/useScreensaver'
import useTheme from '../../hooks/useTheme'
import { STORAGE_KEYS } from '../../utils/storageKeys'
import { OS_NAME, OS_VERSION } from '../../utils/systemInfo'
import { playUiSound } from '../../utils/uiSound'
import WallpaperPanel from './WallpaperPanel'

const TABS = [
  { id: 'appearance', label: 'Appearance' },
  { id: 'wallpaper', label: 'Wallpaper' },
  { id: 'desktop', label: 'Desktop' },
  { id: 'sound', label: 'Sound' },
  { id: 'system', label: 'System' },
]

const THEME_OPTIONS = [
  { id: 'light', label: 'Light', icon: Sun },
  { id: 'dark', label: 'Dark', icon: Moon },
  { id: 'system', label: 'System', icon: Monitor },
]

// 0 means "never".
const SCREENSAVER_OPTIONS = [
  { minutes: 0, label: 'Never' },
  { minutes: 1, label: '1 minute' },
  { minutes: 2, label: '2 minutes' },
  { minutes: 5, label: '5 minutes' },
  { minutes: 10, label: '10 minutes' },
  { minutes: 15, label: '15 minutes' },
]

// Every control here changes something real and is saved in this browser.
// (The startup intro is not a setting: it always plays.)
export default function Settings() {
  const baseId = useId()
  const { theme, resolvedTheme, setTheme } = useTheme()
  const { preferences, setPreference, resetPreferences } = usePreferences()
  const { start: startScreensaver } = useScreensaver()
  // Same key the Desktop uses, so clearing it here moves the icons back instantly.
  const [, setIconPositions] = useLocalStorage(STORAGE_KEYS.iconPositions, {})

  const [activeTab, setActiveTab] = useState('appearance')
  const [confirmReset, setConfirmReset] = useState(false)
  const [resetMessage, setResetMessage] = useState('')

  function handleReset() {
    // First click asks for confirmation, second click resets.
    if (!confirmReset) {
      setConfirmReset(true)
      return
    }
    resetPreferences()
    setTheme('system')
    setIconPositions({})
    setConfirmReset(false)
    setResetMessage('Desktop preferences were reset. Your notes, events, trash and achievements were not touched.')
  }

  const systemDetails = [
    ['System', `${OS_NAME} ${OS_VERSION}`],
    ['Display', `${window.innerWidth} × ${window.innerHeight}`],
    ['Appearance', resolvedTheme === 'dark' ? 'Dark' : 'Light'],
    ['Time zone', Intl.DateTimeFormat().resolvedOptions().timeZone],
    ['Language', navigator.language],
  ]

  return (
    <div className="@container flex h-full flex-col">
      <Tabs tabs={TABS} activeId={activeTab} onChange={setActiveTab} baseId={baseId} label="Settings sections" />

      <div
        role="tabpanel"
        id={`${baseId}-panel-${activeTab}`}
        aria-labelledby={`${baseId}-tab-${activeTab}`}
        tabIndex={0}
        className="min-h-0 flex-1 overflow-y-auto p-5"
      >
        {activeTab === 'appearance' && (
          <section className="max-w-xl">
            <h1 className="text-sm font-medium">Appearance</h1>
            <div role="radiogroup" aria-label="Appearance" className="mt-3 grid grid-cols-3 gap-2">
              {THEME_OPTIONS.map((option) => {
                const Icon = option.icon
                const isSelected = theme === option.id
                return (
                  <button
                    key={option.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => setTheme(option.id)}
                    className={`flex flex-col items-center gap-2 rounded-control border px-3 py-4 text-sm transition-colors ${
                      isSelected ? 'border-ink bg-ink/5' : 'border-line hover:bg-ink/5'
                    }`}
                  >
                    <Icon size={20} strokeWidth={1.5} aria-hidden="true" />
                    {option.label}
                  </button>
                )
              })}
            </div>
            <p className="mt-3 text-xs text-ink-muted">
              System follows your device and switches automatically.
            </p>
          </section>
        )}

        {activeTab === 'wallpaper' && <WallpaperPanel />}

        {activeTab === 'desktop' && (
          <section className="max-w-xl divide-y divide-line">
            <Switch
              label="Show desktop icons"
              description="Hide them for a clean desktop. Apps are still in the dock. Desktop only."
              checked={preferences.showDesktopIcons}
              onChange={(value) => setPreference('showDesktopIcons', value)}
            />
            <Switch
              label="Desktop animations"
              description="Turn off movement and transitions."
              checked={preferences.animationsEnabled}
              onChange={(value) => setPreference('animationsEnabled', value)}
            />
            <Switch
              label="Desktop pet"
              description="A small companion in the bottom-left corner. Desktop only."
              checked={preferences.showPet}
              onChange={(value) => setPreference('showPet', value)}
            />
            <div className="py-3">
              <div className="flex items-center justify-between gap-4">
                <label htmlFor={`${baseId}-screensaver`} className="text-sm">
                  Screensaver
                  <span className="mt-0.5 block text-xs text-ink-muted">
                    Starts after you have been idle for a while. It waits while you are in a game.
                  </span>
                </label>
                <select
                  id={`${baseId}-screensaver`}
                  value={preferences.screensaverMinutes}
                  onChange={(event) => setPreference('screensaverMinutes', Number(event.target.value))}
                  className="h-9 shrink-0 rounded-control border border-line bg-surface px-2 text-sm"
                >
                  {SCREENSAVER_OPTIONS.map((option) => (
                    <option key={option.minutes} value={option.minutes}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="button"
                onClick={startScreensaver}
                className="mt-3 rounded-control border border-line px-3 py-2 text-sm transition-colors hover:bg-ink/5"
              >
                Start screensaver now
              </button>
            </div>
          </section>
        )}

        {activeTab === 'sound' && (
          <section className="max-w-xl">
            <Switch
              label="Interface sounds"
              description="Soft sounds when windows open, close, or minimize."
              checked={preferences.soundEnabled}
              onChange={(value) => setPreference('soundEnabled', value)}
            />
            <div className="mt-2 flex items-center gap-3">
              <label htmlFor={`${baseId}-volume`} className="shrink-0 text-sm">
                Volume
              </label>
              <input
                id={`${baseId}-volume`}
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={preferences.soundVolume}
                disabled={!preferences.soundEnabled}
                onChange={(event) => setPreference('soundVolume', Number(event.target.value))}
                className="min-w-0 flex-1 accent-ink disabled:opacity-40"
              />
              <span className="w-10 shrink-0 text-right text-sm tabular-nums text-ink-muted">
                {Math.round(preferences.soundVolume * 100)}%
              </span>
            </div>
            <button
              type="button"
              disabled={!preferences.soundEnabled}
              onClick={() => playUiSound('open', preferences.soundVolume)}
              className="mt-4 rounded-control border border-line px-3 py-2 text-sm transition-colors hover:bg-ink/5 disabled:opacity-40 disabled:hover:bg-transparent"
            >
              Play a test sound
            </button>
            <p className="mt-3 text-xs text-ink-muted">
              These are short tones generated by your browser. The Music app has its own volume.
            </p>
          </section>
        )}

        {activeTab === 'system' && (
          <section className="max-w-xl space-y-6">
            <div>
              <h1 className="text-sm font-medium">About this computer</h1>
              <dl className="mt-2 divide-y divide-line text-sm">
                {systemDetails.map(([label, value]) => (
                  <div key={label} className="flex justify-between gap-4 py-2">
                    <dt className="text-ink-muted">{label}</dt>
                    <dd className="text-right">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div>
              <h2 className="text-sm font-medium">Reset</h2>
              <p className="mt-1 text-xs text-ink-muted">
                Puts the theme, wallpaper, icon positions and the settings above back to their defaults.
                Notes, calendar events, Trash and achievements are kept.
              </p>
              <button
                type="button"
                onClick={handleReset}
                onBlur={() => setConfirmReset(false)}
                className="mt-3 rounded-control border border-line px-3 py-2 text-sm transition-colors hover:bg-ink/5"
              >
                {confirmReset ? 'Click again to reset' : 'Reset desktop preferences'}
              </button>
              {resetMessage && (
                <p role="status" className="mt-3 text-sm">
                  {resetMessage}
                </p>
              )}
            </div>
          </section>
        )}
      </div>
    </div>
  )
}