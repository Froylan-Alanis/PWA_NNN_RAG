import pool from "../db.js";
import bcrypt from "bcrypt";

// Registrar usuario
export const crearUsuario = async (req, res) => {
  try {
    const {
      id_rol,
      id_estatus,
      nombres,
      apellido_paterno,
      apellido_materno,
      username,
      password
    } = req.body;

    const password_hash = await bcrypt.hash(password, 10);

    const [result] = await pool.query(
      `INSERT INTO usuarios 
      (id_rol, id_estatus, nombres, apellido_paterno, apellido_materno, username, password_hash)
      VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        id_rol,
        id_estatus,
        nombres,
        apellido_paterno,
        apellido_materno,
        username,
        password_hash
      ]
    );

    res.json({ ok: true, mensaje: "Usuario creado", id: result.insertId });

  } catch (error) {
    console.error(error);
    res.status(500).json({ ok: false, error });
  }
};

// Obtener usuarios (para pruebas)
export const obtenerUsuarios = async (req, res) => {
  const [rows] = await pool.query("SELECT * FROM usuarios");
  res.json(rows);
};
