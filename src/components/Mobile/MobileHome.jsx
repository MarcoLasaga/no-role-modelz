import { Search } from 'lucide-react'
import { APPLICATIONS } from '../../data/applicationsData'
import { PORTFOLIO } from '../../data/portfolioData'
import ProfileAvatar from '../ProfileAvatar/ProfileAvatar'
import AppIcon from './AppIcon'
import MobileDock from './MobileDock'
import { PHONE_DOCK_APP_IDS, TABLET_DOCK_APP_IDS, VARIANT_STYLES } from './mobileLayout'

// A card with your name, taken from portfolioData.js.
function ProfileWidget() {
  const { owner } = PORTFOLIO
  const line = [owner.role, owner.location].filter(Boolean).join(', ')

  return (
    <div className="mx-auto flex w-full max-w-xl items-center gap-3 rounded-[1.5rem] border border-line bg-surface/70 p-4 backdrop-blur-xl">
      <ProfileAvatar owner={owner} className="size-12 text-lg" />
      <div className="min-w-0">
        <p className="truncate text-base font-semibold">{owner.name}</p>
        {line && <p className="truncate text-sm text-ink-muted">{line}</p>}
      </div>
    </div>
  )
}

// The home screen: a profile card, the app grid, a Search pill, and the dock.
export default function MobileHome({ variant, onOpenApp, onOpenSearch }) {
  const styles = VARIANT_STYLES[variant]
  const dockIds = variant === 'tablet' ? TABLET_DOCK_APP_IDS : PHONE_DOCK_APP_IDS
  const gridApps = APPLICATIONS.filter((app) => !dockIds.includes(app.id))

  return (
    <div className="flex h-full flex-col pt-12">
      {/* Scrolls if the screen is short (for example a phone held sideways). */}
      <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-4">
        <ProfileWidget />
        <ul className={`mx-auto mt-6 grid max-w-3xl list-none gap-x-3 gap-y-6 p-0 ${styles.gridCols}`}>
          {gridApps.map((app) => (
            <li key={app.id} className="flex justify-center">
              <AppIcon app={app} variant={variant} onOpen={onOpenApp} />
            </li>
          ))}
        </ul>
      </div>

      {/* pb-9 leaves room for the home indicator bar. */}
      <div className="flex shrink-0 flex-col items-center gap-4 px-3 pb-9">
        <button
          type="button"
          onClick={onOpenSearch}
          className="flex items-center gap-2 rounded-full border border-line bg-surface/60 px-5 py-2 text-sm backdrop-blur-xl"
        >
          <Search size={14} aria-hidden="true" />
          Search
        </button>
        <MobileDock appIds={dockIds} variant={variant} onOpen={onOpenApp} />
      </div>
    </div>
  )
}