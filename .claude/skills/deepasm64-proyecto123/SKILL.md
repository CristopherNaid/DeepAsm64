---
name: deepasm64-proyecto123
description: Trabajar en DeepAsm 64 (Proyecto N.º 123, Feria FICCT-UAGRM) — motor NASM SIMD, consulta del Estatuto y Reglamento con Ollama, web, PowerPoint, documento, banner, tríptico y credenciales.
---

# DeepAsm 64 — Proyecto N.º 123

Usa esta skill para cualquier cosa del proyecto DeepAsm 64: código, presentación, documento, material de feria, despliegue o demo.

## Antes de empezar
1. Lee `CLAUDE.md` en la raíz del proyecto (`C:\DeepAsm64`). Tiene los datos fijos, las cifras verificadas, la estructura y los comandos.
2. Habla en español y con palabras simples. **No hagas preguntas ni pidas confirmaciones**: decide, hazlo y resume al final.
3. Comprueba qué ya está instalado (`node -v`, `python --version`, `wsl -l -v`, `ollama list`) antes de instalar nada.

## Datos que nunca cambian
- Proyecto / grupo **N.º 123**, INF-221 Programación Ensamblador, FICCT – UAGRM, 2026.
- Tutor: MSc. Ing. Valentín Guzmán Flores.
- El equipo y los roles están en `CLAUDE.md`. Los apellidos van primero, como en las credenciales.
- Cifras:
  - W = 2.500069 y B = 1.000 en la época 400; unos 12 ciclos por iteración.
  - Estatuto: 246 artículos. Reglamento: 115 artículos.
  - 474 pasajes × 2 308 reales; alrededor de 1 M de ciclos por consulta.
- No inventes cifras: si un dato no está en `docs/` o no sale de correr el código, no lo pongas.

## Flujo según la tarea
- **Motor NASM:**
  - Edita en `motor/` y compila en WSL con `make` (en `/mnt/c/DeepAsm64/motor`).
  - Los comentarios del `.asm` van solo en ASCII; si no, LaTeX falla al incluirlos.
  - Si cambias `consulta.asm`, copia el archivo a `docs/documentacion/codigo/`.
- **Búsqueda normativa:**
  - Si cambian los PDF de `normas/fuentes/`, corre `python parsear.py`, luego `node indexar.mjs` y después `node eval.mjs`.
  - `indexar.mjs` también actualiza `web/public/normas` y `web/lib/vectorizar.mjs`.
  - Verifica una pregunta con `consultar.mjs` y cita el artículo real de `normas.json`.
- **PowerPoint:**
  - Edita `presentacion/fuente/deck.js`. Los nombres de objeto `a<N>_<float|zoom|wipe|fade|appear>_<id>` definen las animaciones.
  - Corre `node deck.js` y después `python animar.py <pptx> <pptx> <secciones.txt>`.
  - Convierte a PDF con PowerPoint o LibreOffice y **mira las diapositivas cambiadas** antes de entregar.
  - Usa solo transiciones fade, push o wipe: PowerPoint 2016 repara las demás.
- **Presentación interactiva:** edita `presentacion/fuente/interactiva.html` y corre `python gen_interactiva.py`. Pruébala en Chrome con Ollama abierto.
- **Documento:**
  - El oficial es LaTeX (`docs/documentacion/parte*.tex`, `./compilar.sh` en WSL).
  - El Word está en `ENTREGABLES/2. Documento`. Para cambios chicos, edita el `.docx` directamente en Word y exporta a PDF.
  - Para regenerarlo desde LaTeX usa el pipeline de `herramientas/word` (paso1 → paso5, en WSL con pandoc).
  - Los índices de Word y del PDF deben coincidir en número de página.
- **Feria:**
  - Banner y tríptico se generan con `feria/fuente/render/generar_todo.py` (usa Playwright); `NUMERO_PROYECTO = "123"`.
  - Las credenciales se hacen con `herramientas/carta/credenciales.py`: las firmas van en azul y las fotos en `herramientas/carta/`.
- **Web y despliegue:**
  - Ya hay cuentas de Supabase, Vercel, AWS y GitHub (CristopherNaid). **Revisa primero el estado** en sus paneles con el navegador.
  - Supabase: `supabase/esquema.sql`.
  - Vercel: solo las variables de `web/.env.example`, con la clave `anon`.
  - AWS EC2: `puente/` con `.env`, y el motor compilado ahí.

## Seguridad
- Nunca subas a GitHub `.env`, `.env.local`, `.pem`, `ENTREGABLES/` ni `herramientas/carta/`.
- `service_role`, `TOKEN_PUENTE` y `SECRET_KEY` van solo en el servidor.
- No escribas el correo del usuario en ningún archivo.

## Al terminar
- Copia lo final a `ENTREGABLES/` en la subcarpeta que corresponda, con el mismo nombre de archivo.
- Abre o renderiza el archivo final y revísalo visualmente: sin textos encimados y con el número 123 visible.
- Resume en 2–4 líneas qué cambió y dónde está.
