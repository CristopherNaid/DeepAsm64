# CLAUDE.md — DeepAsm 64 (Proyecto N.º 123)

Este archivo es el contexto completo del proyecto para Claude. Léelo entero antes de tocar nada.

## Cómo trabajar con el usuario
- Escribe siempre en **español** y con palabras simples.
- **No hagas preguntas ni pidas confirmaciones**: decide lo razonable, hazlo y avisa al final qué hiciste.
- Puedes manejar la computadora del usuario (Windows): abrir PowerPoint, Word, Chrome, la terminal y WSL.
- **Nunca subas a GitHub** archivos `.env`, `.env.local` ni `.pem`, ni la carpeta `herramientas/carta/` (tiene firmas, fotos y teléfonos) ni `ENTREGABLES/`. Ya están en `.gitignore`.
- Las claves secretas (Supabase `service_role`, `TOKEN_PUENTE`, `SECRET_KEY`) van **solo en el servidor** (AWS / `puente/.env`), nunca en el código ni en Vercel como variables públicas.
- El correo del usuario es privado: no lo escribas en ningún archivo.
- Repositorio: https://github.com/CristopherNaid/DeepAsm64 (el usuario lo escribe «sin la P»).
- **No inventes cifras.** Todos los datos técnicos salen de `docs/DeepAsm64_Documentacion.pdf` o de correr el código.

## Datos fijos del proyecto
- **Título:** DeepAsm 64 — «Motor de inteligencia artificial en ensamblador x86-64 SIMD para la visualización del aprendizaje a nivel de bits, registros y formato IEEE 754».
- **Proyecto / grupo N.º 123** · Programación Ensamblador (INF-221) · FICCT – UAGRM · Santa Cruz de la Sierra, 2026 · Feria Facultativa FICCT 2-2026.
- **Tutor:** MSc. Ing. Valentín Guzmán Flores.
- **Equipo (Ing. de Sistemas):**
  1. Carballo Lopez Cristopher Naid — líder, full-stack
  2. Azurduy Zambrana Angel Moisés — logística, Git
  3. Guzmán Colque Ruth Esther — documentación, exposición
  4. Magne Manzano Víctor Alejandro — logística, desarrollo
  5. Rosa Cruz José María — documentación, IA
- **Colores:** marino `#0B2E5C`, rojo `#C8102E`, dorado `#E3A21A`, verde `#1E8C3C`, fondo blanco.
  Títulos en Cambria / Roboto Slab, texto en Calibri / Inter, código en Consolas / JetBrains Mono.

## Qué hace el proyecto
1. **Motor NASM (x86-64, Linux):** perceptrón Y = 2.5·X + 1 entrenado con SSE (`movss/mulss/addss/subss`), α = 0.01.
   En la época 400 llega a W = 2.500069 y B = 1.000. Muestra los bits IEEE 754 a color y mide ciclos con RDTSC (unos 12 ciclos por iteración, más de 170 M iteraciones/s).
2. **Aplicación nueva: consulta del Estatuto Orgánico de la UAGRM y del Reglamento General y de Debates del ICU.**
   - `normas/parsear.py` saca los artículos de los PDF: el Estatuto tiene 246 artículos y el Reglamento 115. Se parten en 474 pasajes y se guardan en `normas.json`.
   - `normas/indexar.mjs` convierte cada pasaje en un vector BM25 de 2 308 reales y escribe `indice.bin` y `modelo.json` (también los copia a `web/public/normas`).
   - `motor/consulta.asm` hace el producto punto con SIMD empaquetado (`movaps / mulps / addps`, suma horizontal con `movhlps / shufps`) y el top-K con `comiss`. Tarda alrededor de 1 M de ciclos por consulta y da los mismos resultados que el cálculo en JS.
   - Ejemplos reales:
     - «¿Cuánto tiempo tiene un consejero para hacer uso de la palabra?» → Reglamento Art. 51 (5 min; 10 min en la etapa en grande).
     - «quórum del ICU» → Estatuto Art. 27.
     - «¿Quiénes conforman el ICU?» → Estatuto Art. 25.
     - «¿La universidad es gratuita?» → Estatuto Art. 1.
   - IA local con **Ollama** en `http://localhost:11434`, modelo `qwen2.5:3b` (1.9 GB; en PC de 4 GB usar `qwen2.5:1.5b`). La IA redacta la respuesta citando el artículo. Necesita la variable `OLLAMA_ORIGINS=*`.
   - El **monitor** muestra las consultas, los ciclos promedio y los artículos más consultados (tabla Supabase `consultas_normativa`).
