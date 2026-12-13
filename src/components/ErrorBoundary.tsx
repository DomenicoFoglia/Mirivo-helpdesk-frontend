import { Component, type ErrorInfo, type ReactNode } from "react"
import "./ErrorBoundary.css"

interface Props {
    children: ReactNode
}

interface State {
    hasError: boolean
}

// Rete di sicurezza: se un componente figlio va in errore mentre React lo disegna
// (o se il file di una pagina lazy non si scarica, es. dopo un deploy),
// mostra un messaggio invece di lasciare la pagina bianca.
// Deve essere una classe: React non offre un hook equivalente.
class ErrorBoundary extends Component<Props, State> {
    state: State = { hasError: false }

    // Chiamato da React quando un figlio lancia un errore: decide il nuovo stato
    static getDerivedStateFromError(): State {
        return { hasError: true }
    }

    // Chiamato subito dopo: il posto giusto per registrare l'errore
    componentDidCatch(error: Error, info: ErrorInfo) {
        console.error("Errore intercettato da ErrorBoundary:", error, info.componentStack)
    }

    render() {
        if (!this.state.hasError) return this.props.children

        return (
            <div className="error-boundary" role="alert">
                <h2 className="error-boundary-title">Qualcosa è andato storto</h2>
                <p className="error-boundary-message">
                    Ricarica la pagina. Se nel frattempo è uscita una nuova versione di Mirivo,
                    il ricaricamento la scarica.
                </p>
                <button
                    type="button"
                    className="error-boundary-btn"
                    onClick={() => window.location.reload()}
                >
                    Ricarica
                </button>
            </div>
        )
    }
}

export default ErrorBoundary