import { APPLICATIONS } from '../../data/applicationsData'
import { PORTFOLIO } from '../../data/portfolioData'
import { PROJECTS } from '../../data/projectsData'
import { OS_NAME, OS_VERSION } from '../../utils/systemInfo'

// Every terminal command is defined here.
//   description -> shown by `help`
//   usage       -> optional, how it is typed in `help` (for commands with arguments)
//   hidden      -> true for Easter eggs (not listed in help, not tab-completed)
//   run(args, context) -> returns a list of lines, or { clear: true }
//
// context gives commands access to the rest of the desktop:
//   context.openApp(appId)  opens a window
//   context.theme           'light' or 'dark'

const out = (text) => ({ type: 'output', text })
const err = (text) => ({ type: 'error', text })

function runOpen(args, context) {
  const target = args.join(' ')
  if (!target) return [err('open: which app? For example: open projects')]

  const app = APPLICATIONS.find((item) => item.id === target || item.name.toLowerCase() === target)
  if (!app) {
    return [
      err(`open: no application called "${target}".`),
      out(`Try one of: ${APPLICATIONS.map((item) => item.id).join(', ')}`),
    ]
  }
  context.openApp(app.id)
  return [out(`Opening ${app.name}…`)]
}

function runNeofetch(context) {
  const art = [
    ' ┌──────────────┐ ',
    ' │ ●  ●  ●      │ ',
    ' │              │ ',
    ' │  portfolio   │ ',
    ' │              │ ',
    ' └──────┬┬──────┘ ',
    '     ───┴┴───     ',
  ]
  const artWidth = Math.max(...art.map((line) => line.length))
  const minutes = Math.floor(performance.now() / 60000)

  const info = [
    'visitor@portfolio-os',
    '--------------------',
    `OS: ${OS_NAME} ${OS_VERSION}`,
    'Shell: pfsh (simulated)',
    `Theme: ${context.theme}`,
    `Display: ${window.innerWidth}x${window.innerHeight}`,
    `Uptime: ${minutes < 1 ? 'under a minute' : `${minutes} min`}`,
    `Apps: ${APPLICATIONS.length}`,
  ]

  const rowCount = Math.max(art.length, info.length)
  const lines = []
  for (let row = 0; row < rowCount; row += 1) {
    lines.push(out(`${(art[row] ?? '').padEnd(artWidth)}   ${info[row] ?? ''}`))
  }
  return lines
}

const greet = {
  hidden: true,
  run: () => [out('Hello, visitor! Thanks for stopping by.')],
}

const COMMANDS = {
  help: {
    description: 'Show this list',
    run: () => [
      out('Available commands:'),
      ...Object.entries(COMMANDS)
        .filter(([, command]) => !command.hidden)
        .map(([name, command]) => out(`  ${(command.usage ?? name).padEnd(16)} ${command.description}`)),
      out(''),
      out('Tip: ↑ and ↓ browse your history, Tab completes a command, Ctrl+L clears the screen.'),
    ],
  },

  about: {
    description: 'Who is behind this portfolio',
    run: () => {
      const { owner, about } = PORTFOLIO
      return [out(`${owner.name}, ${owner.role}`), out(owner.tagline), out(''), ...about.intro.map(out)]
    },
  },

  projects: {
    description: 'List my projects',
    run: () => [
      ...PROJECTS.map((project) => out(`  ${project.name} (${project.status})`)),
      out(''),
      out("Type 'open projects' to browse them in a window."),
    ],
  },

  contact: {
    description: 'How to reach me',
    run: () => {
      const { email, links } = PORTFOLIO.contact
      return [out(`Email:  ${email.address}`), ...links.map((link) => out(`${`${link.label}:`.padEnd(7)} ${link.url}`))]
    },
  },

  skills: {
    description: 'What I work with',
    run: () => PORTFOLIO.about.skills.map((group) => out(`${group.group}: ${group.items.join(', ')}`)),
  },

  education: {
    description: 'Where I studied',
    run: () =>
      PORTFOLIO.about.education.flatMap((entry) => [
        out(`${entry.program}, ${entry.school}`),
        out(`  ${entry.years}`),
      ]),
  },

  date: {
    description: "Today's date",
    run: () => [
      out(new Date().toLocaleDateString([], { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })),
    ],
  },

  time: {
    description: 'The current time',
    run: () => [out(new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', second: '2-digit' }))],
  },

  whoami: {
    description: 'Who you are here',
    run: () => [out('visitor')],
  },

  neofetch: {
    description: 'System information',
    run: (args, context) => runNeofetch(context),
  },

  open: {
    usage: 'open <app>',
    description: 'Open an app, e.g. open projects',
    run: runOpen,
  },

  clear: {
    description: 'Clear the screen',
    run: () => ({ clear: true }),
  },

  // ---------- Easter eggs ----------
  sudo: {
    hidden: true,
    run: () => [err('sudo: permission denied. You are not in the sudoers file. This incident will be reported to nobody.')],
  },
  rm: {
    hidden: true,
    run: (args) =>
      args.includes('-rf')
        ? [out('Nice try. Everything here is simulated, so there is nothing to lose. Your real files are safe.')]
        : [err('rm: nothing to remove. This desktop is simulated.')],
  },
  hello: greet,
  hi: greet,
  coffee: {
    hidden: true,
    run: () => [out('    ( (  '), out('     ) ) '), out('  ........'), out('  |      |]'), out('  \\      / '), out("   `----'  "), out(''), out('One coffee, brewed. Back to work!')],
  },
  matrix: {
    hidden: true,
    run: () => [out('Wake up, visitor…'), out('The portfolio has you.'), out('Follow the white rabbit. (Or just open Projects.)')],
  },
  exit: {
    hidden: true,
    run: () => [out('There is no exit. Try the red button on a window instead.')],
  },
  42: {
    hidden: true,
    run: () => [out('The answer to life, the universe and everything.')],
  },
}

// Names offered by Tab completion (Easter eggs stay secret).
export const COMMAND_NAMES = Object.entries(COMMANDS)
  .filter(([, command]) => !command.hidden)
  .map(([name]) => name)

// Runs one line typed by the visitor. Returns { lines } or { clear: true }.
export function executeCommand(rawInput, context) {
  const input = rawInput.trim().replace(/\s+/g, ' ')
  if (input === '') return { lines: [] }

  const [name, ...args] = input.toLowerCase().split(' ')

  // Object.hasOwn avoids matching built-in names such as "constructor".
  if (!Object.hasOwn(COMMANDS, name)) {
    return { lines: [err(`command not found: ${name}`), out("Type 'help' to see what you can do.")] }
  }

  const result = COMMANDS[name].run(args, context)
  return Array.isArray(result) ? { lines: result } : result
}