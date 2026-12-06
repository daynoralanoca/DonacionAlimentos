import { Component } from 'react';

class ErrorBoundary extends Component {
  state = { fallo: false };

  static getDerivedStateFromError = () => ({ fallo: true });

  componentDidCatch = (error) => {
    console.error('[UI]', error);
  };

  render() {
    if (!this.state.fallo) return this.props.children;
    return (
      <div className="contenedor pagina" style={{ textAlign: 'center' }}>
        <h2>Algo no salió como esperábamos</h2>
        <p style={{ color: 'var(--texto-suave)' }}>Ocurrió un error inesperado en la página. Puedes recargarla e intentar de nuevo.</p>
        <button type="button" className="btn btn--primario" onClick={() => window.location.assign('/')}>
          Volver al inicio
        </button>
      </div>
    );
  }
}

export default ErrorBoundary;