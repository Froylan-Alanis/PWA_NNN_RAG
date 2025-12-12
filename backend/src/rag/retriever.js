import pool from "../db.js";
import { embedText } from "./embeddings.js";
import { cosineSimilarity } from "./similitud.js";

/**
 * Recupera chunks relevantes ordenados por similitud coseno
 * Ahora incluye id_libro, libro.tipo y chunk_id, texto, score.
 */
export async function buscarChunksRelevantes(consulta, topK = 5) {
  // 1. Generar embedding de la consulta
  const queryEmbedding = await embedText(consulta);

  // 2. Obtener TODOS los embeddings + su libro desde MySQL
  const [rows] = await pool.query(`
    SELECT 
      e.id_embedding,
      e.id_libro,
      e.libro AS tipo_libro,
      e.chunk_id,
      e.texto,
      e.embedding
    FROM embeddings e
  `);

  const resultados = [];

  // 3. Calcular similitud para cada embedding
  for (const row of rows) {
    const chunkEmbedding = JSON.parse(row.embedding);
    const score = cosineSimilarity(queryEmbedding, chunkEmbedding);

    resultados.push({
      id_embedding: row.id_embedding,
      id_libro: row.id_libro,         // FK real
      tipo_libro: row.tipo_libro,     // NANDA / NIC / NOC
      chunk_id: row.chunk_id,
      texto: row.texto,
      score
    });
  }

  // 4. Ordenar descendentemente
  resultados.sort((a, b) => b.score - a.score);

  // 5. Regresar solo los K más relevantes
  return resultados.slice(0, topK);
}
