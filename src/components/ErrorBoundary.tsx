import React from 'react'

interface ErrorBoundaryProps {
  children: React.ReactNode
  fallback?: React.ReactNode
  sectionName?: string
}

interface ErrorBoundaryState {
  hasError: boolean
  errorMessage: string
}

export default class ErrorBoundary extends React.Component<
  Readonly<ErrorBoundaryProps>,
  ErrorBoundaryState
> {
  constructor(props: Readonly<ErrorBoundaryProps>) {
    super(props)
    this.state = { hasError: false, errorMessage: '' }
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || 'Error inesperado de renderizado',
    }
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error(
      `[NOEMA ErrorBoundary${this.props.sectionName ? `: ${this.props.sectionName}` : ''}]`,
      error,
      info.componentStack,
    )
  }

  private readonly handleReset = () => {
    this.setState({ hasError: false, errorMessage: '' })
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children
    }

    if (this.props.fallback) {
      return this.props.fallback
    }

    return (
      <div className="error-boundary-fallback" role="alert" aria-live="assertive">
        <div className="error-boundary-card">
          <span className="error-boundary-tag">NOEMA · INVESTIGACIÓN Y ESTUDIOS</span>
          <h2 className="error-boundary-title">
            Ocurrió un inconveniente al mostrar esta vista
          </h2>
          <p className="error-boundary-desc">
            Tu navegador puede haber restringido un recurso gráfico o de red. Podés reintentar o comunicarte directamente con nuestro equipo.
          </p>
          <div className="error-boundary-actions">
            <button
              type="button"
              className="btn-back-home"
              onClick={this.handleReset}
            >
              Reintentar
            </button>
            <a
              href="mailto:carmen@noema.com.py"
              className="btn-back-home"
            >
              carmen@noema.com.py
            </a>
          </div>
        </div>
      </div>
    )
  }
}
