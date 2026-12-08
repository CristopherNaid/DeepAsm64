// Aplicacion principal: consulta del Estatuto Organico de la UAGRM y del Reglamento
// General y de Debates del ICU. El vector de la pregunta se arma con BM25
// (lib/vectorizar.mjs) y el producto punto contra los 474 pasajes lo hace el motor
// NASM ./consulta (SSE: movaps, mulps, addps) dentro de la funcion de Vercel.
import fs from "fs";
import path from "path";
import * as V from "@/lib/vectorizar.mjs";
import { ejecutarNasm } from "@/lib/motorNasm";

export const dynamic = "force-dynamic";

const NORMAS = path.join(process.cwd(), "public", "normas");
let MODELO = null;
const monitor = { inicio: new Date().toISOString(), consultas: 0, ciclos_total: 0, articulos: {}, ultimas: [] };

const ficha = (a, s) => ({ sigla: a.sigla, documento: a.doc, num: a.num, nombre: a.nombre, capitulo: a.capitulo, seccion: a.seccion, texto: a.texto, puntaje: +s.toFixed(4) });

function resumenMonitor() {
  const mas = Object.entries(monitor.articulos).sort((a, b) => b[1] - a[1]).slice(0, 8);
  return { consultas: monitor.consultas, inicio: monitor.inicio, mas_consultados: mas, ultimas: monitor.ultimas,
    ciclos_promedio: monitor.consultas ? Math.round(monitor.ciclos_total / monitor.consultas) : 0 };
}

async function porPuente(pregunta) {
  const r = await fetch(`${process.env.MOTOR_URL}/consulta`, {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${process.env.MOTOR_TOKEN}` },
    body: JSON.stringify({ pregunta }), signal: AbortSignal.timeout(15000), cache: "no-store",
  });
  return Response.json(await r.json(), { status: r.status });
}

export async function POST(request) {
  const { pregunta: p } = await request.json();
  const pregunta = String(p || "").trim().slice(0, 300);
  if (pregunta.length < 3) return Response.json({ error: "Escribe una pregunta" }, { status: 400 });
  if (process.env.MOTOR_URL && process.env.MOTOR_TOKEN) {
    try { return await porPuente(pregunta); } catch { /* sigue con el motor local */ }
  }
  try {
    if (!MODELO) MODELO = JSON.parse(fs.readFileSync(path.join(NORMAS, "modelo.json"), "utf8"));
    const t0 = process.hrtime.bigint();
    const directo = V.articuloDirecto(pregunta, MODELO.normas);
    const vec = V.vectorPregunta(pregunta, MODELO);
    const r = JSON.parse(await ejecutarNasm("consulta", [path.join(NORMAS, "indice.bin"), "40"], Buffer.from(vec.buffer)));
    let top = V.reordenar(pregunta, r.top.map((t) => ({ i: t.p, s: t.s })), MODELO, MODELO.normas, 5);
    if (directo !== null) top = [{ i: directo, s: 99 }, ...top.filter((t) => t.i !== directo)].slice(0, 5);
    const ms = Number(process.hrtime.bigint() - t0) / 1e6;
    const articulos = top.map((t) => ficha(MODELO.normas[t.i], t.s));
    monitor.consultas++; monitor.ciclos_total += r.ciclos;
    for (const a of articulos.slice(0, 3)) { const k = `${a.sigla} ${a.num}`; monitor.articulos[k] = (monitor.articulos[k] || 0) + 1; }
    monitor.ultimas.unshift({ hora: new Date().toISOString(), pregunta, primero: `${articulos[0].sigla} ${articulos[0].num}`, ciclos: r.ciclos });
    monitor.ultimas.length = Math.min(monitor.ultimas.length, 20);
    return Response.json({
      pregunta, motor: { pasajes: r.n, dimensiones: r.d, ciclos: r.ciclos, ciclos_por_pasaje: Math.round(r.ciclos / r.n), donde: "Motor NASM (Vercel)" },
      ms: +ms.toFixed(2), articulos, monitor: resumenMonitor(),
    });
  } catch (e) {
    console.error(e);
    return Response.json({ error: "sin-motor" }, { status: 502 });
  }
}
