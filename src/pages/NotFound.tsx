import { useNavigate } from "react-router-dom"
import useAuthStore from "../store/authStore"
import { ArrowLeft, Home } from "lucide-react"
import "./NotFound.css"
import { useTranslation } from "react-i18next"

function NotFound() {
    const navigate = useNavigate()
    const { user } = useAuthStore()
    const { t } = useTranslation()

    return (
        <main className="notfound-container">
            <div className="notfound-content">
                <h1 className="notfound-code">404</h1>
                <h2 className="notfound-title">{t("not_found.title")}</h2>
                <p className="notfound-message">
                    {t("not_found.message")}
                </p>
                <div className="notfound-actions">
                    <button className="notfound-btn notfound-btn-secondary" onClick={() => navigate(-1)}>
                        <ArrowLeft size={18} />
                        {t("not_found.back")}
                    </button>
                    {user && (
                        <button className="notfound-btn notfound-btn-primary" onClick={() => navigate(`/${user.role}/dashboard`)}>
                            <Home size={18} />
                            {t("not_found.dashboard")}
                        </button>
                    )}
                </div>
            </div>
        </main>
    )
}

export default NotFound