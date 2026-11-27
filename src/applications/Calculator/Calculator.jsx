import { useEffect, useReducer, useRef } from 'react'
import { INITIAL_STATE, calculatorReducer } from './calculatorLogic'

const SYMBOLS = { '+': '+', '-': '−', '*': '×', '/': '÷' }

// Each button: what it shows, what it does, and how it looks.
const KEYS = [
  { label: 'AC', name: 'All clear', action: { type: 'clear' }, style: 'fn' },
  { label: '⌫', name: 'Delete', action: { type: 'delete' }, style: 'fn' },
  { label: '%', name: 'Percent', action: { type: 'percent' }, style: 'fn' },
  { label: '÷', name: 'Divide', action: { type: 'operator', operator: '/' }, style: 'op' },
  { label: '7', action: { type: 'digit', digit: '7' } },
  { label: '8', action: { type: 'digit', digit: '8' } },
  { label: '9', action: { type: 'digit', digit: '9' } },
  { label: '×', name: 'Multiply', action: { type: 'operator', operator: '*' }, style: 'op' },
  { label: '4', action: { type: 'digit', digit: '4' } },
  { label: '5', action: { type: 'digit', digit: '5' } },
  { label: '6', action: { type: 'digit', digit: '6' } },
  { label: '−', name: 'Subtract', action: { type: 'operator', operator: '-' }, style: 'op' },
  { label: '1', action: { type: 'digit', digit: '1' } },
  { label: '2', action: { type: 'digit', digit: '2' } },
  { label: '3', action: { type: 'digit', digit: '3' } },
  { label: '+', name: 'Add', action: { type: 'operator', operator: '+' }, style: 'op' },
  { label: '0', action: { type: 'digit', digit: '0' }, wide: true },
  { label: '.', name: 'Decimal point', action: { type: 'decimal' } },
  { label: '=', name: 'Equals', action: { type: 'equals' }, style: 'equals' },
]

const STYLE_CLASSES = {
  digit: 'border border-line bg-surface hover:bg-ink/5',
  fn: 'bg-desktop hover:bg-ink/10',
  op: 'bg-ink/10 hover:bg-ink/15',
  equals: 'bg-ink text-desktop hover:opacity-90',
}

// Turns a pressed keyboard key into a calculator action (or null if the key is not used).
function getActionForKey(key) {
  if (/^[0-9]$/.test(key)) return { type: 'digit', digit: key }
  if (key === '.' || key === ',') return { type: 'decimal' }
  if (key === '+' || key === '-') return { type: 'operator', operator: key }
  if (key === '*' || key === 'x' || key === 'X') return { type: 'operator', operator: '*' }
  if (key === '/') return { type: 'operator', operator: '/' }
  if (key === '%') return { type: 'percent' }
  if (key === 'Enter' || key === '=') return { type: 'equals' }
  if (key === 'Backspace') return { type: 'delete' }
  if (key === 'Escape' || key === 'c' || key === 'C') return { type: 'clear' }
  return null
}

export default function Calculator() {
  const [state, dispatch] = useReducer(calculatorReducer, INITIAL_STATE)
  const rootRef = useRef(null)

  // Keyboard support. Keys are listened for on the whole window, so they work as soon as the
  // window is focused, even before a button has been clicked.
  useEffect(() => {
    const target = rootRef.current?.closest('[role="dialog"]') ?? rootRef.current
    if (!target) return

    function handleKeyDown(event) {
      if (event.ctrlKey || event.metaKey || event.altKey) return
      const action = getActionForKey(event.key)
      if (!action) return
      event.preventDefault() // also stops Enter from "clicking" a focused button a second time
      dispatch(action)
    }

    target.addEventListener('keydown', handleKeyDown)
    return () => target.removeEventListener('keydown', handleKeyDown)
  }, [])

  const displayValue = state.error || state.current
  const sizeClass = displayValue.length > 12 ? 'text-2xl' : displayValue.length > 8 ? 'text-3xl' : 'text-4xl'

  return (
    <div ref={rootRef} className="flex h-full flex-col gap-3 p-4">
      <div className="rounded-control bg-desktop px-4 py-3 text-right">
        <p className="h-4 truncate text-xs text-ink-muted">{state.expression}</p>
        <output aria-live="polite" className={`mt-1 block truncate font-light tabular-nums ${sizeClass}`}>
          {displayValue}
        </output>
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-4 grid-rows-5 gap-2">
        {KEYS.map((key) => {
          const isPendingOperator =
            key.action.type === 'operator' &&
            state.operator === key.action.operator &&
            state.awaitingOperand
          return (
            <button
              key={key.label}
              type="button"
              aria-label={key.name ?? key.label}
              aria-pressed={key.action.type === 'operator' ? isPendingOperator : undefined}
              onClick={() => dispatch(key.action)}
              className={`rounded-control text-lg transition-colors ${key.wide ? 'col-span-2' : ''} ${
                STYLE_CLASSES[key.style ?? 'digit']
              } ${isPendingOperator ? 'ring-2 ring-ink' : ''}`}
            >
              {key.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}