<p align="center">
  <img src="web/public/escudo-ficct.png" alt="Escudo FICCT" height="120">
  &nbsp;&nbsp;&nbsp;
  <img src="docs/img/logo_deepasm64.png" alt="Logo DeepAsm 64" height="120">
</p>

<h1 align="center">DeepAsm 64</h1>

<p align="center">
  <b>Motor de inteligencia artificial (perceptrón) escrito en ensamblador x86-64 puro (NASM, SSE/SIMD)<br>
  que muestra el aprendizaje a nivel de bits, registros e IEEE 754.</b><br><br>
  Feria Facultativa Ensamblador · <b>Proyecto N.º 123</b> · Materia: <b>Programación Ensamblador</b><br>
  Facultad de Ingeniería en Ciencias de la Computación y Telecomunicaciones (FICCT) – UAGRM<br>
  Santa Cruz de la Sierra – Bolivia · 2026
</p>

---

## ¿Qué es?

DeepAsm 64 es una neurona artificial que **aprende dentro de los registros XMM del procesador**. Entrena un modelo de regresión lineal `Y = m·X + b` con descenso de gradiente usando solo instrucciones SSE escalares (`movss`, `addss`, `subss`, `mulss`, `divss`, `comiss`), sin librerías, ni siquiera la de C.

- Muestra el peso **W** (XMM1) y el sesgo **B** (XMM2) **bit a bit en IEEE 754**: signo, exponente y mantisa en color.
- Mide la velocidad con **RDTSC**: unos **12 ciclos de reloj por iteración** (más de 170 millones de iteraciones por segundo).
- Se usa desde la **consola** o desde una **página web responsive** en el celular, que también genera la **prueba de escritorio** (hoja de memoria y de registros) en PDF.

| Resultado (Y = 2.5X + 1.0, α = 0.01) | Valor |
|---|---|
| W en la época 400 | 2.500069 |
| B en la época 400 | 1.000 |
| MSE (época 1 → 400) | 39.3 → 1.5×10⁻⁸ |
| Convergencia en modo consola | 261 épocas |
| Tamaño en memoria | 3 983 bytes |

## Aplicación: consulta del Estatuto Orgánico y del Reglamento de Debates

El mismo motor se usa para algo real de la UAGRM: buscar en el **Estatuto Orgánico** (246 artículos) y en el
**Reglamento General y de Debates del ICU** (115 artículos). Cada pasaje es un vector de 2 308 reales (pesos BM25);
`motor/consulta.asm` calcula el producto punto pregunta·pasaje con **SIMD empaquetado** (`movaps`, `mulps`, `addps`,
4 reales por instrucción) y mide los ciclos con RDTSC. Con **Ollama** (IA local, sin internet) se redacta la respuesta
citando el artículo. Está en la pestaña **Estatuto y Reglamento** de la web y en la diapositiva 14 de la presentación.

```bash
cd motor && make                 # crea deepasm64 y consulta
cd ../normas && python3 parsear.py && node indexar.mjs
node consultar.mjs "¿Quiénes conforman el ICU?"
```

Guía para dejar lista una computadora con Windows desde cero: [`docs/GUIA_INSTALACION_DESDE_CERO.md`](docs/GUIA_INSTALACION_DESDE_CERO.md).

## Estructura del repositorio

```
DeepAsm64/
├── motor/          Ensamblador NASM: main, nucleo, ieee754, salida, sistema, consulta (SIMD) + Makefile
├── normas/         Estatuto Orgánico y Reglamento de Debates: PDF, artículos (normas.json), índice vectorial
├── puente/         Servidor Node.js (Express) que ejecuta el motor en AWS EC2
├── web/            Página Next.js responsive (Vercel): entrenar, IEEE 754, prueba de escritorio...
├── supabase/       esquema.sql (tablas e historial con seguridad RLS)
├── docs/
│   ├── DeepAsm64_Documentacion.pdf     Documentación completa
│   ├── GUIA_PASO_A_PASO.md             Instalación y despliegue desde cero
│   ├── Prueba_Escritorio_DeepAsm64.pdf Ejemplo de prueba de escritorio generada
│   ├── documentacion/                  Fuente LaTeX de la documentación (compilar.sh)
│   ├── diagramas_drawio/               Diagramas editables (.drawio) y su generador
│   └── generar_memoria_tex.mjs         Genera la sección de memoria a partir del simulador
├── feria/          Material de la feria: logos (PNG, SVG, PDF), banner 60×120 cm y tríptico
│   ├── logos/      DeepAsm 64, Instituto de Investigación FICCT, UAGRM y QR del repositorio
│   ├── banner/     Banner_DeepAsm64_60x120.pdf (tamaño real, listo para imprenta) + vista PNG
│   ├── triptico/   Triptico_DeepAsm64.pdf (carta horizontal, 2 caras) + vistas PNG
│   └── fuente/     Scripts que generan todo lo anterior (python fuente/render/generar_todo.py)
└── presentacion/
    ├── DeepAsm64_Presentacion_Interactiva.html  Presentación interactiva (16 diapositivas, demos en vivo, sin internet)
    ├── iniciar_tutor_ia.bat / IA_LOCAL.md       IA local con Ollama para la consulta normativa (diapositiva 14)
    ├── DeepAsm64_Presentacion.pptx     Presentación completa con animaciones y notas del orador
    ├── DeepAsm64_Presentacion.pdf
    └── fuente/                         Script que genera la presentación
```

