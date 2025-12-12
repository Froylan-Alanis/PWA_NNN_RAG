import { pipeline } from "@xenova/transformers";

globalThis.__embedder = globalThis.__embedder || null;

export async function getEmbeddingModel() {
  if (!globalThis.__embedder) {
    console.log("🔵 Cargando modelo all-MiniLM-L6-v2...");
    globalThis.__embedder = await pipeline(
      "feature-extraction",
      "Xenova/all-MiniLM-L6-v2"
    );
    console.log("✅ Modelo cargado.");
  }
  return globalThis.__embedder;
}

export async function embedText(text) {
  if (!text || text.trim().length === 0) {
    return Array(384).fill(0);
  }

  const cleaned = text.length > 1000 ? text.slice(0, 1000) : text;
  const model = await getEmbeddingModel();
  const output = await model(cleaned, { pooling: "mean", normalize: true });

  return Array.from(output.data);
}
