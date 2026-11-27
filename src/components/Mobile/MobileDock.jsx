import { getApplication } from '../../data/applicationsData'
import AppIcon from './AppIcon'
import { VARIANT_STYLES } from './mobileLayout'

// The rounded dock at the bottom of the home screen.
export default function MobileDock({ appIds, variant, onOpen }) {
  const styles = VARIANT_STYLES[variant]
  const apps = appIds.map(getApplication).filter(Boolean)

  return (
    <nav
      aria-label="Dock"
      className={`flex ${styles.dockGap} rounded-[2rem] border border-line bg-surface/60 p-3 shadow-window backdrop-blur-xl`}
    >
      {apps.map((app) => (
        <AppIcon key={app.id} app={app} variant={variant} showLabel={false} onOpen={onOpen} />
      ))}
    </nav>
  )
}