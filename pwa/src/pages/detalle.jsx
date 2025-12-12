import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import "../styles.css";
import { API_BASE } from "../api";
import { alertaError, alertaOk} from "../utils/alert";

// === agregado: helper para enviar el token sin cambiar tu estructura ===
function authHeaders() {
  const token = localStorage.getItem("token");
  return {
    "Content-Type": "application/json",
    "x-auth-token": token || "", // importante para el middleware
  };
}

export default function DetalleBusqueda() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [info, setInfo] = useState(null);
  const [diagnosticos, setDiagnosticos] = useState([]);
  const [intervenciones, setIntervenciones] = useState([]);
  const [resultados, setResultados] = useState([]);
  const [loading, setLoading] = useState(true);

  const logout = () => {
    localStorage.removeItem("usuario");
    localStorage.removeItem("token");
    navigate("/");
  };

  useEffect(() => {
    const cargarDetalle = async () => {
      try {
        const res = await fetch(
          `${API_BASE}/api/historial/detalle/${id}`,
          { headers: authHeaders() } // ✔ RUTA CORRECTA (con token)
        );
        const data = await res.json();

        if (!data.ok) {
          alertaError(data.mensaje || "No se encontró esta búsqueda.");
          return navigate("/historial");
        }
        setInfo(data.info);
        setDiagnosticos(data.diagnosticos || []);
        setIntervenciones(data.intervenciones || []);
        setResultados(data.resultados || []);
      } catch (err) {
        console.error(err);
        alertaError("Error al cargar detalle");
      } finally {
        setLoading(false);
      }
    };

    cargarDetalle();
  }, [id, navigate]);

  if (loading) {
    return (
      <div className="spinner-overlay">
        <div className="spinner"></div>
        <p className="loading-msg">Cargando detalle…</p>
      </div>
    );
  }

  return (
    <div className="app-bg">
      <button
        className="nav-btn nav-back"
        onClick={() => navigate(-1)}
        title="Regresar"
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none"
          stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="15 18 9 12 15 6" />
          <line x1="9" y1="12" x2="21" y2="12" />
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

      {/* MISMA ESTRUCTURA DE BUSCAR → panel izquierdo + panel derecho */}
      <div className="search-layout">

        {/* PANEL IZQUIERDO — IGUAL QUE EN BUSCAR*/}
        <div className="search-panel">
          <h1 className="title-left">DETALLE DE BÚSQUEDA</h1>

          <label>FECHA</label>
          <input
            disabled
            className="input-box"
            value={
              info?.fecha_busqueda
                ? new Date(info.fecha_busqueda.replace(" ", "T")).toLocaleString()
                : ""
            }
          />

          <label>SÍNTOMAS</label>
          <textarea
            disabled
            className="textarea-box"
            rows="6"
            value={info?.sintomas_texto || ""}
          />

          {/* Sin botón buscar */}
        </div>

        {/* PANEL DERECHO — EXACTAMENTE IGUAL QUE EN BUSCAR */}
        <div className="result-panel">

          <h2 className="result-title">RESULTADOS</h2>

          {/* NANDA */}
          <h3>Diagnósticos NANDA</h3>
          {diagnosticos.map((item, i) => (
            <div className="card" key={i}>
              <b>{item.codigo}</b> — {item.titulo}
            </div>
          ))}

          {/* NIC */}
          <h3>Intervenciones NIC</h3>
          {intervenciones.map((item, i) => (
            <div className="card" key={i}>
              <b>{item.codigo}</b> — {item.titulo}
            </div>
          ))}

          {/* NOC */}
          <h3>Resultados NOC</h3>
          {resultados.map((item, i) => (
            <div className="card" key={i}>
              <b>{item.codigo}</b> — {item.titulo}
            </div>
          ))}

        </div>

      </div>
    </div>
  );
}
