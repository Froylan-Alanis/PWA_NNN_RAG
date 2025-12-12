import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles.css";
import { alertaError, alertaOk} from "../utils/alert";
import { API_BASE } from "../api";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const login = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      let data = {};
      try { data = await res.json(); } catch {}

      if (!res.ok || !data.ok) {
        alertaError(data.mensaje || "Error en login");
        return;
      }

      localStorage.setItem(
        "usuario",
        JSON.stringify({
          id: data.usuario.id,
          nombre: data.usuario.nombre,
          rol: data.usuario.rol,
        })
      );
      localStorage.setItem("token", data.usuario.token);
      navigate("/home");
    } catch (e) {
      console.error(e);
      alertaError("Error en login");
    }
  };

  return (
    <div className="app-bg">
      <div className="login-card">
        <h1 className="title-center">
          SISTEMA DE SERVICIO DEL<br />SECTOR SALUD
        </h1>

        <div className="input-wrapper">
          <label>USUARIO</label>
          <input
            type="text"
            className="input-box"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Ingrese su usuario"
          />
        </div>

        <div className="input-wrapper">
          <label>CONTRASEÑA</label>
          <input
            type="password"
            className="input-box"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Ingrese su contraseña"
          />
        </div>

        <div className="button-wrapper">
          <div className="btn" onClick={login}>INICIAR SESIÓN</div>
          <div
            className="btn" onClick={() => navigate("/registro")}>
            REGISTRAR NUEVO USUARIO
          </div>
        </div>
      </div>
    </div>
  );
}
