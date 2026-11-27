import {
  Briefcase,
  Calculator,
  CalendarDays,
  Contact,
  FileText,
  Folder,
  FolderOpen,
  Gamepad2,
  MessageCircle,
  Music,
  Printer,
  Settings,
  SquareTerminal,
  StickyNote,
  Trash2,
  UserRound,
} from 'lucide-react'

// Used for any app that does not set its own window size.
export const DEFAULT_WINDOW_SIZE = { width: 640, height: 440, minWidth: 320, minHeight: 240 }

// The master list of applications.
//   icon            -> used in the dock
//   inDock          -> show it in the dock?
//   separatorBefore -> draw a thin divider before it in the dock
//   desktop         -> if present, the app also appears as a desktop icon:
//                      { icon, position: { x, y } } where x and y are fractions (0 to 1)
//                      of the desktop area, so the layout adapts to any screen size.
//   window          -> opening size and smallest allowed size, in pixels
//   arrivesInStage  -> only used by the placeholder window for an app that has no component yet
export const APPLICATIONS = [
  {
    id: 'files',
    name: 'Files',
    icon: FolderOpen,
    inDock: true,
    window: { width: 760, height: 520, minWidth: 480, minHeight: 320 },
    arrivesInStage: 4,
  },
  {
    id: 'about',
    name: 'About Me',
    icon: UserRound,
    inDock: true,
    desktop: { icon: FileText, position: { x: 0.08, y: 0.28 } },
    window: { width: 600, height: 520, minWidth: 360, minHeight: 300 },
    arrivesInStage: 4,
  },
  {
    id: 'projects',
    name: 'Projects',
    icon: Briefcase,
    inDock: true,
    desktop: { icon: Folder, position: { x: 0.74, y: 0.1 } },
    window: { width: 860, height: 580, minWidth: 520, minHeight: 360 },
    arrivesInStage: 4,
  },
  {
    id: 'contact',
    name: 'Contact Me',
    icon: Contact,
    inDock: false,
    desktop: { icon: Contact, position: { x: 0.6, y: 0.62 } },
    window: { width: 480, height: 420, minWidth: 320, minHeight: 320 },
    arrivesInStage: 4,
  },
  {
    id: 'notes',
    name: 'Notes',
    icon: StickyNote,
    inDock: true,
    window: { width: 720, height: 520, minWidth: 440, minHeight: 320 },
    arrivesInStage: 4,
  },
  {
    id: 'terminal',
    name: 'Terminal',
    icon: SquareTerminal,
    inDock: true,
    window: { width: 680, height: 440, minWidth: 360, minHeight: 260 },
    arrivesInStage: 4,
  },
  {
    id: 'music',
    name: 'Music',
    icon: Music,
    inDock: true,
    window: { width: 380, height: 540, minWidth: 320, minHeight: 440 },
    arrivesInStage: 5,
  },
  {
    id: 'calculator',
    name: 'Calculator',
    icon: Calculator,
    inDock: true,
    window: { width: 320, height: 480, minWidth: 280, minHeight: 420 },
    arrivesInStage: 5,
  },
  {
    id: 'calendar',
    name: 'Calendar',
    icon: CalendarDays,
    inDock: true,
    window: { width: 760, height: 560, minWidth: 480, minHeight: 420 },
    arrivesInStage: 5,
  },
  {
    id: 'games',
    name: 'Games',
    icon: Gamepad2,
    inDock: true,
    window: { width: 720, height: 540, minWidth: 400, minHeight: 380 },
    arrivesInStage: 7,
  },
  {
    id: 'assistant',
    name: 'Portfolio Assistant',
    icon: MessageCircle,
    inDock: true,
    window: { width: 400, height: 580, minWidth: 320, minHeight: 400 },
    arrivesInStage: 6,
  },
  {
    id: 'settings',
    name: 'Settings',
    icon: Settings,
    inDock: true,
    window: { width: 720, height: 520, minWidth: 480, minHeight: 360 },
    arrivesInStage: 5,
  },
  {
    id: 'print',
    name: 'Print Portfolio',
    icon: Printer,
    inDock: true,
    window: { width: 980, height: 660, minWidth: 560, minHeight: 440 },
    arrivesInStage: 16,
  },
  {
    id: 'trash',
    name: 'Trash',
    icon: Trash2,
    inDock: true,
    separatorBefore: true,
    window: { width: 560, height: 400, minWidth: 360, minHeight: 260 },
    arrivesInStage: 5,
  },
]

export const DOCK_APPS = APPLICATIONS.filter((app) => app.inDock)
export const DESKTOP_APPS = APPLICATIONS.filter((app) => app.desktop)

export function getApplication(appId) {
  return APPLICATIONS.find((app) => app.id === appId)
}