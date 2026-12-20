import { Component, type ErrorInfo, type ReactNode } from 'react'

interface Props { children: ReactNode }
interface State { hasError: boolean; message: string }

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = { hasError: false, message: '' }
  }

  static getDerivedStateFromError(error: unknown): State {
    return { hasError: true, message: error instanceof Error ? error.message : String(error) }
  }

  override componentDidCatch(error: Error, info: ErrorInfo) {
    // Chỉ log message, không log nội dung nhạy cảm
    console.error('[ErrorBoundary]', error.message, info.componentStack?.slice(0, 200))
  }

  handleReload = () => window.location.reload()

  override render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-8 text-center">
          <h1 className="text-2xl font-bold text-slate-700">Có lỗi xảy ra</h1>
          <p className="text-sm text-slate-500 max-w-sm">{this.state.message || 'Vui lòng tải lại trang.'}</p>
          <button
            type="button"
            onClick={this.handleReload}
            className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 focus-visible:ring-2 focus-visible:ring-blue-400"
            aria-label="Tải lại trang"
          >
            Tải lại trang
          </button>
        </div>
      )
    }
    return this.props.children
  }
}
