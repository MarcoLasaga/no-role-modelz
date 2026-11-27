// The calculator's brain: a pure function, no React. (state, action) -> new state.
//
// State:
//   current          the number on the display, as text ("12.5")
//   previous         the first number once an operator is chosen
//   operator         '+', '-', '*', '/' or null
//   overwrite        true when the next digit should replace the display (after a result or operator)
//   awaitingOperand  true right after an operator is pressed, before the second number is typed
//   expression       the small line above the display ("12 +")
//   error            a message such as "Cannot divide by zero", or ''

export const INITIAL_STATE = {
  current: '0',
  previous: null,
  operator: null,
  overwrite: false,
  awaitingOperand: false,
  expression: '',
  error: '',
}

const MAX_DIGITS = 15
const SYMBOLS = { '+': '+', '-': '−', '*': '×', '/': '÷' }

// Rounds away tiny floating-point noise, so 0.1 + 0.2 shows 0.3 and not 0.30000000000000004.
function format(number) {
  return String(parseFloat(number.toPrecision(12)))
}

// Returns the answer, or null when the operation is not allowed (division by zero).
function compute(a, b, operator) {
  switch (operator) {
    case '+':
      return a + b
    case '-':
      return a - b
    case '*':
      return a * b
    case '/':
      return b === 0 ? null : a / b
    default:
      return b
  }
}

function errorState(message) {
  return { ...INITIAL_STATE, error: message }
}

export function calculatorReducer(inputState, action) {
  let state = inputState

  // After an error, only Clear or typing a new number does anything.
  if (state.error) {
    if (action.type === 'clear') return INITIAL_STATE
    if (action.type === 'digit' || action.type === 'decimal') state = INITIAL_STATE
    else return state
  }

  switch (action.type) {
    case 'digit': {
      if (state.overwrite) {
        return {
          ...state,
          current: action.digit,
          overwrite: false,
          awaitingOperand: false,
          expression: state.operator ? state.expression : '',
        }
      }
      const next = state.current === '0' ? action.digit : state.current + action.digit
      if (next.replace(/[-.]/g, '').length > MAX_DIGITS) return state
      return { ...state, current: next }
    }

    case 'decimal': {
      if (state.overwrite) {
        return {
          ...state,
          current: '0.',
          overwrite: false,
          awaitingOperand: false,
          expression: state.operator ? state.expression : '',
        }
      }
      if (state.current.includes('.')) return state
      return { ...state, current: `${state.current}.` }
    }

    case 'operator': {
      const value = parseFloat(state.current)

      // "2 + 3 +" finishes 2 + 3 first, then starts the next operation.
      if (state.operator && !state.awaitingOperand) {
        const result = compute(state.previous, value, state.operator)
        if (result === null) return errorState('Cannot divide by zero')
        if (!Number.isFinite(result)) return errorState('Result is too large')
        const formatted = format(result)
        return {
          ...state,
          current: formatted,
          previous: parseFloat(formatted),
          operator: action.operator,
          overwrite: true,
          awaitingOperand: true,
          expression: `${formatted} ${SYMBOLS[action.operator]}`,
        }
      }

      return {
        ...state,
        previous: value,
        operator: action.operator,
        overwrite: true,
        awaitingOperand: true,
        expression: `${format(value)} ${SYMBOLS[action.operator]}`,
      }
    }

    case 'equals': {
      if (!state.operator) return state
      const value = parseFloat(state.current)
      const result = compute(state.previous, value, state.operator)
      if (result === null) return errorState('Cannot divide by zero')
      if (!Number.isFinite(result)) return errorState('Result is too large')
      return {
        ...INITIAL_STATE,
        current: format(result),
        overwrite: true,
        expression: `${format(state.previous)} ${SYMBOLS[state.operator]} ${format(value)} =`,
      }
    }

    case 'percent': {
      const value = parseFloat(state.current)
      let result
      if (state.operator === '+' || state.operator === '-') {
        result = (state.previous * value) / 100 // 50 + 10% means 50 + 5
      } else {
        result = value / 100
      }
      return { ...state, current: format(result), overwrite: true, awaitingOperand: false }
    }

    case 'delete': {
      if (state.overwrite) return state // a result cannot be edited digit by digit
      const next = state.current.slice(0, -1)
      return { ...state, current: next === '' || next === '-' ? '0' : next }
    }

    case 'clear':
      return INITIAL_STATE

    default:
      return state
  }
}