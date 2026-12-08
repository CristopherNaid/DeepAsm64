// =====================================================================
// DeepAsm 64 :: Servidor puente (corre en AWS EC2 junto al motor NASM)
// Recibe pedidos de la web (Vercel), ejecuta el binario ./deepasm64,
// devuelve los resultados en JSON y los registra en Supabase.
// =====================================================================
require("dotenv").config();
const express = require("express");
const path = require("path");
const { execFile } = require("child_process");
const fs = require("fs/promises");
const os = require("os");
const { pathToFileURL } = require("url");
const { createClient } = require("@supabase/supabase-js");

const PUERTO = Number(process.env.PUERTO || 3001);
const TOKEN = process.env.TOKEN_PUENTE || "";
const MOTOR = process.env.RUTA_MOTOR || path.join(__dirname, "..", "motor", "deepasm64");
const MAX_SIMULTANEOS = 3;

const supabase =
  process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY
    ? createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY)
    : null;

const app = express();
app.use(express.json({ limit: "64kb" }));

let enCurso = 0;

// --- seguridad: solo la web (que conoce el token) puede usar el puente ---
function verificarToken(req, res, next) {
  if (!TOKEN) return res.status(500).json({ error: "TOKEN_PUENTE no configurado en el servidor" });
  if (req.get("authorization") !== `Bearer ${TOKEN}`) {
    return res.status(401).json({ error: "No autorizado" });
  }
  next();
}

// --- limita cuantas ejecuciones simultaneas hay ---
function limitarCarga(req, res, next) {
  if (enCurso >= MAX_SIMULTANEOS) {
    return res.status(429).json({ error: "Servidor ocupado, intenta en unos segundos" });
  }
  enCurso++;
  res.on("finish", () => enCurso--);
  next();
}

function entero(valor, min, max) {
  const n = Math.round(Number(valor));
  if (!Number.isFinite(n)) return null;
  return Math.min(max, Math.max(min, n));
}

function ejecutarMotor(args) {
  return new Promise((resolve, reject) => {
    execFile(MOTOR, args, { timeout: 10000, maxBuffer: 8 * 1024 * 1024 }, (err, stdout) => {
      if (err) return reject(err);
      const lineas = stdout
        .split("\n")
        .filter((l) => l.trim().length > 0)
        .map((l) => JSON.parse(l));
      resolve(lineas);
    });
  });
}

async function registrar(tabla, fila) {
  if (!supabase) return;
  const { error } = await supabase.from(tabla).insert(fila);
  if (error) console.error(`[supabase] ${tabla}:`, error.message);
}

app.get("/salud", (req, res) => {
  res.json({ ok: true, motor: MOTOR, supabase: Boolean(supabase), enCurso });
});

// POST /entrenar  { m: 2.5, b: 1.0, alfa: 0.01, epocas: 400 }
app.post("/entrenar", verificarToken, limitarCarga, async (req, res) => {
  const m = entero(Number(req.body.m) * 1000, -10000, 10000);
  const b = entero(Number(req.body.b) * 1000, -10000, 10000);
  const alfa = entero(Number(req.body.alfa) * 1e6, 1, 50000);
  const epocas = entero(req.body.epocas, 1, 5000);
  if ([m, b, alfa, epocas].includes(null)) {
    return res.status(400).json({ error: "Parametros invalidos" });
  }
  try {
    const lineas = await ejecutarMotor(["json", String(m), String(b), String(alfa), String(epocas)]);
    const resumen = lineas.find((l) => l.fin) || {};
    const datos = lineas.filter((l) => !l.fin);
    const ultima = datos[datos.length - 1] || {};
    await registrar("entrenamientos", {
      m: m / 1000,
      b: b / 1000,
      alfa: alfa / 1e6,
      epocas,
      w_final: ultima.w,
      b_final: ultima.b,
      mse_final: ultima.mse,
      ciclos_total: resumen.ciclos_total,
      ns_total: resumen.ns_total,
    });
    res.json({ parametros: { m: m / 1000, b: b / 1000, alfa: alfa / 1e6, epocas }, epocas: datos, resumen });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Fallo al ejecutar el motor" });
  }
});

