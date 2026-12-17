import { useNavigate } from "react-router-dom";
import "./Unauthorized.scss";

function Unauthorized() {
    const navigate = useNavigate();

    return (
        <main className="unauthorized-page">
            <section className="unauthorized-page__card" aria-labelledby="unauthorized-title">
                <span className="unauthorized-page__eyebrow">Access restricted</span>
                <h1 id="unauthorized-title">Unauthorized</h1>
                <p>
                    You do not have permission to access this page.
                </p>
                <button type="button" onClick={() => navigate("/", { replace: true })}>
                    Back to home
                </button>
            </section>
        </main>
    );
}

export default Unauthorized;
