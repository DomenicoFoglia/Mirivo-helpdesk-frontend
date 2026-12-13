import { Component, type ErrorInfo, type ReactNode } from "react"
import "./ErrorBoundary.css"
import { useTranslation } from "react-i18next"

interface Props {
    children: ReactNode
}

interface State {
    hasError: boolean
}

// Il messaggio sta in un componente a funzione: una classe non puo' usare useTranslation
function ErrorFallback() {
    const { t } = useTranslation()

    return (
        <div className="error-boundary" role="alert">
            <h2 className="error-boundary-title">{t("error_boundary.title")}</h2>
            <p className="error-boundary-message">{t("error_boundary.message")}</p>
            <button
                type="button"
                className="error-boundary-btn"
                onClick={() => window.location.reload()}
            >
                {t("error_boundary.reload")}
            </button>
        </div>
    )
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

        return <ErrorFallback />
    }
}

export default ErrorBoundary