// POST /bench  { epocas: 100000 }
app.post("/bench", verificarToken, limitarCarga, async (req, res) => {
  const epocas = entero(req.body.epocas, 1, 1000000);
  if (epocas === null) return res.status(400).json({ error: "Parametros invalidos" });
  try {
    const [resultado] = await ejecutarMotor(["bench", String(epocas)]);
    await registrar("benchmarks", {
      epocas: resultado.epocas,
      iteraciones: resultado.iteraciones,
      ciclos: resultado.ciclos,
      ns_total: resultado.ns_total,
    });
    res.json(resultado);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Fallo al ejecutar el motor" });
  }
});

// POST /prueba  { codigo: "section .data ...", meta: { nombre, registro, ... } }
// Simula el ejercicio, arma la prueba de escritorio en LaTeX y devuelve el PDF.
const SIMULADOR = path.join(__dirname, "..", "web", "lib", "simulador.mjs");
const ESCUDO = path.join(__dirname, "..", "web", "public", "escudo-ficct.png");

function compilarLatex(carpeta) {
  return new Promise((resolve, reject) => {
    execFile(
      "pdflatex",
      ["-interaction=nonstopmode", "-halt-on-error", "-no-shell-escape", "prueba.tex"],
      { cwd: carpeta, timeout: 30000, maxBuffer: 8 * 1024 * 1024 },
      (err, stdout) => (err ? reject(new Error(stdout.split("\n").filter((l) => l.startsWith("!")).join(" ") || err.message)) : resolve())
    );
  });
}

app.post("/prueba", verificarToken, limitarCarga, async (req, res) => {
  const codigo = String(req.body.codigo || "");
  const meta = req.body.meta && typeof req.body.meta === "object" ? req.body.meta : {};
  if (!codigo.trim() || codigo.length > 12000) {
    return res.status(400).json({ error: "El código está vacío o es demasiado largo (máximo 12000 caracteres)" });
  }
  const limpio = {};
  for (const clave of ["titulo", "nombre", "registro", "grupo", "carrera", "docente", "materia", "fecha"]) {
    if (meta[clave] !== undefined) limpio[clave] = String(meta[clave]).slice(0, 120);
  }
  let carpeta;
  try {
    const { ejecutar, generarLatex } = await import(pathToFileURL(SIMULADOR).href);
    let resultado;
    try {
      resultado = ejecutar(codigo);
    } catch (e) {
      return res.status(400).json({ error: e.message });
    }
    carpeta = await fs.mkdtemp(path.join(os.tmpdir(), "prueba-"));
    await fs.writeFile(path.join(carpeta, "prueba.tex"), generarLatex(resultado, limpio));
    await fs.copyFile(ESCUDO, path.join(carpeta, "escudo-ficct.png")).catch(() => {});
    await compilarLatex(carpeta);
    await compilarLatex(carpeta); // segunda pasada para longtable
    const pdf = await fs.readFile(path.join(carpeta, "prueba.pdf"));
    res.set({ "content-type": "application/pdf", "content-disposition": 'attachment; filename="prueba_escritorio.pdf"' });
    res.send(pdf);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "No se pudo generar el PDF. ¿Está instalado LaTeX en el servidor? " + e.message });
  } finally {
    if (carpeta) fs.rm(carpeta, { recursive: true, force: true }).catch(() => {});
  }
});

// =====================================================================
// Aplicacion «Consulta normativa»: Estatuto Organico + Reglamento de Debates
// El vector de la pregunta se arma aqui (normas/vectorizar.mjs) y el producto
// punto contra los 474 pasajes lo hace el motor NASM ./consulta (SSE mulps/addps).
// =====================================================================
const NORMAS = path.join(__dirname, "..", "normas");
const CONSULTA = process.env.RUTA_CONSULTA || path.join(__dirname, "..", "motor", "consulta");
let V = null, MODELO = null;
const monitor = { inicio: new Date().toISOString(), consultas: 0, ciclos_total: 0, ms_total: 0, articulos: {}, ultimas: [] };

