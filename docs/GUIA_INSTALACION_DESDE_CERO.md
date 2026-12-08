# Guía de instalación desde cero — DeepAsm 64 (Proyecto N.º 123)

Esta guía deja lista una computadora con **Windows 10 u 11** para la Feria:
presentación interactiva, consulta del **Estatuto Orgánico** y del **Reglamento de Debates**
con IA local (sin internet) y, si quieren, la página web y el motor en ensamblador.

> **¿Qué computadora usar?** La de **8 GB de RAM**. En la de 4 GB la presentación y la búsqueda
> de artículos funcionan igual, pero la IA local va muy lenta (ver la tabla del paso 4).

---

## Resumen rápido (lo mínimo para la feria)

| # | Qué hacer | Tiempo aprox. |
|---|---|---|
| 1 | Descargar y descomprimir el proyecto | 5 min |
| 2 | Instalar Ollama | 5 min |
| 3 | Descargar el modelo `qwen2.5:3b` (≈ 1.9 GB) | 10–20 min |
| 4 | Doble clic en `presentacion/iniciar_tutor_ia.bat` | 1 min |
| 5 | Ir a la diapositiva 14 y ver el punto **verde** | — |

Los pasos 1 a 3 necesitan internet **una sola vez**. Después todo funciona sin internet.

---

## Paso 1. Descargar el proyecto

