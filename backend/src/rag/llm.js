import OpenAI from "openai";

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

/**
 * chunks: arreglo de objetos { id_libro, tipo_libro, chunk_id, texto, score }
 */
export async function generarDiagnosticoRAG({ sintomas, chunks }) {
  if (!process.env.OPENAI_API_KEY) {
    // Modo “solo recuperación” si no hay API key
    return {
      modo: "sin_llm",
      sintomas,
      mensaje:
        "No hay OPENAI_API_KEY configurada. Solo se devuelven los chunks.",
      diagnosticos: [],
      intervenciones: [],
      resultados: [],
      explicacion_general: null,
    };
  }

  const contexto = chunks
    .map((c, i) => {
      const tipo =
        (c.tipo_libro || c.libro || "DESCONOCIDO").toString().toUpperCase();
      const scoreStr =
        typeof c.score === "number" ? c.score.toFixed(3) : "N/A";

      return `[#${i + 1}] Libro: ${tipo} | Score: ${scoreStr}\n${c.texto}`;
    })
    .join("\n\n-----------------------------\n\n");

  const prompt = `
Eres un asistente clínico de enfermería que trabaja SOLO con la información de los libros NANDA, NIC y NOC.

El usuario describe síntomas de un paciente. Con base en el CONTEXTO proporcionado (fragmentos de los libros), debes:

1. Proponer diagnósticos NANDA (si es posible).
2. Sugerir intervenciones NIC relacionadas.
3. Sugerir resultados NOC esperados.
4. No inventar información fuera de los libros.
5. Responder en JSON válido.

SÍNTOMAS DEL PACIENTE:
"${sintomas}"

CONTEXTO (FRAGMENTOS DE LOS LIBROS):
${contexto}

RESPONDE ESTRICTAMENTE EN ESTE FORMATO JSON:

{
  "diagnosticos": [
    {
      "libro": "NANDA",
      "codigo": "XXXX",
      "titulo": "Texto del diagnóstico",
      "justificacion": "Por qué se sugiere este diagnóstico según el contexto"
    }
  ],
  "intervenciones": [
    {
      "libro": "NIC",
      "codigo": "XXXX",
      "titulo": "Texto de la intervención",
      "justificacion": "Por qué se recomienda esta intervención"
    }
  ],
  "resultados": [
    {
      "libro": "NOC",
      "codigo": "XXXX",
      "titulo": "Texto del resultado",
      "criterios": "Cómo se evalúa el resultado"
    }
  ],
  "explicacion_general": "Resumen breve para el personal de enfermería"
}
`;

  const response = await client.responses.create({
    model: "gpt-4.1-mini",
    input: prompt,
  });

  const raw = response.output[0].content[0].text;

  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch (e) {
    parsed = {
      diagnosticos: [],
      intervenciones: [],
      resultados: [],
      explicacion_general:
        "No se pudo parsear el JSON devuelto por el modelo. Revisar salida bruta.",
      salida_cruda: raw,
    };
  }

  return {
    modo: "llm",
    sintomas,
    ...parsed,
  };
}
