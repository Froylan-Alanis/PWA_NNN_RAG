// backend/src/controllers/auth.controller.js
import { db } from "../db.js";
import bcrypt from "bcrypt";

export const login = async (req, res) => {
  try {
    const { username, password } = req.body;

    const [rows] = await db.query(
      "SELECT * FROM usuarios WHERE username = ?",
      [username]
    );

    if (rows.length === 0) {
      return res.status(400).json({ ok: false, mensaje: "Usuario no encontrado" });
    }

    const usuario = rows[0];

    const esValido = await bcrypt.compare(password, usuario.password_hash);
    if (!esValido) {
      return res.status(400).json({ ok: false, mensaje: "Contraseña incorrecta" });
    }

    if (usuario.id_estatus !== 1) {
      return res.status(403).json({ ok: false, mensaje: "Usuario inactivo" });
    }

    // 1) invalidar sesiones previas
    await db.query(
      "UPDATE sesiones SET activo = 0 WHERE id_usuario = ?",
      [usuario.id_usuario]
    );

    // 2) crear token sencillo (puedes cambiarlo luego por JWT si quieres)
    const token = `${Date.now()}_${usuario.id_usuario}_${Math.random()
      .toString(36)
      .slice(2)}`;

    // 3) registrar nueva sesión
    await db.query(
      `INSERT INTO sesiones (id_usuario, token) VALUES (?, ?)`,
      [usuario.id_usuario, token]
    );

    // 🔹 4) devolver token al frontend
    res.json({
      ok: true,
      mensaje: "Login exitoso",
      usuario: {
        id: usuario.id_usuario,
        nombre: usuario.nombres,
        rol: usuario.id_rol,
        token,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ ok: false, error });
  }
};