**Opción A (más fácil):** descomprimir el zip `DeepAsm64_GitHub.zip` (el que les pasamos) en
`C:\DeepAsm64`. Clic derecho → **Extraer todo…** → escribir `C:\` → Extraer.

**Opción B (con Git):**

1. Instalar Git: <https://git-scm.com/download/win> (siguiente, siguiente).
2. Abrir **CMD** (tecla Windows → escribir `cmd` → Enter) y escribir:
   ```
   cd C:\
   git clone https://github.com/CristopherNaid/DeepAsm64.git
   ```

Al final debe existir la carpeta `C:\DeepAsm64` con `motor`, `normas`, `presentacion`, `web`, `docs`…

## Paso 2. Instalar Ollama (la IA local)

1. Entrar a <https://ollama.com/download/windows> y descargar **OllamaSetup.exe**.
2. Ejecutarlo → **Install**. Al terminar aparece una llamita junto al reloj.
3. Comprobar en CMD:
   ```
   ollama --version
   ```
   Debe mostrar algo como `ollama version is 0.x.x`.

## Paso 3. Descargar el modelo

En CMD (con internet):

```
ollama pull qwen2.5:3b
```
Tarda según el internet (≈ 1.9 GB). Probarlo:

```
ollama run qwen2.5:3b "¿Qué es el cogobierno paritario? Responde en una línea."
```
Para salir del chat escribir `/bye`.

## Paso 4. Elegir el modelo según la memoria

| RAM de la computadora | Modelo recomendado | Descarga | Respuesta típica |
|---|---|---|---|
| **8 GB** (la de la feria) | `qwen2.5:3b` | ≈ 1.9 GB | 5–15 s |
| 8 GB pero lenta / muchas pestañas | `qwen2.5:1.5b` | ≈ 1 GB | 3–8 s |
| 4 GB | `qwen2.5:0.5b` (respuestas simples) | ≈ 0.4 GB | 3–6 s |
| 16 GB o más | `qwen2.5:7b` (mejores respuestas) | ≈ 4.7 GB | 10–30 s |

Para otro modelo: `ollama pull qwen2.5:1.5b`. La presentación usa automáticamente el
primer `qwen2.5` que encuentre.

> Consejo: el día de la feria cerrar Chrome con muchas pestañas, WhatsApp de escritorio y
> juegos, para dejarle memoria a la IA.

## Paso 5. Abrir la presentación conectada a la IA

1. Abrir `C:\DeepAsm64\presentacion\`.
2. Doble clic en **`iniciar_tutor_ia.bat`**. Este archivo:
   - le da permiso a la presentación para hablar con Ollama (`OLLAMA_ORIGINS=*`),
   - reinicia Ollama con ese permiso,
   - descarga `qwen2.5:3b` si falta,
   - abre `DeepAsm64_Presentacion_Interactiva.html`.
3. Tecla **F** = pantalla completa. Flechas **← →** para avanzar.
4. En la **diapositiva 14 (Pregúntale al Estatuto y al Reglamento)** debe salir
   **● IA local conectada · qwen2.5:3b** en verde.

Si Windows muestra «Windows protegió su PC» al abrir el `.bat`: **Más información → Ejecutar de todas formas**.

**Sin el .bat (manual):** Inicio → escribir «variables de entorno» → *Editar las variables de
entorno de esta cuenta* → **Nueva** → Nombre `OLLAMA_ORIGINS`, Valor `*` → Aceptar. Cerrar
Ollama desde el ícono junto al reloj (clic derecho → Quit) y volver a abrirlo desde el menú Inicio.

## Paso 6. Qué muestra la presentación (16 diapositivas)

| Diap. | Contenido | Interacción |
|---|---|---|
| 1 | Portada, Proyecto N.º 123 | animación de bits |
| 5 | IEEE 754 | escribir números o hacer clic en los bits |
| 7 | Bucle NASM paso a paso | botón «Siguiente instrucción» / Automático |
| 8 | Entrenamiento en vivo | botón Entrenar, cambiar α |
| 9 | Prueba de escritorio | botón «Siguiente paso» |
| 13 | Motor SIMD sobre el Estatuto | 4 carriles XMM animados |
| **14** | **Consulta del Estatuto y del Reglamento** | escribir preguntas, IA local responde citando artículos |

Preguntas buenas para la demo:

- ¿Quiénes conforman el ICU?
- ¿Cuánto tiempo tiene un consejero para hacer uso de la palabra?
- ¿Cuál es el quórum para sesionar?
- ¿La universidad es gratuita?
- Artículo 38 del Estatuto

## Paso 7 (opcional). Página web en la computadora

1. Instalar **Node.js LTS**: <https://nodejs.org/es/download> (siguiente, siguiente).
2. En CMD:
   ```
   cd C:\DeepAsm64\web
   npm install
   npm run dev
   ```
3. Abrir <http://localhost:3000> → pestaña **Estatuto y Reglamento**.
   Sin el servidor de AWS la búsqueda se hace en el navegador; con Ollama abierto
   (paso 5) la IA también redacta la respuesta y el **monitor** cuenta las consultas.

## Paso 8 (opcional). Motor en ensamblador (NASM) con WSL

El motor es para Linux. En Windows se usa WSL:

1. PowerShell **como administrador**: `wsl --install` → reiniciar → crear usuario de Ubuntu.
2. En la ventana de Ubuntu:
   ```
   sudo apt update
   sudo apt install -y nasm build-essential nodejs npm poppler-utils python3
   cd /mnt/c/DeepAsm64/motor
   make                        # crea deepasm64 y consulta
   cd ../normas
   node consultar.mjs "¿Quiénes conforman el ICU?"
   ```
   Debe mostrar algo como:
   `Motor NASM: 474 pasajes × 2308 dimensiones en 1 010 524 ciclos` y la lista de artículos.

## Paso 9 (si cambia el Estatuto o el Reglamento)

Reemplazar los PDF en `normas/fuentes/` (mismos nombres) y en Ubuntu (WSL):

```
cd /mnt/c/DeepAsm64/normas
python3 parsear.py          # PDF -> normas.json (artículos)
node indexar.mjs            # normas.json -> indice.bin (vectores) y copia a la web
cd ../presentacion/fuente
python3 gen_interactiva.py  # vuelve a armar la presentación
```

## Problemas frecuentes

| Problema | Solución |
|---|---|
| Diapositiva 14 en **rojo** «IA local no encontrada» | Ejecutar `iniciar_tutor_ia.bat`. Si sigue, cerrar Ollama (ícono junto al reloj → Quit) y volver a ejecutar el `.bat`. |
| «Ollama sin modelos» | `ollama pull qwen2.5:3b` (con internet). |
| La IA tarda mucho | Usar `qwen2.5:1.5b`; cerrar programas; conectar el cargador. |
| `ollama` no se reconoce como comando | Cerrar y abrir CMD de nuevo, o reinstalar Ollama. |
| La presentación se ve chica | Tecla **F** (pantalla completa) o Ctrl + 0. |
| Responde algo que no está en el artículo | Es la IA; los artículos mostrados debajo son la fuente oficial. Leer siempre el artículo citado. |

## Enlaces

- Ollama: <https://ollama.com/download/windows> · modelos qwen2.5: <https://ollama.com/library/qwen2.5>
- Git: <https://git-scm.com/download/win>
- Node.js: <https://nodejs.org/es/download>
- WSL: <https://learn.microsoft.com/es-es/windows/wsl/install>
- Repositorio: <https://github.com/CristopherNaid/DeepAsm64>
