import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { authHeaders } from "../api/authHeaders";
import "../styles.css";
import { API_BASE } from "../api";
import { alertaError, alertaOk} from "../utils/alert";


const SpinnerOverlay = () => (
  <div className="spinner-overlay">
    <div className="spinner"></div>
    <p className="loading-msg">Cargando historial…</p>
  </div>
);

export default function Historial() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("usuario"));
  const [historial, setHistorial] = useState([]);
  const [loading, setLoading] = useState(true);

  const logout = () => {
    localStorage.removeItem("usuario");
    localStorage.removeItem("token");
    navigate("/");
  };

  useEffect(() => {
    const cargarHistorial = async () => {
      try {
        const res = await fetch(
          `${API_BASE}/api/historial/${user.id}`,
          { headers: authHeaders() }  // ✔ RUTA CORRECTA
        );
        const data = await res.json();
        setHistorial(data.historial || []);                 // ✔ CAMBIO IMPORTANTE
      } catch (err) {
        console.error(err);
        alertaError("Error al cargar el historial");
      } finally {
        setLoading(false);
      }
    };

    cargarHistorial();
  }, [user?.id]);

  return (
    <>
      {loading && <SpinnerOverlay />}

      <div className="app-bg">
        <button
          className="nav-btn nav-home"
          onClick={() => navigate("/home")}
          title="Inicio"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none"
            stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 9l9-7 9 7" />
            <path d="M9 22V12h6v10" />
          </svg>
        </button>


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

        <div className="history-card">
          <h1 className="title-left">HISTORIAL DE BÚSQUEDAS</h1>

          {historial.length === 0 && !loading && (
            <p className="placeholder-text">
              Aún no hay búsquedas registradas para este usuario.
            </p>
          )}

          <div className="history-list">
            {historial.map((item) => (
              <div key={item.id_busqueda} className="history-item">
                <div className="history-header">
                  <span className="history-date">
                    {new Date(item.fecha_busqueda).toLocaleString()}
                  </span>
                </div>

                <div className="history-body">
                  <div>
                    <strong>Síntomas:</strong> {item.sintomas_texto}
                  </div>

                  <div>
                    <strong>Total de resultados:</strong>{" "}
                    {item.cantidad_resultados}
                  </div>
                </div>
                <button
                  className="btn-history-btn"
                  onClick={() => navigate(`/historial/detalle/${item.id_busqueda}`)}
                >
                  Ver detalle
                </button>


              </div>
            ))}
          </div>
        </div>

      </div>
    </>
  );
}
