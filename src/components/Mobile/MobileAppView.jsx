import { Suspense, memo, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { ChevronLeft, X } from 'lucide-react'
import { APP_COMPONENTS } from '../../applications/appRegistry'
import ErrorBoundary from '../ErrorBoundary/ErrorBoundary'
import AppCrashMessage from '../Window/AppCrashMessage'
import AppLoading from '../Window/AppLoading'
import PlaceholderApp from '../Window/PlaceholderApp'

// The app grows out of the icon you tapped, and shrinks back into it when you leave.
// A minimized app stays mounted (hidden), so its state (a note you are typing, music playing) survives.
const variants = {
  hidden: { opacity: 0, scale: 0.2, borderRadius: '2rem' },
  visible: {
    opacity: 1,
    scale: 1,
    borderRadius: '0rem',
    visibility: 'visible',
    transition: { duration: 0.38, ease: [0.22, 1, 0.36, 1] },
  },
  minimized: {
    opacity: 0,
    scale: 0.2,
    borderRadius: '2rem',
    transition: { duration: 0.3, ease: [0.4, 0, 0.2, 1] },
    transitionEnd: { visibility: 'hidden' },
  },
  exit: { opacity: 0, scale: 0.2, borderRadius: '2rem', transition: { duration: 0.28 } },
}

function MobileAppView({ win, app, zIndex, isActive, variant, origin, onHome, onClose }) {
  const sectionRef = useRef(null)
  const AppComponent = APP_COMPONENTS[app.id]
  const isTablet = variant === 'tablet'

  // When this app becomes the active one, move keyboard focus into it.
  useEffect(() => {
    if (!isActive) return
    const section = sectionRef.current
    if (section && !section.contains(document.activeElement)) section.focus({ preventScroll: true })
  }, [isActive])

  return (
    // role="dialog" matters: several apps (Calculator, the games) find their window through it.
    <motion.section
      ref={sectionRef}
      role="dialog"
      aria-label={app.name}
      tabIndex={-1}
      variants={variants}
      initial="hidden"
      animate={win.isMinimized ? 'minimized' : 'visible'}
      exit="exit"
      className="fixed inset-0 overflow-hidden focus:outline-none"
      style={{ zIndex, transformOrigin: `${origin.x}px ${origin.y}px` }}
    >
      <div
        className={
          isTablet
            ? 'absolute inset-x-3 bottom-8 top-12 flex flex-col overflow-hidden rounded-[1.5rem] border border-line bg-surface shadow-window'
            : 'absolute inset-0 flex flex-col bg-surface pt-11'
        }
      >
        {/* Top bar: Home on the left, the app's name in the middle, Close on the right. */}
        <div className="flex h-11 shrink-0 items-center border-b border-line px-1">
          <button
            type="button"
            onClick={onHome}
            aria-label="Back to home screen"
            className="flex min-h-11 min-w-20 items-center gap-0.5 rounded-control px-2 text-[15px] transition-colors hover:bg-ink/5"
          >
            <ChevronLeft size={20} aria-hidden="true" />
            Home
          </button>
          <p className="min-w-0 flex-1 truncate text-center text-[15px] font-semibold">{app.name}</p>
          <button
            type="button"
            onClick={() => onClose(win.appId)}
            aria-label={`Close ${app.name}`}
            className="flex min-h-11 min-w-20 items-center justify-end rounded-control px-3 transition-colors hover:bg-ink/5"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <div className="min-h-0 flex-1 select-text overflow-auto">
          <ErrorBoundary fallback={({ reset }) => <AppCrashMessage appName={app.name} reset={reset} />}>
            <Suspense fallback={<AppLoading />}>
              {AppComponent ? <AppComponent /> : <PlaceholderApp app={app} />}
            </Suspense>
          </ErrorBoundary>
        </div>

        {/* Room for the home indicator bar (on tablets the card ends above it). */}
        {!isTablet && <div aria-hidden="true" className="h-7 shrink-0" />}
      </div>
    </motion.section>
  )
}

export default memo(MobileAppView)