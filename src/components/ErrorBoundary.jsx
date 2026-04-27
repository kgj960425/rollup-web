import { Component } from 'react'
import Button from './Button'

/**
 * React 에러 캐치.
 *
 * 사용:
 *   <ErrorBoundary>
 *     <App />
 *   </ErrorBoundary>
 *
 * fallback prop으로 커스텀 화면 가능.
 */
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, info) {
    // 추후 Sentry 등에 전송
    console.error('ErrorBoundary caught:', error, info)
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null })
  }

  render() {
    if (!this.state.hasError) return this.props.children

    if (this.props.fallback) {
      return typeof this.props.fallback === 'function'
        ? this.props.fallback({ error: this.state.error, reset: this.handleReset })
        : this.props.fallback
    }

    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-bg-primary text-text-primary">
        <div className="max-w-md text-center">
          <h1 className="text-2xl font-bold mb-2">문제가 발생했습니다</h1>
          <p className="text-text-secondary mb-6">
            예상치 못한 오류가 발생했습니다. 잠시 후 다시 시도해주세요.
          </p>
          {this.state.error && (
            <pre className="text-xs text-text-tertiary bg-bg-secondary rounded-lg p-3 mb-6 text-left overflow-auto max-h-40">
              {String(this.state.error?.message || this.state.error)}
            </pre>
          )}
          <div className="flex justify-center gap-2">
            <Button variant="secondary" onClick={() => location.reload()}>
              새로고침
            </Button>
            <Button onClick={this.handleReset}>다시 시도</Button>
          </div>
        </div>
      </div>
    )
  }
}