3. **Web (Next.js 15)** en `web/`: pestañas del motor, la prueba de escritorio y «Estatuto y Reglamento» (`components/Normativa.js`).
   Si no hay puente, la búsqueda se hace en el navegador (`web/lib/vectorizar.mjs`).
4. **Puente (Node/Express)** en `puente/servidor.js`: ejecuta el motor y tiene `POST /consulta` y `GET /consulta/monitor`. Va en AWS EC2.
5. **Supabase:** el esquema está en `supabase/esquema.sql`. Vercel usa solo la clave `anon`.

## Estructura de la carpeta
```
DeepAsm64/
├─ CLAUDE.md                ← este archivo
├─ LEEME_PRIMERO.md         ← guía para el usuario (qué instalar, cómo empezar)
├─ PRIMER_MENSAJE_PARA_CLAUDE.txt
├─ .claude/skills/deepasm64-proyecto123/SKILL.md
├─ CODIGO_FUENTE_TXT/       ← copia en .txt de todo el código (INDICE.txt, TODO_EL_CODIGO.txt)
├─ ENTREGABLES/             ← todo lo final, listo para imprimir o entregar (NO va a GitHub)
│   ├─ 1. Presentacion/  (pptx 39 diapositivas con animaciones, pdf, HTML interactiva)
│   ├─ 2. Documento/     (docx + pdf, 108 páginas)
│   ├─ 3. Credenciales/  (pdf con las 5 + png)
│   ├─ 4. Banner/        (60×120, pdf + png)
│   ├─ 5. Logo/          (png, pdf, svg)
│   └─ 6. Triptico/      (pdf + exterior/interior png)
├─ motor/                   ← NASM: main.asm, nucleo.asm, ieee754.asm, salida.asm, sistema.asm, consulta.asm, Makefile
├─ normas/                  ← fuentes PDF, parsear.py, vectorizar.mjs, indexar.mjs, consultar.mjs, eval.mjs
├─ puente/                  ← servidor Express (.env.example)
├─ web/                     ← Next.js (.env.example)
├─ supabase/esquema.sql
├─ presentacion/
│   ├─ DeepAsm64_Presentacion.pptx / .pdf          ← presentación oficial (39 diapositivas)
│   ├─ DeepAsm64_Presentacion_Interactiva.html      ← 16 diapositivas, se abre en Chrome, sin internet
│   ├─ iniciar_tutor_ia.bat, IA_LOCAL.md
│   ├─ PROMPT_CLAUDE_CODE_POWERPOINT.md             ← guion para una versión con imágenes de internet
│   └─ fuente/  deck.js, base.js, animar.py, secciones.txt, gen_interactiva.py, interactiva.html, img/
├─ docs/
│   ├─ DeepAsm64_Documentacion.pdf (108 págs.), GUIA_INSTALACION_DESDE_CERO.md/.pdf, Prueba_Escritorio_DeepAsm64.pdf
│   └─ documentacion/  preambulo.tex, parte1..4.tex, compilar.sh, codigo/, capturas/, diagramas/
├─ feria/  banner/, triptico/, logos/, fuente/render/*.py (generadores con Playwright)
└─ herramientas/
    ├─ carta/  carta.tex (carta al Lic. Edwin Vargas Yapura + anexos), cred.tex, credenciales.py, firmas/, fotos
    └─ word/   pipeline LaTeX → Word (paso1..paso5), reference.docx
```

