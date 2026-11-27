import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

// Fonts (bundled locally, so no external requests)
import '@fontsource-variable/geist'
import '@fontsource/instrument-serif/400-italic.css'

import './styles/globals.css'
import App from './App.jsx'
import AchievementsProvider from './context/AchievementsProvider.jsx'
import AssistantProvider from './context/AssistantProvider.jsx'
import NotificationsProvider from './context/NotificationsProvider.jsx'
import PreferencesProvider from './context/PreferencesProvider.jsx'
import PrintProvider from './context/PrintProvider.jsx'
import ProjectRequestProvider from './context/ProjectRequestProvider.jsx'
import ScreensaverProvider from './context/ScreensaverProvider.jsx'
import ThemeProvider from './context/ThemeProvider.jsx'
import WindowManagerProvider from './context/WindowManagerProvider.jsx'

// The order matters: each provider can only use the ones outside it.
//   Preferences    -> read by the window manager (sounds) and the screensaver
//   WindowManager  -> read by project requests, achievements, the screensaver and the assistant
//   Notifications  -> used by achievements
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ThemeProvider>
      <PreferencesProvider>
        <PrintProvider>
          <WindowManagerProvider>
            <ProjectRequestProvider>
              <NotificationsProvider>
                <AchievementsProvider>
                  <ScreensaverProvider>
                    <AssistantProvider>
                      <App />
                    </AssistantProvider>
                  </ScreensaverProvider>
                </AchievementsProvider>
              </NotificationsProvider>
            </ProjectRequestProvider>
          </WindowManagerProvider>
        </PrintProvider>
      </PreferencesProvider>
    </ThemeProvider>
  </StrictMode>,
)