async function cargarNormas() {
  if (!MODELO) {
    V = await import(pathToFileURL(path.join(NORMAS, "vectorizar.mjs")).href);
    MODELO = JSON.parse(await fs.readFile(path.join(NORMAS, "modelo.json"), "utf8"));
  }
}

function motorConsulta(vec) {
  return new Promise((resolve, reject) => {
    const hijo = execFile(CONSULTA, [path.join(NORMAS, "indice.bin"), "40"], { timeout: 10000, maxBuffer: 1024 * 1024 },
      (err, stdout) => (err ? reject(err) : resolve(JSON.parse(stdout))));
    hijo.stdin.end(Buffer.from(vec.buffer));
  });
}

const ficha = (a, s) => ({ sigla: a.sigla, documento: a.doc, num: a.num, nombre: a.nombre, capitulo: a.capitulo, seccion: a.seccion, texto: a.texto, puntaje: +s.toFixed(4) });

// POST /consulta  { pregunta: "¿Quiénes conforman el ICU?" }
app.post("/consulta", verificarToken, limitarCarga, async (req, res) => {
  const pregunta = String(req.body.pregunta || "").trim().slice(0, 300);
  if (pregunta.length < 3) return res.status(400).json({ error: "Escribe una pregunta" });
  try {
    await cargarNormas();
    const t0 = process.hrtime.bigint();
    const directo = V.articuloDirecto(pregunta, MODELO.normas);
    const r = await motorConsulta(V.vectorPregunta(pregunta, MODELO));
    let top = V.reordenar(pregunta, r.top.map((t) => ({ i: t.p, s: t.s })), MODELO, MODELO.normas, 5);
    if (directo !== null) top = [{ i: directo, s: 99 }, ...top.filter((t) => t.i !== directo)].slice(0, 5);
    const ms = Number(process.hrtime.bigint() - t0) / 1e6;
    const articulos = top.map((t) => ficha(MODELO.normas[t.i], t.s));
    monitor.consultas++; monitor.ciclos_total += r.ciclos; monitor.ms_total += ms;
    for (const a of articulos.slice(0, 3)) { const k = `${a.sigla} ${a.num}`; monitor.articulos[k] = (monitor.articulos[k] || 0) + 1; }
    monitor.ultimas.unshift({ hora: new Date().toISOString(), pregunta, primero: `${articulos[0].sigla} ${articulos[0].num}`, ciclos: r.ciclos });
    monitor.ultimas.length = Math.min(monitor.ultimas.length, 20);
    await registrar("consultas_normativa", { pregunta, articulos: articulos.map((a) => `${a.sigla} ${a.num}`), ciclos: r.ciclos, pasajes: r.n, dimensiones: r.d });
    res.json({ pregunta, motor: { pasajes: r.n, dimensiones: r.d, ciclos: r.ciclos, ciclos_por_pasaje: Math.round(r.ciclos / r.n) }, ms: +ms.toFixed(2), articulos });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Fallo la consulta normativa. ¿Se compilo motor/consulta y se genero normas/indice.bin?" });
  }
});

// GET /consulta/monitor  -> estadisticas de uso desde que arranco el puente
app.get("/consulta/monitor", verificarToken, (req, res) => {
  const mas = Object.entries(monitor.articulos).sort((a, b) => b[1] - a[1]).slice(0, 8);
  res.json({ ...monitor, articulos: undefined, mas_consultados: mas, ciclos_promedio: monitor.consultas ? Math.round(monitor.ciclos_total / monitor.consultas) : 0, ms_promedio: monitor.consultas ? +(monitor.ms_total / monitor.consultas).toFixed(2) : 0 });
});

app.listen(PUERTO, () => {
  console.log(`Puente DeepAsm 64 escuchando en el puerto ${PUERTO}`);
  console.log(`Motor: ${MOTOR}`);
  console.log(`Supabase: ${supabase ? "conectado" : "sin configurar"}`);
});
