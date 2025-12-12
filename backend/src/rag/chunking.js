import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

/**
 * Limpieza ligera final del texto
 */
function limpiarTextoFinal(texto) {
  return texto
    .replace(/\r/g, " ")
    .replace(/\n+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Divide un texto en chunks con overlap.
 * Máximo recomendado: 1000 - 1200 para MiniLM.
 */
export function chunkTexto(texto, maxLen = 1200, overlap = 200) {
  texto = limpiarTextoFinal(texto);

  const chunks = [];
  let start = 0;

  while (start < texto.length) {
    let end = Math.min(start + maxLen, texto.length);
    chunks.push(texto.slice(start, end));
    start += maxLen - overlap;
  }

  return chunks;
}

/**
 * Cargar archivo .txt desde backend/data/
 */
export function cargarLibro(nombre) {
  const __filename = fileURLToPath(import.meta.url);
  const __dirname = path.dirname(__filename);

  const ruta = path.resolve(__dirname, "../../data", `${nombre}.txt`);

  if (!fs.existsSync(ruta)) {
    throw new Error(`No existe el archivo en data/: ${ruta}`);
  }

  const contenido = fs.readFileSync(ruta, "utf8");

  console.log(`✔ ${nombre}.txt cargado (${contenido.length} caracteres)`);

  return contenido;
}
