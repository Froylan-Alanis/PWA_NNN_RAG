import pool from "../db.js";

// Middleware de sesión: exige x-auth-token y expone req.usuarioId
export async function validarSesion(req, res, next) {
  try {
    const token = req.headers["x-auth-token"];
    if (!token) {
      return res.status(401).json({ ok: false, code: "NO_TOKEN", mensaje: "Falta x-auth-token" });
    }

    // Busca sesión activa y usuario asociado
    const [rows] = await pool.query(
      `SELECT s.id_sesion, s.id_usuario, s.activo
         FROM sesiones s
        WHERE s.token = ? AND s.activo = 1
        LIMIT 1`,
      [token]
    );

    if (!rows.length) {
      return res.status(401).json({ ok: false, code: "INVALID_SESSION", mensaje: "Sesión inválida o inactiva" });
    }

    // Marca última actividad (sin cambiar funcionalidad existente)
    const idSesion = rows[0].id_sesion;
    await pool.query(
      "UPDATE sesiones SET ultima_actividad = CURRENT_TIMESTAMP WHERE id_sesion = ?",
      [idSesion]
    );

    // Expone el id del usuario para usar en controladores
    req.usuarioId = Number(rows[0].id_usuario);
    return next();
  } catch (err) {
    console.error("[validarSesion]", err);
    return res.status(500).json({ ok: false, code: "SESSION_MW_ERROR", mensaje: "Error validando sesión" });
  }
}
