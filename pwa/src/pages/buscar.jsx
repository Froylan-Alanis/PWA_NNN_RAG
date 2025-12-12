import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { authHeaders } from "../api/authHeaders";
import "../styles.css";
import { API_BASE } from "../api";
import { alertaError, alertaOk} from "../utils/alert";

export default function Buscar() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("usuario"));
  const [sintomas, setSintomas] = useState("");
  const [loading, setLoading] = useState(false);
  const [resultados, setResultados] = useState(null);

  const logout = () => {
    localStorage.removeItem("usuario");
    localStorage.removeItem("token");
    navigate("/");
  };

  const buscar = async () => {
    if (!sintomas.trim()) {
      alertaError("escribe uno o más síntomas antes de buscar.");
      return;
    }

    setLoading(true);

    const res = await fetch(`${API_BASE}/api/rag/buscar`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify({
        sintomas,
        usuarioId: user.id   // ← LA CLAVE DEL ERROR
      })
    });

    const data = await res.json();
    setResultados(data);
    setLoading(false);
  };

  const SpinnerOverlay = () => (
    <div className="spinner-overlay">
      <div className="spinner"></div>
      <p className="loading-msg">Procesando búsqueda…</p>
    </div>
  );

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

        <div className="search-layout">

          {/* Panel izquierdo: Formulario */}
          <div className="search-panel">
            <h1 className="title-left">BÚSQUEDA DE SÍNTOMAS</h1>

            <label>SÍNTOMAS</label>
            <textarea
              className="textarea-box"
              rows="6"
              placeholder="Ejemplo: dolor abdominal, fiebre, náuseas..."
              value={sintomas}
              onChange={e => setSintomas(e.target.value)}
            />

            <div className="btn" onClick={buscar}>BUSCAR</div>
          </div>

          {/* Panel derecho: Resultados */}
          <div className="result-panel">

            {!resultados && (
              <div className="placeholder-text">
                Escribe síntomas y presiona BUSCAR para ver resultados.
              </div>
            )}

            {resultados && (
              <>
                <h2 className="result-title">RESULTADOS</h2>

                <h3>Diagnósticos NANDA</h3>
                {resultados.diagnosticos?.map((item, i) => (
                  <div className="card" key={i}>
                    <div>
                      <b>{item.codigo}</b> — {item.titulo}
                    </div>
                    {item.justificacion && (
                      <div className="justificacion">
                        {item.justificacion}
                      </div>
                    )}
                  </div>
                ))}

                <h3>Intervenciones NIC</h3>
                {resultados.intervenciones?.map((item, i) => (
                  <div className="card" key={i}>
                    <div>
                      <b>{item.codigo}</b> — {item.titulo}
                    </div>
                    {item.justificacion && (
                      <div className="justificacion">
                        {item.justificacion}
                      </div>
                    )}
                  </div>
                ))}


                <h3>Resultados NOC</h3>
                {resultados.resultados?.map((item, i) => (
                  <div className="card" key={i}>
                    <div>
                      <b>{item.codigo}</b> — {item.titulo}
                    </div>
                    {item.criterios && (
                      <div className="criterios">
                        {item.criterios}
                      </div>
                    )}
                  </div>
                ))}
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
