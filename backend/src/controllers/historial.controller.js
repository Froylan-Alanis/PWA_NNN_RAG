import pool from "../db.js";

export const obtenerHistorial = async (req, res) => {
  try {
    const { id_usuario } = req.params;
    const usuarioSesion = req.usuarioId;

    if (!id_usuario) {
      return res.status(400).json({
        ok: false,
        mensaje: "Falta id_usuario en la petición",
      });
    }

    // Evitar que consulte el historial de otro usuario
    if (parseInt(id_usuario, 10) !== usuarioSesion) {
      return res.status(403).json({
        ok: false,
        mensaje: "No tienes permisos para ver el historial de otro usuario",
      });
    }

    const [rows] = await pool.query(
      `
      SELECT 
        id_busqueda,
        sintomas_texto,
        fecha_busqueda,
        cantidad_resultados
      FROM busquedas
      WHERE id_usuario = ?
      ORDER BY fecha_busqueda DESC
      `,
      [usuarioSesion]
    );

    res.json({ ok: true, historial: rows });
  } catch (error) {
    console.error("ERROR EN obtenerHistorial:", error);
    res.status(500).json({ ok: false, error: error.message });
  }
};

// GET /api/historial/detalle/:id_busqueda
export const obtenerDetalleBusqueda = async (req, res) => {
  try {
    const { id } = req.params;

    // --- Verificación previa de propiedad (AGREGADO, sin tocar tus consultas) ---
    const [[own]] = await pool.query(
      `SELECT id_usuario FROM busquedas WHERE id_busqueda = ? LIMIT 1`,
      [id]
    );
    if (!own) {
      return res.status(404).json({ ok: false, mensaje: "Búsqueda no encontrada" });
    }
    if (Number(own.id_usuario) !== Number(req.usuarioId)) {
      return res.status(403).json({ ok: false, mensaje: "No autorizado" });
    }
    // ---------------------------------------------------------------------------

    // 1) Obtener datos generales (consulta ORIGINAL)
    const [[info]] = await pool.query(
      `SELECT id_busqueda, sintomas_texto, fecha_busqueda 
       FROM busquedas WHERE id_busqueda = ?`,
      [id]
    );

    if (!info) {
      return res.status(404).json({ ok: false, mensaje: "Búsqueda no encontrada" });
    }

    // 2) Obtener resultados (consulta ORIGINAL)
    const [rows] = await pool.query(
      `SELECT 
          r.id_resultado,
          r.diagnostico AS texto,
          l.tipo AS libro
       FROM resultados r
       INNER JOIN libros l ON l.id_libro = r.id_libro
       WHERE r.id_busqueda = ?
       ORDER BY r.id_resultado ASC`,
      [id]
    );

    // 3) Convertir a estructura NANDA / NIC / NOC (lógica ORIGINAL)
    const diagnosticos = [];
    const intervenciones = [];
    const resultados = [];

    for (const r of rows) {
      const partes = r.texto.split("—");
      const codigo = partes[0]?.trim() || "";
      const titulo = partes[1]?.trim() || "";

      if (r.libro === "NANDA") diagnosticos.push({ codigo, titulo });
      if (r.libro === "NIC") intervenciones.push({ codigo, titulo });
      if (r.libro === "NOC") resultados.push({ codigo, titulo });
    }

    res.json({
      ok: true,
      info,
      diagnosticos,
      intervenciones,
      resultados
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, error: err.message });
  }
};
