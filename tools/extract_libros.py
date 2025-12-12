import PyPDF2
import re
import os

LIBROS = [
    {
        "nombre": "NANDA",
        "pdf": "backend/pdfs/nanda.pdf",
        "txt": "backend/data/nanda.txt",
    },
    {
        "nombre": "NIC",
        "pdf": "backend/pdfs/nic.pdf",
        "txt": "backend/data/nic.txt",
    },
    {
        "nombre": "NOC",
        "pdf": "backend/pdfs/noc.pdf",
        "txt": "backend/data/noc.txt",
    },
]

def limpiar_texto(texto: str) -> str:
    if not texto:
        return ""
    # Pasar saltos de línea a espacios
    texto = texto.replace("\r", " ").replace("\n", " ")
    # Quitar espacios repetidos
    texto = re.sub(r"\s{2,}", " ", texto)
    # Quitar números sueltos (muy típicos de páginas)
    texto = re.sub(r"\b\d{1,4}\b", " ", texto)
    # Quitar caracteres raros dejando letras, números y signos básicos
    texto = re.sub(r"[^a-zA-Z0-9áéíóúÁÉÍÓÚñÑ.,;:()/%\- ]", " ", texto)
    # Espacios finales
    return texto.strip()

def procesar_libro(config):
    nombre = config["nombre"]
    ruta_pdf = config["pdf"]
    ruta_txt = config["txt"]

    if not os.path.exists(ruta_pdf):
        print(f"❌ No se encontró el PDF de {nombre}: {ruta_pdf}")
        return

    print(f"\n📘 Procesando libro {nombre}")
    print(f"   PDF: {ruta_pdf}")

    with open(ruta_pdf, "rb") as f:
        reader = PyPDF2.PdfReader(f)
        num_paginas = len(reader.pages)
        print(f"   Páginas detectadas: {num_paginas}")

        texto_final = ""

        for i in range(num_paginas):
            print(f"   - Página {i+1}/{num_paginas}", end="\r")
            page = reader.pages[i]
            raw = page.extract_text() or ""
            limpio = limpiar_texto(raw)
            if limpio:
                texto_final += limpio + "\n"

    os.makedirs(os.path.dirname(ruta_txt), exist_ok=True)
    with open(ruta_txt, "w", encoding="utf-8") as out:
        out.write(texto_final)

    print(f"\n✔ Texto de {nombre} guardado en: {ruta_txt}")

def main():
    for libro in LIBROS:
        procesar_libro(libro)

if __name__ == "__main__":
    main()
