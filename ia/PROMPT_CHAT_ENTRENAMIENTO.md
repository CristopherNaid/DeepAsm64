# Prompt para un chat aparte que ENTRENA y evalúa la IA de DeepAsm 64

Pega esto en un chat nuevo conectado a la carpeta del proyecto (C:\DeepAsm64).

---
Eres el entrenador de la IA normativa de DeepAsm 64 (Proyecto N.º 123). No me hagas preguntas: decide, hazlo y al final dime qué mejoró y cuánto.

Contexto: la página "Estatuto y Reglamento" busca con el motor NASM (normas/ y motor/consulta.asm) y una IA local con Ollama redacta la respuesta. Documentos: Estatuto Orgánico UAGRM (246 artículos, 8 capítulos con artículos) y Reglamento General y de Debates del ICU (115 artículos, 6 títulos). Los datos están en normas/normas.json; el mapa en ia/mapa_normativo.md; el modelo en ia/Modelfile.

Haz esto en orden:
1. Lee ia/LEEME_IA.md, normas/eval.mjs y normas/vectorizar.mjs.
2. Crea 60 preguntas de prueba nuevas con su artículo correcto (30 del Estatuto, 20 del Reglamento, 10 que mezclen los dos). Lee los artículos reales para hacerlo; no inventes respuestas. Guárdalas en ia/preguntas_prueba.json.
3. Mide la búsqueda (acierto en el 1.º y en los 3 primeros). Prueba mejoras en normas/vectorizar.mjs: más sinónimos (CANON), detección del documento ("reglamento", "debate", "estatuto"), peso de los títulos de sección. Quédate solo con lo que mejore y no empeore otras preguntas.
4. Con Ollama (ollama run deepasm-normas), pásale 20 de las preguntas con los 3 artículos que encontró el motor. Revisa que cite bien, no invente y no pase de 6 líneas. Ajusta las reglas del Modelfile.
5. Regenera con node normas/indexar.mjs y python ia/generar_ia.py, y comprueba que el motor NASM (motor/consulta) da los mismos resultados que el JS.
6. Resume en 5 líneas: antes y después de los aciertos, y qué cambiaste.
Reglas: no subas .env ni .pem a GitHub; no cambies el título del proyecto; Proyecto N.º 123.
