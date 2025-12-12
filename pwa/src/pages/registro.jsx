import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles.css";
import { alertaError, alertaOk} from "../utils/alert";
import { API_BASE } from "../api";

export default function Registro() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    nombres: "",
    apellido_paterno: "",
    apellido_materno: "",
    username: "",
    password: "",
  });

  const onChange = (e) =>
    setForm((s) => ({ ...s, [e.target.name]: e.target.value }));

  const registrar = async () => {
    if (!form.nombres?.trim() || !form.username?.trim() || !form.password?.trim()) {
      alertaError("Nombres, usuario y contraseña son obligatorios.");
      return;
    }

    try {
      const payload = {
        ...form,
        id_estatus: 1, // <-- se envía desde el formulario
        id_rol: 2      // <-- se envía desde el formulario
      };

      const res = await fetch(`${API_BASE}/api/usuarios`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      let data = {};
      try { data = await res.json(); } catch {}

      if (!res.ok || !data.ok) {
        alertaError(data?.mensaje || "No se pudo registrar el usuario");
        return;
      }

      alertaOk("Usuario registrado correctamente");
      navigate("/");
    } catch (err) {
      console.error(err);
      alertaError("Error en el servidor");
    }
  };

  return (
    <div className="app-bg">
      <div className="login-card">
        <h2 className="title-center">Registrar nuevo usuario</h2>

        <label>Nombres</label>
        <input
          className="input-box"
          name="nombres"
          value={form.nombres}
          onChange={onChange}
        />

        <label>Apellido paterno</label>
        <input
          className="input-box"
          name="apellido_paterno"
          value={form.apellido_paterno}
          onChange={onChange}
        />

        <label>Apellido materno</label>
        <input
          className="input-box"
          name="apellido_materno"
          value={form.apellido_materno}
          onChange={onChange}
        />

        <label>Usuario</label>
        <input
          className="input-box"
          name="username"
          value={form.username}
          onChange={onChange}
        />

        <label>Contraseña</label>
        <input
          type="password"
          className="input-box"
          name="password"
          value={form.password}
          onChange={onChange}
        />

        <div className="btn" onClick={registrar}>Registrar</div>
        <div
          className="btn"
          style={{ background: "#546e7a" }}
          onClick={() => navigate("/")}
        >
          Cancelar
        </div>
      </div>
    </div>
  );
}