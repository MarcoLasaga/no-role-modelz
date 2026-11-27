import { DOCK_APPS } from '../../data/applicationsData'
import { getDockAction } from '../../utils/dockBehavior'
import { Z_LAYERS } from '../../utils/zLayers'
import DockItem from './DockItem'

// The application dock fixed to the bottom of the screen.
// On phones it scrolls sideways (with the scrollbar hidden) instead of overflowing the page.
//   windows      the open windows (from the window manager)
//   activeAppId  the front-most visible app
//   onSelectApp  called with an app id when its icon is clicked
export default function Dock({ windows, activeAppId, onSelectApp }) {
  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-0 flex justify-center px-2"
      style={{ zIndex: Z_LAYERS.dock, paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
    >
      <nav
        aria-label="Applications"
        data-no-desktop-menu
        className="scrollbar-none pointer-events-auto max-w-full rounded-[18px] border border-line bg-surface/80 p-2 shadow-window backdrop-blur-md max-sm:overflow-x-auto"
      >
        <ul className="flex w-max list-none items-start gap-1.5 p-0">
          {DOCK_APPS.map((app) => (
            <li key={app.id} className="flex items-start gap-1.5">
              {app.separatorBefore && (
                <span aria-hidden="true" className="mx-1 mt-1.5 h-8 w-px bg-line" />
              )}
              <DockItem
                app={app}
                action={getDockAction(windows[app.id], activeAppId)}
                onSelect={onSelectApp}
              />
            </li>
          ))}
        </ul>
      </nav>
    </div>
  )
}