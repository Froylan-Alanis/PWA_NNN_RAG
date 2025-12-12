import { ChromaClient } from "chromadb";

export const chroma = new ChromaClient({
  path: "./chroma",      // 🟩 Carpetita donde guardará los vectores
  auth: false,           // 🟩 No requiere autenticación
  local: true            // 🟩 Modo local (sin servidor HTTP)
});

export async function getCollection(name = "nnn_rag") {
  const collection = await chroma.getOrCreateCollection({
    name,
    metadata: { source: "NNN libros" }
  });

  return collection;
}
