# Guion del video: DeepAsm 64 (Proyecto N.º 123) — versión corta, enfocada en la aplicación

Duración: unos 3 minutos y medio. Teoría recortada (30 segundos); el resto es la aplicación.
A la izquierda va lo que se ve; a la derecha, lo que dices. Di lo mismo con tus palabras si te sale más natural.

---

## Escena 1 · Portada (0:00 – 0:15)
**Pantalla:** Logo, "Proyecto N.º 123", registros que se encienden.

**Dices:**
Hola. Somos el equipo del Proyecto 123, y esto es DeepAsm 64: una inteligencia artificial escrita en ensamblador. (pausa) Hoy te mostramos para qué la usamos.

## Escena 2 · La teoría en 30 segundos (0:15 – 0:45)
**Pantalla:** Una neurona (X, peso W, sesgo B, salida Y) y debajo los bits de un registro XMM con colores.

**Dices:**
En resumen: una neurona artificial aprende un peso y un sesgo, y todo ese cálculo lo hace el procesador con instrucciones en ensamblador, sobre números en formato IEEE 754. Lo medimos con el contador de ciclos del procesador. (pausa) Ese mismo motor, rápido y exacto, es el que usamos para algo real.

## Escena 3 · La aplicación (0:45 – 1:10)
**Pantalla:** Pestaña "Estatuto y Reglamento". Aparece "361 artículos".

**Dices:**
La aplicación es una consulta del Estatuto Orgánico de la universidad y del Reglamento de Debates del Consejo Universitario: 361 artículos. (pausa) En lugar de buscar en un PDF de cientos de páginas, haces una pregunta y el sistema te lleva al artículo.

## Escena 4 · Ejemplo 1: artículo directo (1:10 – 1:35)
**Pantalla:** Se escribe "Artículo 1 del Estatuto". Sale el artículo, con su capítulo y el botón "Copiar artículo completo".

**Dices:**
Ejemplo uno. Si sabes el número, escribes "artículo 1 del Estatuto" y aparece al instante, con su capítulo y su sección. Con un clic lo copias completo para tu trabajo.

## Escena 5 · Ejemplo 2: una pregunta (1:35 – 2:05)
**Pantalla:** Se escribe "¿Cuánto tiempo tiene un consejero para hacer uso de la palabra?". Sale el Reglamento, Art. 51, con subrayado y frase en amarillo.

**Dices:**
Ejemplo dos. Si no sabes dónde está, preguntas con tus palabras: "¿cuánto tiempo tiene un consejero para hablar?". El motor encuentra el artículo 51 del Reglamento, completo, con tus palabras subrayadas y la frase que responde en amarillo: cinco minutos, y diez en la etapa en grande.

## Escena 6 · Ejemplo 3: explorar por capítulo (2:05 – 2:30)
**Pantalla:** Pregunta "¿Quiénes conforman el ICU?" → Estatuto, Art. 25. Luego se abre "Explorar por capítulo" y se ve el capítulo tercero.

**Dices:**
Ejemplo tres. Preguntas "¿quiénes conforman el ICU?" y sale el artículo 25 del Estatuto. Y si quieres ver lo que hay alrededor, exploras por capítulo y abres los artículos vecinos.

## Escena 7 · Motor versus inteligencia artificial (2:30 – 3:20)
**Pantalla:** Pantalla dividida. Izquierda: "MOTOR" (ensamblador, SIMD). Derecha: "IA LOCAL" (Ollama). Debajo de cada una aparece lo que hace.

**Dices:**
Ahora lo importante: el motor y la inteligencia artificial hacen trabajos distintos.

El motor, el nuestro, en ensamblador, busca. Compara tu pregunta con todos los artículos con instrucciones SIMD, en alrededor de un millón de ciclos. Es rapidísimo, siempre da el mismo resultado, y te muestra el texto original del artículo: no puede inventar nada.

La inteligencia artificial local, con Ollama, redacta. Toma los artículos que encontró el motor y te los explica en palabras sencillas, citando el artículo. Es más lenta y puede equivocarse, por eso solo le dejamos usar lo que el motor encontró.

(pausa) El motor encuentra; la IA explica. Juntos, la respuesta es rápida, y además verificable.

## Escena 8 · Cierre (3:20 – 3:35)
**Pantalla:** Código QR del repositorio, logo, equipo.

**Dices:**
Eso es DeepAsm 64: un motor en ensamblador que busca, y una inteligencia artificial que explica. Gracias por ver. Proyecto 123.

---

### Datos para no equivocarte
- 361 artículos: 246 del Estatuto y 115 del Reglamento.
- Un millón de ciclos por consulta es una cifra aproximada.
- Ejemplo 2: Reglamento, Art. 51 (5 minutos; 10 en la etapa en grande).
- Ejemplo 3: Estatuto, Art. 25.
- No digas tiempos exactos de la IA: depende de la computadora.

### Cuando termines de grabar
Pásame el audio (.mp3, .m4a o .wav). Lo corto, quito silencios y ruido, lo pongo sobre las escenas con las animaciones y te entrego el MP4.
