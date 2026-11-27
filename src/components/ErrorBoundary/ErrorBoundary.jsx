import { Component } from 'react'

// A safety net. If something inside it crashes, it shows the `fallback` instead of
// letting the whole page go blank.
//   <ErrorBoundary fallback={({ reset }) => <p>Oops <button onClick={reset}>Retry</button></p>}>
//     ...risky stuff...
//   </ErrorBoundary>
// (React only supports this as a class component.)
export default class ErrorBoundary extends Component {
  state = { error: null }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error, info) {
    console.error('Something crashed:', error, info.componentStack)
  }

  reset = () => this.setState({ error: null })

  render() {
    if (this.state.error) {
      return this.props.fallback({ error: this.state.error, reset: this.reset })
    }
    return this.props.children
  }
}