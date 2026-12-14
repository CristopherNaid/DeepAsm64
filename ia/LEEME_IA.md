# IA local de DeepAsm 64: cómo se entrena

La IA **no se re-entrena** (una laptop de 8 GB no puede). Se mejora con tres piezas que sí funcionan y son medibles:

1. **Búsqueda (el motor NASM):** encuentra los artículos correctos. Es la parte que más importa.
2. **Modelo propio `deepasm-normas`:** `ia/Modelfile` fija las reglas (citar artículo, no inventar, máximo 6 líneas) y le da el mapa de capítulos del Estatuto y del Reglamento. Se crea con `ia/crear_modelo.bat`.
3. **Contexto al responder:** la página le pasa los 3 mejores artículos completos (el primero hasta 3 000 caracteres), con su capítulo y sección.

Archivos:
- `mapa_normativo.md`: título > capítulo > sección > rango de artículos (para leer).
- `dataset_entrenamiento.jsonl`: 837 pares pregunta-respuesta generados de los artículos reales ("¿Qué dice el artículo N?", "¿En qué capítulo está…?"). Sirven para probar o, más adelante, para un ajuste fino (LoRA) en una PC con GPU.
- `generar_ia.py`: regenera todo si cambia `normas/normas.json`.
- `PROMPT_CHAT_ENTRENAMIENTO.md`: texto para un chat aparte que pone a prueba y mejora la IA.

Probar: `ollama run deepasm-normas` y pegar un artículo + una pregunta.
