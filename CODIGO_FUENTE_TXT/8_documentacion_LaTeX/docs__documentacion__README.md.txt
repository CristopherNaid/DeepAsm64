// Archivo original: docs/documentacion/README.md
// (copia en texto; el archivo que se edita y ejecuta es el original)

# Documentación en LaTeX

- `preambulo.tex` (formato), `parte1.tex` a `parte4.tex` (contenido) y `memoria_motor.tex` (sección generada automáticamente).
- `capturas/`, `diagramas/` y `codigo/` contienen las imágenes y el código incluidos en el documento.

**Compilar en Linux/WSL:** `./compilar.sh` → genera `docs/DeepAsm64_Documentacion.pdf`.

**Compilar en Overleaf:** crear un proyecto nuevo, subir todo el contenido de esta carpeta, crear `main.tex` pegando, en orden, el contenido de `preambulo.tex`, `parte1.tex`, `parte2.tex`, `parte3.tex` y `parte4.tex`, y compilar con pdfLaTeX.

**Regenerar la sección de memoria** (si cambia `motor/nucleo.asm`), desde la raíz del repositorio:
`node docs/generar_memoria_tex.mjs docs/documentacion/memoria_motor.tex`