## Material para la feria

| Pieza | Archivo | Formato |
|---|---|---|
| Logo DeepAsm 64 | `feria/logos/logo_deepasm64.(png/svg/pdf)` | Vectorial y PNG transparente 3000 px |
| Banner | `feria/banner/Banner_DeepAsm64_60x120.pdf` | 60 × 120 cm a tamaño real |
| Tríptico | `feria/triptico/Triptico_DeepAsm64.pdf` | Carta horizontal, imprimir a doble cara (girar por el lado corto) |

<p align="center"><img src="feria/triptico/Triptico_DeepAsm64_exterior.png" alt="Tríptico, cara exterior" width="720"></p>

## Uso rápido del motor (Linux x86-64 o WSL)

```bash
sudo apt install -y nasm build-essential
cd motor
make
./deepasm64                          # consola interactiva: ENTER, r (continuo), q (salir)
./deepasm64 json 2500 1000 10000 400 # m = 2.5, b = 1.0, α = 0.01, 400 épocas (salida JSON)
./deepasm64 bench 1000000            # medición con RDTSC
```

## Página web en local

```bash
# terminal 1: servidor puente
cd puente && npm install && TOKEN_PUENTE=prueba123 node servidor.js
# terminal 2: página web
cd web && npm install
MOTOR_URL=http://localhost:3001 MOTOR_TOKEN=prueba123 npm run dev   # abrir http://localhost:3000
```

Para publicarla en Internet (AWS EC2 + Vercel + Supabase) seguir **[docs/GUIA_PASO_A_PASO.md](docs/GUIA_PASO_A_PASO.md)**.

## Tecnologías

NASM · GNU ld · Make · GDB · Linux x86-64 · Node.js/Express · Next.js 15/React 19 · Recharts · Framer Motion · Supabase (PostgreSQL) · AWS EC2 · Vercel · draw.io · LaTeX

## Equipo (Ing. de Sistemas)

| Integrante | Registro | Grupo | ORCID | Rol |
|---|---|---|---|---|
| Carballo Lopez Cristopher Naid | 225000695 | SX | [0009-0000-6770-5505](https://orcid.org/0009-0000-6770-5505) | Líder · full-stack, AWS y Vercel |
| Guzmán Colque Ruth Esther | 225001519 | SX | [0009-0008-3275-0646](https://orcid.org/0009-0008-3275-0646) | Documentación LaTeX y exposición |
| Azurduy Zambrana Angel Moisés | 225000466 | MV | [0009-0003-4458-9355](https://orcid.org/0009-0003-4458-9355) | Logística y Git/GitHub |
| Rosa Cruz José María | 225003015 | MV | [0009-0008-4250-7092](https://orcid.org/0009-0008-4250-7092) | Documentación y desarrollo con IA |
| Magne Manzano Víctor Alejandro | 225001845 | SX | [0009-0001-8467-2036](https://orcid.org/0009-0001-8467-2036) | Logística y desarrollo |

**Tutor:** MSc. Ing. Valentín Guzmán Flores · **Número de proyecto:** ??

<p align="center">
  <img src="docs/img/qr_github.png" alt="QR del repositorio" width="150"><br>
  <a href="https://github.com/CristopherNaid/DeepAsm64">github.com/CristopherNaid/DeepAsm64</a>
</p>
