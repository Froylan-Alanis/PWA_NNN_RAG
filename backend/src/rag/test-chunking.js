import { cargarLibro, chunkTexto } from "./chunking.js";

console.log("=== Probando chunking en NANDA ===");

const texto = cargarLibro("nanda");

const chunks = chunkTexto(texto, 1200, 200);

console.log("Total de chunks generados:", chunks.length);
console.log("Primer chunk:\n");
console.log(chunks[0]);
console.log("\n---\nÚltimo chunk:\n");
console.log(chunks[chunks.length - 1]);
