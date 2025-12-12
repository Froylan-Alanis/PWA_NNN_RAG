export function cosineSimilarity(vecA, vecB) {
  // Validación de longitud
  if (!vecA || !vecB || vecA.length !== vecB.length) {
    return 0; // similitud nula si hay error
  }

  let dot = 0.0;
  let normA = 0.0;
  let normB = 0.0;

  for (let i = 0; i < vecA.length; i++) {
    const a = vecA[i];
    const b = vecB[i];

    dot += a * b;
    normA += a * a;
    normB += b * b;
  }

  // Evitar divisiones entre cero
  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  if (denom === 0) return 0;

  return dot / denom;
}
