import { useNavigate } from "react-router-dom";
import "../styles.css";

export default function Home() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("usuario"));

  const logout = () => {
    localStorage.removeItem("usuario");
    localStorage.removeItem("token");
    navigate("/");
  };

  return (
    <div className="app-bg">

      <button
        className="nav-btn nav-logout"
        onClick={logout}
        title="Cerrar sesión"
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none"
          stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
          <polyline points="16 17 21 12 16 7" />
          <line x1="21" y1="12" x2="9" y2="12" />
        </svg>
      </button>

      <div className="home-card">

        {/* Título y usuario */}
        <h1 className="title-center">
          BIENVENIDO<br />
          {user?.nombre?.toUpperCase()}
        </h1>

        {/* Botones */}
        <div className="btn" onClick={() => navigate("/buscar")}>
          NUEVA BÚSQUEDA
        </div>

        <div className="btn" onClick={() => navigate("/historial")}>
          HISTORIAL
        </div>

      </div>

    </div>
  );
}
