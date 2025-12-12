import pool from "../db.js";
import { buscarChunksRelevantes } from "../rag/retriever.js";
import { generarDiagnosticoRAG } from "../rag/llm.js";

// Normaliza y registra síntomas estandarizados
async function procesarSintomas(pool, id_busqueda, textoSintomas) {
  const lista = textoSintomas
    .split(",")
    .map((s) => s.trim().toLowerCase()) 
    .filter((s) => s.length > 0);

  for (const sintoma of lista) {
    // 1) Verificar si ya existe
    const [existe] = await pool.query(
      `SELECT id_sintoma FROM sintomas_estandarizados WHERE LOWER(nombre) = ? LIMIT 1`,
      [sintoma]
    );

    let id_sintoma;

    if (existe.length > 0) {
      id_sintoma = existe[0].id_sintoma;
    } else {
      // 2) Insertar nuevo síntoma si no existe
      const [insertado] = await pool.query(
        `INSERT INTO sintomas_estandarizados (nombre, descripcion, categoria)
         VALUES (?, NULL, NULL)`,
        [sintoma]
      );
      id_sintoma = insertado.insertId;
    }

    // 3) Insertar relación búsqueda–síntoma
    await pool.query(
      `INSERT INTO busqueda_sintoma (id_busqueda, id_sintoma)
       VALUES (?, ?)`,
      [id_busqueda, id_sintoma]
    );
  }
}


// Helper: asegúrate de que exista un libro para cada tipo (NANDA, NIC, NOC)
async function asegurarLibro(tipo, nombrePorDefecto) {
  const [rows] = await pool.query(
    `SELECT id_libro FROM libros WHERE tipo = ? LIMIT 1`,
    [tipo]
  );

  if (rows.length > 0) return rows[0].id_libro;

  const [insert] = await pool.query(
    `INSERT INTO libros (nombre, tipo, descripcion)
     VALUES (?, ?, ?)`,
    [nombrePorDefecto, tipo, `Libro de referencia ${tipo}`]
  );

  return insert.insertId;
}

// Helper: intenta encontrar el mejor chunk para un tipo de libro
function obtenerFuentePorLibro(chunks, tipoLibro) {
  const cand =
    chunks.find((c) => c.tipo_libro === tipoLibro) ||
    chunks[0] ||
    null;

  if (!cand) {
    return { fragmento: null, pagina: null, score: null };
  }

  return {
    fragmento: cand.texto || null,
    pagina: cand.pagina || null,
    score: cand.score || null,
  };
}

export const buscarRAG = async (req, res) => {
  try {
    const { sintomas } = req.body;
    const usuarioId = req.usuarioId;

    if (!sintomas || !usuarioId) {
      return res.status(400).json({
        ok: false,
        mensaje: "Faltan datos (sintomas o usuarioId)",
      });
    }

    // ----------------------------------------------------------------------
    // 1) Crear registro en BUSQUEDAS (texto completo + usuario)
    // ----------------------------------------------------------------------
    const [insertBusqueda] = await pool.query(
      `INSERT INTO busquedas
        (id_usuario, sintomas_texto, fecha_busqueda, cantidad_resultados)
       VALUES (?, ?, NOW(), 0)`,
      [usuarioId, sintomas]
    );

    const id_busqueda = insertBusqueda.insertId;

    // ----------------------------------------------------------------------
    // 2) Normalizar síntomas → sintomas_estandarizados + busqueda_sintoma
    // ----------------------------------------------------------------------
    await procesarSintomas(pool, id_busqueda, sintomas);


    // ----------------------------------------------------------------------
    // 3) Recuperación vectorial (MySQL + embeddings)
    // ----------------------------------------------------------------------
    const chunks = await buscarChunksRelevantes(sintomas, 5);

    // ----------------------------------------------------------------------
    // 4) LLM / motor RAG → NANDA, NIC, NOC
    // ----------------------------------------------------------------------
    const respuestaLLM = await generarDiagnosticoRAG({
      sintomas,
      chunks,
    });

    const { diagnosticos, intervenciones, resultados } = respuestaLLM;

    // ----------------------------------------------------------------------
    // 5) Asegurar que existan los libros NANDA / NIC / NOC
    // ----------------------------------------------------------------------
    const idLibroNANDA = await asegurarLibro("NANDA", "Diagnósticos NANDA");
    const idLibroNIC = await asegurarLibro("NIC", "Intervenciones NIC");
    const idLibroNOC = await asegurarLibro("NOC", "Resultados NOC");

    // ----------------------------------------------------------------------
    // 6) Guardar resultados en la tabla RESULTADOS
    //    (uno por cada diagnóstico/intervención/resultado)
    // ----------------------------------------------------------------------
    let conteoResultados = 0;

    // Diagnósticos NANDA
    const fuenteNANDA = obtenerFuentePorLibro(chunks, "NANDA");
    for (const dx of diagnosticos) {
      const textoDx = dx.codigo
        ? `${dx.codigo} — ${dx.titulo}`
        : dx.titulo || dx.diagnostico || "";

      await pool.query(
        `INSERT INTO resultados
           (id_busqueda, id_libro, diagnostico, fragmento_fuente, pagina, score)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          id_busqueda,
          idLibroNANDA,
          textoDx,
          fuenteNANDA.fragmento,
          fuenteNANDA.pagina,
          fuenteNANDA.score,
        ]
      );
      conteoResultados++;
    }

    // Intervenciones NIC
    const fuenteNIC = obtenerFuentePorLibro(chunks, "NIC");
    for (const nic of intervenciones) {
      const textoNic = nic.codigo
        ? `${nic.codigo} — ${nic.titulo}`
        : nic.titulo || nic.diagnostico || "";

      await pool.query(
        `INSERT INTO resultados
           (id_busqueda, id_libro, diagnostico, fragmento_fuente, pagina, score)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          id_busqueda,
          idLibroNIC,
          textoNic,
          fuenteNIC.fragmento,
          fuenteNIC.pagina,
          fuenteNIC.score,
        ]
      );
      conteoResultados++;
    }

    // Resultados NOC
    const fuenteNOC = obtenerFuentePorLibro(chunks, "NOC");
    for (const noc of resultados) {
      const textoNoc = noc.codigo
        ? `${noc.codigo} — ${noc.titulo}`
        : noc.titulo || noc.diagnostico || "";

      await pool.query(
        `INSERT INTO resultados
           (id_busqueda, id_libro, diagnostico, fragmento_fuente, pagina, score)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          id_busqueda,
          idLibroNOC,
          textoNoc,
          fuenteNOC.fragmento,
          fuenteNOC.pagina,
          fuenteNOC.score,
        ]
      );
      conteoResultados++;
    }

    // ----------------------------------------------------------------------
    // 7) Actualizar cantidad_resultados en BUSQUEDAS
    // ----------------------------------------------------------------------
    await pool.query(
      `UPDATE busquedas
       SET cantidad_resultados = ?
       WHERE id_busqueda = ?`,
      [conteoResultados, id_busqueda]
    );

    // ----------------------------------------------------------------------
    // 8) Respuesta al frontend
    // ----------------------------------------------------------------------
    res.json({
      ok: true,
      id_busqueda,
      sintomas,
      chunks_relevantes: chunks,
      diagnosticos,
      intervenciones,
      resultados,
      explicacion_general: respuestaLLM.explicacion_general,
    });
  } catch (error) {
    console.error("ERROR EN buscarRAG:", error);
    res.status(500).json({ ok: false, error: error.message });
  }
};
