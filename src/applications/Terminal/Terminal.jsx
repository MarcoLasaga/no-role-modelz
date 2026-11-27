import { useEffect, useRef, useState } from 'react'
import useAchievements from '../../hooks/useAchievements'
import useTheme from '../../hooks/useTheme'
import useWindowManager from '../../hooks/useWindowManager'
import { OS_NAME } from '../../utils/systemInfo'
import { COMMAND_NAMES, executeCommand } from './terminalCommands'

const PROMPT = 'visitor@portfolio-os:~$'

// The hidden commands from terminalCommands.js. Typing one counts as discovering an Easter egg.
// (If you add a hidden command there, add its name here too.)
const EASTER_EGG_COMMANDS = new Set(['sudo', 'rm', 'hello', 'hi', 'coffee', 'matrix', 'exit', '42'])

const WELCOME_LINES = [
  { id: 'welcome-1', type: 'output', text: `Welcome to the ${OS_NAME} terminal.` },
  { id: 'welcome-2', type: 'output', text: "Type 'help' to see available commands." },
]

// A simulated terminal. It is always dark, like a real one.
export default function Terminal() {
  const { openWindow } = useWindowManager()
  const { resolvedTheme } = useTheme()
  const { unlock, discoverEgg } = useAchievements()

  const [entries, setEntries] = useState(WELCOME_LINES)
  const [input, setInput] = useState('')
  const [history, setHistory] = useState([]) // commands typed so far
  const [historyIndex, setHistoryIndex] = useState(null) // which history item ↑/↓ is showing

  const scrollRef = useRef(null)
  const inputRef = useRef(null)
  const entryCounter = useRef(0)

  // Always scroll to the newest line.
  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight
  }, [entries])

  function withIds(lines) {
    return lines.map((line) => {
      entryCounter.current += 1
      return { ...line, id: `entry-${entryCounter.current}` }
    })
  }

  function handleSubmit(event) {
    event.preventDefault()
    const command = input
    const result = executeCommand(command, { openApp: openWindow, theme: resolvedTheme })

    if (result.clear) {
      setEntries([])
    } else {
      setEntries((previous) => [
        ...previous,
        ...withIds([{ type: 'input', text: command }, ...result.lines]),
      ])
    }

    if (command.trim()) {
      // Running any command earns "Terminal User". Secret commands are Easter eggs.
      unlock('terminal_user')
      const commandName = command.trim().toLowerCase().split(/\s+/)[0]
      if (EASTER_EGG_COMMANDS.has(commandName)) {
        discoverEgg(`terminal-${commandName}`, { message: 'You found a hidden terminal command.' })
      }

      // Remember the command (skip immediate repeats).
      if (history[history.length - 1] !== command) {
        setHistory((previous) => [...previous, command])
      }
    }
    setHistoryIndex(null)
    setInput('')
  }

  function handleKeyDown(event) {
    if (event.key === 'ArrowUp') {
      event.preventDefault()
      if (history.length === 0) return
      const nextIndex = historyIndex === null ? history.length - 1 : Math.max(0, historyIndex - 1)
      setHistoryIndex(nextIndex)
      setInput(history[nextIndex])
    } else if (event.key === 'ArrowDown') {
      event.preventDefault()
      if (historyIndex === null) return
      if (historyIndex >= history.length - 1) {
        setHistoryIndex(null)
        setInput('')
      } else {
        setHistoryIndex(historyIndex + 1)
        setInput(history[historyIndex + 1])
      }
    } else if (event.key === 'Tab') {
      // Complete the command if exactly one matches. Otherwise Tab behaves normally.
      const typed = input.trim().toLowerCase()
      if (!typed || typed.includes(' ')) return
      const matches = COMMAND_NAMES.filter((name) => name.startsWith(typed))
      if (matches.length === 1) {
        event.preventDefault()
        setInput(matches[0])
      }
    } else if (event.key === 'l' && event.ctrlKey) {
      event.preventDefault()
      setEntries([])
    }
  }

  // Clicking anywhere in the terminal focuses the input (unless the visitor is selecting text).
  function handleContainerClick() {
    if (!window.getSelection()?.toString()) inputRef.current?.focus()
  }

  return (
    <div
      ref={scrollRef}
      onClick={handleContainerClick}
      className="h-full overflow-y-auto bg-[#141414] p-3 font-mono text-[13px] leading-6 text-[#E6E6E6] [color-scheme:dark]"
    >
      <div role="log" aria-label="Terminal output" aria-live="polite">
        {entries.map((entry) => {
          if (entry.type === 'input') {
            return (
              <p key={entry.id} className="whitespace-pre-wrap break-words">
                <span className="text-[#9CC5A8]">{PROMPT}</span> {entry.text}
              </p>
            )
          }
          return (
            <p
              key={entry.id}
              className={`whitespace-pre-wrap break-words ${entry.type === 'error' ? 'text-[#E8A0A0]' : ''}`}
            >
              {entry.text}
            </p>
          )
        })}
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2">
        <label htmlFor="terminal-input" className="shrink-0 text-[#9CC5A8]">
          {PROMPT}
        </label>
        <input
          id="terminal-input"
          ref={inputRef}
          autoFocus
          value={input}
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={handleKeyDown}
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          className="min-w-0 flex-1 bg-transparent text-[#E6E6E6] focus-visible:outline-none"
        />
      </form>
    </div>
  )
}