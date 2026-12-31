import { Component } from 'react'

/** Última rede: a tela quebrou. O detalhe técnico vai pro console, não pra pessoa. */
export class AppErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { error: null }
  }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error, info) {
    console.error('AppErrorBoundary:', error, info)
  }

  render() {
    if (!this.state.error) return this.props.children
    return (
      <div className="tela-quebrou" role="alert">
        <h1>Essa tela travou</h1>
        <p>Seus dados tão guardados. Abre de novo que costuma resolver.</p>
        <div>
          <button type="button" className="btn-heroi btn-heroi--claro" onClick={() => window.location.reload()}>
            Abrir de novo
          </button>
          <a className="btn-heroi" href="/dashboard">
            Ir pro início
          </a>
        </div>
      </div>
    )
  }
}