## Dónde editar cada cosa (archivos originales)
| Quiero cambiar… | Archivo que se edita |
|---|---|
| La presentación PowerPoint | `presentacion/DeepAsm64_Presentacion.pptx` (en PowerPoint, directo). Para rehacerla entera: `presentacion/fuente/deck.js` |
| El texto de las diapositivas / notas del orador (para leer rápido) | `presentacion/CONTENIDO_DIAPOSITIVAS.txt` (solo lectura: el cambio se hace en el .pptx o en deck.js) |
| La presentación interactiva | `presentacion/fuente/interactiva.html` → `python gen_interactiva.py` |
| El documento Word | `docs/DeepAsm64_Documentacion.docx` (en Word) y exportar a PDF |
| El documento LaTeX | `docs/documentacion/parte1..4.tex` |
| El motor | `motor/*.asm` |
| La búsqueda del Estatuto/Reglamento | `normas/vectorizar.mjs`, `normas/indexar.mjs` |
| La web | `web/components/*.js`, `web/app/*` |
| Banner / tríptico | `feria/fuente/banner/banner.html`, `feria/fuente/triptico/triptico.html`, `feria/fuente/render/gen_*.py` |
| Credenciales | `herramientas/carta/credenciales.py` |

`CODIGO_FUENTE_TXT/` tiene **copias en texto** de todo el código (por carpetas, más `TODO_EL_CODIGO.txt`, `MOTOR_NASM_COMPLETO.txt` e `INDICE.txt`) para leer, imprimir o anexar. Si cambias un original, regenera esa carpeta con `python herramientas/generar_codigo_txt.py`.

## Comandos
Windows: usa PowerShell para Node/Python y **WSL (Ubuntu)** para NASM, `make` y LaTeX. Desde WSL, la carpeta es `/mnt/c/DeepAsm64`.

| Qué | Dónde | Comando |
|---|---|---|
| Compilar el motor | WSL, `motor/` | `make` → `./deepasm64` y `./consulta` |
| Reconstruir el índice | `normas/` | `node indexar.mjs` |
| Preguntar desde la terminal | `normas/` (WSL, necesita `motor/consulta`) | `node consultar.mjs "¿Cuál es el quórum del ICU?"` |
| Evaluar la búsqueda | `normas/` | `node eval.mjs` (hoy: 8/14 primero, 12/14 en el top 3) |
| Puente | `puente/` | `npm install`, copiar `.env.example` a `.env`, `npm start` (puerto 3001) |
| Web | `web/` | `npm install`, copiar `.env.example` a `.env.local`, `npm run dev` → http://localhost:3000 |
| Regenerar el PowerPoint | `presentacion/fuente/` | `npm install` → `node deck.js` → `python ids_unicos.py DeepAsm64_Presentacion.pptx DeepAsm64_Presentacion.pptx` → `python animar.py DeepAsm64_Presentacion.pptx DeepAsm64_Presentacion.pptx 3,8,16,24,31,35` → copiar a `presentacion/` (sin `ids_unicos.py`, PowerPoint 2016 pide «Reparar») |
| Regenerar la HTML interactiva | `presentacion/fuente/` | `python gen_interactiva.py` |
| Banner, tríptico y logos | `feria/fuente/render/` | `pip install playwright pillow qrcode` + `playwright install chromium`, luego `python generar_todo.py` |
| Credenciales | `herramientas/carta/` | `python credenciales.py` (necesita Pillow) |
| Documentación LaTeX | WSL, `docs/documentacion/` | `./compilar.sh` (texlive + texlive-lang-spanish) |
| IA local | PowerShell | `ollama pull qwen2.5:3b`, luego doble clic en `presentacion/iniciar_tutor_ia.bat` |

## Reglas del PowerPoint (deck.js)
- Las animaciones se ponen por **nombre de objeto**: `a<N>_<efecto>_<id>`, donde `<N>` es el orden de clic y el efecto es `float`, `zoom`, `wipe`, `fade` o `appear`. Luego se corre `animar.py`.
- Las secciones: Portada, Introducción, Marco teórico, Desarrollo, Aplicación, Resultados, Conclusiones. Los índices están en `secciones.txt`; si agregas diapositivas, el script los recalcula.
- Las diapositivas 29 y 30 son la aplicación del Estatuto y del Reglamento.
- **PowerPoint 2016** marca «[Reparado]» si usas transiciones gallery, vortex o prism: usa solo fade, push y wipe.
- Para cambios pequeños, edita el `.pptx` directo en PowerPoint.

## Pendientes / ideas
- Opcional: hacer una versión del PowerPoint con imágenes de internet de uso libre (guion en `presentacion/PROMPT_CLAUDE_CODE_POWERPOINT.md`) y guardar los créditos en `presentacion/imagenes_web/FUENTES.txt`.
- Revisar en los paneles de Supabase, Vercel y AWS que el despliegue esté al día. Si falta, corre `supabase/esquema.sql` (incluye `consultas_normativa`) y carga las variables de `.env.example`.
- Ensayar la demo de la feria con Ollama abierto y el celular conectado a la web.
- Cuando termines algo que se entrega, **actualiza también la copia en `ENTREGABLES/`**.

