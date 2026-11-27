import { Award, Compass, Gamepad2, Lightbulb, Power, SquareTerminal } from 'lucide-react'

// The achievements. To add one: add it here, then call unlock('your_id') from the place
// in the code where it should be earned (see useAchievements).
export const ACHIEVEMENTS = [
  { id: 'first_boot', name: 'First Boot', description: 'Open the desktop.', icon: Power },
  { id: 'explorer', name: 'Explorer', description: 'Open About Me, Projects and Contact Me.', icon: Compass },
  { id: 'gamer', name: 'Gamer', description: 'Play a mini-game.', icon: Gamepad2 },
  { id: 'terminal_user', name: 'Terminal User', description: 'Run a command in the Terminal.', icon: SquareTerminal },
  { id: 'curious_mind', name: 'Curious Mind', description: 'Discover an Easter egg.', icon: Lightbulb },
  { id: 'completionist', name: 'Completionist', description: 'Open every application.', icon: Award },
]

// The apps that count for the Explorer achievement.
export const EXPLORER_APP_IDS = ['about', 'projects', 'contact']