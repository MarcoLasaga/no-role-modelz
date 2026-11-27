import { lazy } from 'react'

// Connects an application id to the code that fills its window.
//
// Code splitting: each app is a separate file that the browser only downloads when the
// app is first opened, so the first page load stays light. Add a new app by adding one line.
const APP_LOADERS = {
  about: () => import('./AboutMe/AboutMe'),
  projects: () => import('./Projects/ProjectsApp'),
  contact: () => import('./Contact/ContactApp'),
  files: () => import('./FileExplorer/FileExplorer'),
  notes: () => import('./Notes/Notes'),
  terminal: () => import('./Terminal/Terminal'),
  music: () => import('./MusicPlayer/MusicPlayer'),
  calculator: () => import('./Calculator/Calculator'),
  calendar: () => import('./Calendar/Calendar'),
  games: () => import('./Games/GamesApp'),
  settings: () => import('./Settings/Settings'),
  print: () => import('./PrintPortfolio/PrintPortfolio'),
  trash: () => import('./Trash/TrashApp'),
  assistant: () => import('./Assistant/Assistant'),
}

export const APP_COMPONENTS = Object.fromEntries(
  Object.entries(APP_LOADERS).map(([appId, loader]) => [appId, lazy(loader)]),
)

// Downloads every app in the background (called when the browser is idle after startup),
// so windows open instantly even though the code was split up.
export function preloadAllApps() {
  Object.values(APP_LOADERS).forEach((loader) => {
    loader().catch(() => {
      // Offline or blocked: the app will simply load when it is opened.
    })
  })
}