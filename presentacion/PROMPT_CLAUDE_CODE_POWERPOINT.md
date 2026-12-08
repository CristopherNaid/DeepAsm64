# Instrucciones para Claude Code: PowerPoint profesional de DeepAsm 64 (Proyecto N.º 123)

Copia todo este archivo como primer mensaje en el chat de Claude Code que controla la computadora.

---

Trabaja en la carpeta del proyecto `C:\DeepAsm64` (repositorio https://github.com/CristopherNaid/DeepAsm64).
No me hagas preguntas: toma las decisiones razonables y avísame al final qué hiciste.

## Objetivo
Crear **`presentacion/DeepAsm64_Feria_Proyecto123.pptx`**: una presentación de PowerPoint profesional, en
español, de **16 diapositivas**, con **transiciones y animaciones de PowerPoint** (entrada de títulos,
apariciones por clic, trazos en los diagramas) y **notas del orador** en cada diapositiva. Debe poder
exponerse en 8–10 minutos en la Feria Facultativa FICCT 2-2026.

## Datos fijos (no cambiar)
- Título: **DeepAsm 64** — «Motor de inteligencia artificial en ensamblador x86-64 SIMD para la visualización del aprendizaje a nivel de bits, registros y formato IEEE 754».
- **Proyecto N.º 123** · Materia: Programación Ensamblador (INF-221) · FICCT – UAGRM · Santa Cruz de la Sierra, 2026.
- Tutor: MSc. Ing. Valentín Guzmán Flores.
- Equipo y roles: Carballo Lopez Cristopher Naid (líder, full-stack), Azurduy Zambrana Angel Moisés (logística, Git),
  Guzmán Colque Ruth Esther (documentación, exposición), Magne Manzano Víctor Alejandro (logística, desarrollo),
  Rosa Cruz José María (documentación, IA).
- Colores: marino `#0B2E5C`, rojo `#C8102E`, dorado `#E3A21A`, verde `#1E8C3C`, fondo blanco. Títulos en Cambria (o Roboto Slab), texto en Calibri (o Inter), código en Consolas.
- Todos los datos técnicos salen de `docs/DeepAsm64_Documentacion.pdf` y de `presentacion/DeepAsm64_Presentacion_Interactiva.html`. **No inventes cifras.**

## Recursos que ya existen en el repositorio
- Logos: `feria/logos/logo_deepasm64.png`, `feria/logos/logo_uagrm.png`, `presentacion/fuente/img/escudo-ficct.png`, `feria/logos/qr_github.png`.
- Capturas: `presentacion/fuente/img/` (movil_*.png, escritorio_*.png, arquitectura_3capas.png, flujo_epoca.png, mapa_memoria.png, pila.png, despliegue.png).
- Banner y tríptico: `feria/banner/`, `feria/triptico/`.

## Imágenes de internet
Busca y descarga a `presentacion/imagenes_web/` imágenes **de uso libre** (Unsplash, Pexels, Wikimedia Commons)
para darle un acabado profesional, por ejemplo: un procesador/chip de cerca (portada y registros), una red neuronal
abstracta (problema), un aula o auditorio universitario y la fachada/campus de la UAGRM si hay en Wikimedia Commons
(diapositivas del Estatuto y del ICU), libros/normas o un mazo de sesión (consulta normativa). Guarda en
`presentacion/imagenes_web/FUENTES.txt` el enlace y la licencia de cada imagen y agrega una diapositiva final
pequeña o una nota con los créditos. No uses imágenes con marcas de agua ni logos de otras empresas.

## Guion (16 diapositivas)
1. **Portada** — logo, título, «PROYECTO N.º 123» grande en rojo, equipo, tutor. Animación: logo con zoom suave, número 123 con «pulso».
2. **El problema** — la IA como caja negra: `model.fit(...)` frente a `mulss xmm3, xmm1`. Aparición por clic de las dos tarjetas.
3. **Objetivo** — 4 tarjetas: motor NASM, IEEE 754 a color, velocidad con RDTSC, web y celular. Función: Y = 2.5·X + 1, α = 0.01.
4. **Registros** — RAX/EAX/AX/AL anidados y XMM de 128 bits (carril 31–0); tabla XMM0=X, XMM1=W, XMM2=B, XMM3=Ŷ, XMM4=α, XMM6=Error.
5. **IEEE 754** — 2.5 = `40200000`: signo, exponente (128−127=1), mantisa 1.25; en memoria `00 00 20 40`.
6. **Perceptrón y gradiente** — diagrama X·W + B → Σ → Ŷ y el error de vuelta; fórmulas con la instrucción de cada una.
7. **Bucle NASM** — código de `nucleo.asm` (movss, mulss, addss, subss, inc, cmp, jl) con resaltado línea por línea mediante animaciones.
8. **Entrenamiento** — W: 0 → 2.500069 en 400 épocas; MSE 39.3 → 1.5×10⁻⁸ (gráfico de línea nativo de PowerPoint).
9. **Prueba de escritorio** — hoja de registros y de memoria (little endian, cambios en rojo).
10. **Arquitectura en tres capas** — motor NASM en AWS EC2, puente Node.js, web Next.js en Vercel + Supabase.
11. **Web en el celular** — 3 capturas en marcos de teléfono + QR.
12. **Resultados** — 2.500069 · 12 ciclos por iteración · más de 170 M iteraciones/s · 3 983 bytes.
13. **Aplicación: el motor SIMD consulta la normativa** — Estatuto Orgánico (246 artículos, 126 págs.) y Reglamento General y de Debates del ICU (115 artículos, 22 págs.) → 474 pasajes × 2 308 reales; `movaps / mulps / addps` (4 reales por instrucción); ≈1 millón de ciclos por consulta.
14. **Demostración: pregúntale al Estatuto** — capturas de la pestaña «Estatuto y Reglamento» y de la diapositiva 14 de la presentación interactiva con preguntas reales («¿Quiénes conforman el ICU?» → Estatuto Art. 25; «uso de la palabra» → Reglamento Art. 51). Agrega un **hipervínculo** a `DeepAsm64_Presentacion_Interactiva.html#14` para abrir la demo en vivo.
15. **Conclusiones** — 5 puntos con íconos de check, aparición uno por uno.
16. **¡Gracias! ¿Preguntas?** — equipo con roles, logo, QR, «Proyecto N.º 123».

## Cómo hacerlo
- Genera el `.pptx` con python-pptx o PptxGenJS (el repositorio ya tiene `presentacion/fuente/deck.js` como referencia de estilo).
- Agrega las animaciones y transiciones (Desvanecer/Empujar suave entre diapositivas; Aparecer/Barrido/Zoom en elementos, por clic). Si la librería no las soporta, edita el XML de cada diapositiva (`p:timing`, `p:transition`) como hace `presentacion/fuente/animar.py`.
- Para capturas de la demo: abre la presentación interactiva y la web en Chrome, haz las consultas de la diapositiva 14 y toma capturas.
- Abre el `.pptx` en PowerPoint, revisa cada diapositiva (textos que no se salgan, imágenes nítidas, animaciones en orden) y exporta también `DeepAsm64_Feria_Proyecto123.pdf`.
- No subas a GitHub ningún archivo `.env`, `.pem` ni claves.

Al terminar, dime la ruta de los archivos, qué imágenes descargaste (con su licencia) y qué animación lleva cada diapositiva.
