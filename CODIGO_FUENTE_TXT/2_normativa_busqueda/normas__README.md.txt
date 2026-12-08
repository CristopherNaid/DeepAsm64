// Archivo original: normas/README.md
// (copia en texto; el archivo que se edita y ejecuta es el original)

# Consulta normativa (aplicación de DeepAsm 64)

| Archivo | Qué es |
|---|---|
| `fuentes/` | PDF del Estatuto Orgánico de la UAGRM y del Reglamento General y de Debates del ICU |
| `parsear.py` | PDF → `normas.json` (361 artículos con capítulo y sección); necesita `pdftotext` |
| `vectorizar.mjs` | Texto → vector de reales (BM25), búsqueda en 4 «carriles» y reordenamiento |
| `indexar.mjs` | `normas.json` → `indice.bin` (474 pasajes × 2 308 float32, alineado a 16 bytes) + `modelo.json`; copia a `web/` |
| `consultar.mjs` | Prueba: `node consultar.mjs "pregunta"` llama al motor `../motor/consulta` (NASM, mulps/addps) |
| `eval.mjs` | 14 preguntas de prueba con el artículo esperado (acierto en los 3 primeros: 12/14) |

```bash
python3 parsear.py && node indexar.mjs
cd ../motor && make && cd ../normas
node consultar.mjs "¿Cuánto tiempo tiene un consejero para hacer uso de la palabra?"
```