## Cambios del 8/12/2026 (despliegue y presentación de feria)
- **La aplicación principal es la consulta del Estatuto y del Reglamento.** En la web es la primera pestaña y la que abre por defecto; «Entrenar la neurona» y las demás son complementarias.
- **Web en producción:** https://deepasm64.vercel.app (proyecto `deepasm64` en Vercel, carpeta raíz `web`, se publica solo con cada `git push` a `main`).
- **El motor NASM corre dentro de las funciones de Vercel** (Linux x86-64): `web/bin/consulta` y `web/bin/deepasm64` son los binarios ELF64 estáticos (`make` en `motor/` + `strip`). `web/lib/motorNasm.js` los copia a `/tmp`, les da permiso de ejecución y los llama. Si cambias un `.asm`, recompila y copia los binarios a `web/bin/`.
- Si algún día se configura el puente en AWS, basta con cargar `MOTOR_URL` y `MOTOR_TOKEN` en Vercel: las rutas `/api/*` lo usan primero.
- `Entrenar` tiene además un respaldo en el navegador (mismo algoritmo con `Math.fround`).
- **Presentación de feria:** `presentacion/DeepAsm64_Feria_Proyecto123.pptx` (18 diapositivas, logos UAGRM, FICCT e Instituto de Investigación FICCT; generador en `presentacion/fuente/feria_presentacion.js`). Para PowerPoint 2016: ids de forma únicos (`ids_unicos.py`) e imágenes de 700 px o menos, o pide reparar.
- Subir cambios a GitHub: doble clic en `actualizar_github.bat` (deja el registro en `actualizar_github_log.txt`).
- **Presentación de feria (versión del 8/12):** 20 diapositivas. Las ecuaciones están escritas en LaTeX (`presentacion/fuente/gen_ecuaciones.py`, con pdflatex) y van como imágenes PNG transparentes. Las imágenes libres y sus créditos están en `presentacion/imagenes_web/`.
- La presentación oficial de 39 diapositivas ya abre sin «Reparar»: el problema eran ids de forma repetidos (se corrigió con `ids_unicos.py` y se rehicieron las animaciones).
- **Despliegue sin costo:** no se usa AWS ni Google Cloud (piden tarjeta). Todo corre en Vercel (plan gratuito).

## Cambios del 9/12/2026 (consulta en dos partes, voz e historial con cuenta)
- **Consulta rediseñada** (`web/components/Normativa.js`): la respuesta llega en dos carriles, «Respuesta de la IA» (Gemini vía `/api/ia`, u Ollama si está en la PC) y «Respuesta del motor entrenado» (ranking BM25 del motor NASM, con puntaje, texto oficial en IBM Plex Serif y ciclos RDTSC). Las citas «(Reglamento, Art. 51)» de la IA son botones que abren ese artículo.
- **Voz:** micrófono para dictar (Web Speech API, `es-BO`; en Brave no funciona, en Chrome sí) y botón «Escuchar» (speechSynthesis).
- **Historial con cuenta:** proyecto Supabase `deepasm64` (ref `fyrysqezsbvgsksythva`, org «FICCT Simulador»). Correo y contraseña con Supabase Auth, sin confirmación por correo. Tablas `historial_consultas` e `historial_entrenamientos` con RLS (cada usuario solo ve lo suyo); ya están creadas con `supabase/esquema.sql`. Sin cuenta, el historial queda en el navegador (localStorage).
- La URL y la clave **publicable** de Supabase van por defecto en `web/lib/supabase.js` (son públicas por diseño). La clave secreta y la contraseña de la base nunca van al repositorio.
- Google como acceso: el botón aparece solo si `NEXT_PUBLIC_LOGIN_GOOGLE=1` y el proveedor Google está activado en Supabase.
- **Presentación de feria:** 22 diapositivas. Nuevas: «Una pregunta, dos respuestas» (16) y «Voz e historial con cuenta» (17); Arquitectura con Gemini y Supabase. Secciones para `animar.py`: `2,4,7,10,20,21`.
