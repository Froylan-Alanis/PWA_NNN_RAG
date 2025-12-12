import { cargarLibro, chunkTexto } from "./chunking.js";
import { embedText } from "./embeddings.js";
import pool from "../db.js"; // conexión MySQL correcta

/**
 * Obtiene (o crea) el id_libro en la tabla 'libros'
 */
async function obtenerIdLibro(nombreLibro) {
  const tipo = nombreLibro.toUpperCase(); // "NANDA", "NIC", "NOC"

  const [rows] = await pool.query(
    `SELECT id_libro FROM libros WHERE tipo = ? LIMIT 1`,
    [tipo]
  );

  if (rows.length > 0) return rows[0].id_libro;

  // Si no existe, lo creamos
  const [insert] = await pool.query(
    `INSERT INTO libros (nombre, tipo, descripcion)
     VALUES (?, ?, ?)`,
    [
      `Libro ${tipo}`,
      tipo,
      `Libro indexado automáticamente (${tipo})`
    ]
  );

  return insert.insertId;
}

async function indexarLibro(nombreLibro) {
  const tipoLibro = nombreLibro.toUpperCase(); // ← NANDA, NIC, NOC
  console.log(`\n📘 Indexando libro: ${tipoLibro}`);

  // 1. Obtener el id_libro para relacionar embeddings
  const id_libro = await obtenerIdLibro(tipoLibro);

  // 2. Cargar el TXT del libro
  const texto = cargarLibro(nombreLibro);
  const chunks = chunkTexto(texto, 1200, 200);

  console.log(`→ Total chunks: ${chunks.length}`);

  // 3. Insertar cada chunk con su embedding
  for (let i = 0; i < chunks.length; i++) {
    const chunk = chunks[i];
    const embedding = await embedText(chunk);

    await pool.query(
      `INSERT INTO embeddings (libro, id_libro, chunk_id, texto, embedding)
       VALUES (?, ?, ?, ?, ?)`,
      [
        tipoLibro,          // "NANDA"
        id_libro,           // FK real
        i,                  // índice del chunk
        chunk,              // texto del chunk
        JSON.stringify(embedding)
      ]
    );

    if (i % 20 === 0) {
      console.log(`   Guardado chunk ${i}/${chunks.length}`);
    }
  }

  console.log(`✔ Libro ${tipoLibro} indexado en MySQL.`);
}

async function main() {
  await indexarLibro("nanda");
  await indexarLibro("nic");
  await indexarLibro("noc");
  console.log("\n🎉 Indexación completa.");
}

main();
