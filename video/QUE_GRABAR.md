# Qué grabar para el video (grabación de pantalla)

Graba la pantalla con la barra de juegos de Windows (Win + Alt + R) o con OBS. Resolución 1920×1080, página al 100 % de zoom, modo claro.
Antes: abre Ollama con `presentacion\iniciar_tutor_ia.bat` (así la IA responde) y cierra otras ventanas y notificaciones.
Cada toma dura de 10 a 30 segundos. Si te equivocas, deja 2 segundos de silencio y repite: yo corto la parte mala.

## Tomas de pantalla (en este orden)

| N.º | Qué grabar | Escena del guion |
|---|---|---|
| 1 | Página web, pestaña **Entrenar**: pulsa entrenar y deja que baje el error (la gráfica y el peso W). | 2 |
| 2 | Pestaña **IEEE 754**: un número con los bits en colores. | 2 |
| 3 | Pestaña **Estatuto y Reglamento**, vacía, con el cursor sobre la caja de pregunta. | 3 |
| 4 | Escribe **«Artículo 1 del Estatuto»** y pulsa Consultar. Deja ver el artículo completo; pulsa **Copiar artículo completo** (sale «¡Copiado!»). | 4 |
| 5 | Escribe **«¿Cuánto tiempo tiene un consejero para hacer uso de la palabra?»**. Deja ver las palabras subrayadas, la frase en amarillo y la respuesta de la IA. Baja despacio para mostrar el panel «Motor vs. IA». | 5 y 7 |
| 6 | Escribe **«¿Quiénes conforman el ICU?»** (Estatuto, Art. 25). Luego abre **Explorar por capítulo**, elige el Capítulo Tercero y abre un artículo vecino. | 6 |
| 7 | Panel **Monitor de consultas**: consultas, ciclos y artículos más consultados. | 7 |
| 8 | Terminal en WSL, carpeta `normas`: `node consultar.mjs "¿Quiénes conforman el ICU?"`. Se ve «Motor NASM: … ciclos» y el artículo con colores. | 7 |
| 9 | Editor (Notepad++) con `motor\consulta.asm`, bajando hasta las líneas `mulps` y `addps` (5 segundos quietas). | 7 |
| 10 | La página en tu **celular** (si tienes la web desplegada): una consulta corta. | 8 |

## Audio
- Graba el guion en un lugar silencioso, con el micrófono a un palmo, sin música.
- Un solo archivo de audio con todo el guion (no hace falta partirlo por escenas).

## Qué me pasas
1. Las grabaciones de pantalla (.mp4) con el número en el nombre: `01_entrenar.mp4`, `02_ieee.mp4`, etc.
2. El audio (.m4a, .mp3 o .wav).
