"use client";

// Aplicación de DeepAsm 64: consulta del Estatuto Orgánico de la UAGRM y del
// Reglamento General y de Debates del ICU.
// 1) El motor NASM (en AWS) calcula el producto punto pregunta·artículo con SIMD.
//    Si el servidor no responde, la misma búsqueda se hace aquí en el navegador.
// 2) La respuesta la redacta una IA: Ollama si la computadora lo tiene; si no (por ejemplo
//    en un telefono), Google Gemini desde el servidor (/api/ia). Siempre cita los articulos.
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Activity, BookOpenCheck, Bot, Cpu, Search } from "lucide-react";
import { vectorPregunta, buscar, reordenar, articuloDirecto } from "@/lib/vectorizar.mjs";
import { conMiles } from "@/lib/ieee754";

const EJEMPLOS = [
  "¿Quiénes conforman el ICU?",
  "¿Cuánto tiempo tiene un consejero para hacer uso de la palabra?",
  "¿Cuál es el quórum para sesionar?",
  "Requisitos para ser Rector",
  "¿Cómo se elige la directiva del ICU?",
  "Artículo 1 del Estatuto",
];
const OLLAMA = "http://localhost:11434";
const SISTEMA =
  "Eres un asistente que responde preguntas sobre el Estatuto Orgánico de la UAGRM y el Reglamento General y de Debates del Ilustre Consejo Universitario (ICU). " +
  "Responde en español, en máximo 6 líneas, usando SOLO los artículos que se te entregan. Cita siempre el documento y el número, por ejemplo (Reglamento, Art. 51) o (Estatuto, Art. 25). " +
  "Si los artículos no responden la pregunta, dilo con claridad y no inventes.";

const nombreDoc = (a) => (a.sigla === "EO" ? "Estatuto" : "Reglamento");

export default function Normativa() {
  const [pregunta, setPregunta] = useState("");
  const [resultado, setResultado] = useState(null);
  const [respuesta, setRespuesta] = useState("");
  const [estadoIA, setEstadoIA] = useState("buscando");
  const [modelos, setModelos] = useState([]);
  const [modelo, setModelo] = useState("");
  const [cargando, setCargando] = useState(false);
  const [monitor, setMonitor] = useState(null);
  const [sesion, setSesion] = useState({ consultas: 0, articulos: {}, ultimas: [] });
  const local = useRef(null);

  useEffect(() => {
    fetch(`${OLLAMA}/api/tags`, { signal: AbortSignal.timeout(2500) })
      .then((r) => r.json())
      .then((j) => {
        const ms = (j.models || []).map((m) => m.name).filter((n) => !n.includes("embed"));
        setModelos(ms); setModelo(ms.find((n) => n.startsWith("qwen2.5")) || ms[0] || ""); setEstadoIA(ms.length ? "ok" : "sin-modelo");
      })
      .catch(() => {
        // Sin Ollama (telefono u otra PC): se usa la IA en la nube si el servidor tiene clave
        fetch("/api/ia").then((r) => r.json()).then((j) => setEstadoIA(j.disponible ? "nube" : "no")).catch(() => setEstadoIA("no"));
      });
    actualizarMonitor();
  }, []);

  async function actualizarMonitor() {
    try {
      const r = await fetch("/api/monitor", { cache: "no-store" });
      if (r.ok) setMonitor(await r.json());
    } catch {}
  }

  async function busquedaLocal(q) {
    if (!local.current) {
      const [m, b] = await Promise.all([fetch("/normas/modelo.json").then((r) => r.json()), fetch("/normas/indice.bin").then((r) => r.arrayBuffer())]);
      const dv = new DataView(b);
      local.current = { M: m, n: dv.getInt32(0, true), idx: new Float32Array(b, 16) };
    }
    const { M, n, idx } = local.current;
    const t0 = performance.now();
    let top = reordenar(q, buscar(vectorPregunta(q, M), idx, n, M.D, 40), M, M.normas, 5);
    const d = articuloDirecto(q, M.normas);
    if (d !== null) top = [{ i: d, s: 99 }, ...top.filter((t) => t.i !== d)].slice(0, 5);
    const ms = performance.now() - t0;
    return {
      pregunta: q, ms: +ms.toFixed(2), enNavegador: true,
      motor: { pasajes: n, dimensiones: M.D },
      articulos: top.map((t) => { const a = M.normas[t.i]; return { ...a, documento: a.doc, puntaje: +t.s.toFixed(4) }; }),
    };
  }

  async function consultar(q = pregunta) {
    q = q.trim(); if (q.length < 3) return;
    setPregunta(q); setCargando(true); setRespuesta(""); setResultado(null);
    let r;
    try {
      const res = await fetch("/api/consulta", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ pregunta: q }) });
      r = await res.json();
      if (!res.ok) throw new Error(r.error);
    } catch {
      r = await busquedaLocal(q);
    }
    setResultado(r); setCargando(false);
    if (r.monitor) setMonitor(r.monitor);
    setSesion((s) => {
      const art = { ...s.articulos };
      for (const a of r.articulos.slice(0, 3)) { const k = `${nombreDoc(a)} ${a.num}`; art[k] = (art[k] || 0) + 1; }
      return { consultas: s.consultas + 1, articulos: art, ultimas: [{ pregunta: q, primero: `${nombreDoc(r.articulos[0])} ${r.articulos[0].num}` }, ...s.ultimas].slice(0, 6) };
    });
    if (!r.enNavegador) actualizarMonitor();
    setRespuesta("");
    if (estadoIA === "ok") redactar(q, r.articulos);
    else if (estadoIA === "nube") redactarNube(q, r.articulos);
  }

  async function redactar(q, articulos) {
    const contexto = articulos.slice(0, 4).map((a) => `[${a.documento}, Art. ${a.num}${a.nombre ? " (" + a.nombre + ")" : ""}]\n${a.texto.slice(0, 1400)}`).join("\n\n");
    try {
      const res = await fetch(`${OLLAMA}/api/chat`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: modelo, stream: true, options: { temperature: 0.2 }, messages: [{ role: "system", content: SISTEMA }, { role: "user", content: `Artículos:\n${contexto}\n\nPregunta: ${q}` }] }),
      });
      const rd = res.body.getReader(), dec = new TextDecoder(); let txt = "", buf = "";
      for (;;) {
        const { done, value } = await rd.read(); if (done) break;
        buf += dec.decode(value, { stream: true }); const ls = buf.split("\n"); buf = ls.pop();
        for (const l of ls) if (l.trim()) { txt += JSON.parse(l).message?.content || ""; setRespuesta(txt); }
      }
    } catch { setRespuesta("No se pudo conectar con Ollama. Revisa la guía de instalación (docs/GUIA_IA_LOCAL.md)."); }
  }

  async function redactarNube(q, articulos) {
    try {
      const res = await fetch("/api/ia", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pregunta: q, articulos: articulos.slice(0, 4).map(({ documento, num, nombre, texto }) => ({ documento, num, nombre, texto })) }),
      });
      const j = await res.json();
      if (res.ok) setRespuesta(j.texto);
      else setRespuesta(j.error === "cupo" ? "La IA en la nube llegó a su límite gratuito por ahora. Abajo tienes los artículos que encontró el motor." : "La IA no respondió esta vez. Abajo tienes los artículos que encontró el motor.");
    } catch { setRespuesta("La IA no respondió esta vez. Abajo tienes los artículos que encontró el motor."); }
  }

  const masConsultados = monitor?.mas_consultados?.length ? monitor.mas_consultados : Object.entries(sesion.articulos).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const maxBarra = Math.max(1, ...masConsultados.map((x) => x[1]));

  return (
    <div className="normativa">
      <div className="normativa__col">
        <section className="historial">
          <h2><BookOpenCheck size={20} aria-hidden="true" /> Consulta del Estatuto y del Reglamento</h2>
          <p className="nota">Aplicación principal de DeepAsm 64: el motor en ensamblador x86-64 compara tu pregunta con los 361 artículos del Estatuto Orgánico de la UAGRM (246) y del Reglamento General y de Debates del ICU (115) usando instrucciones SIMD (movaps, mulps, addps) y te muestra el artículo que responde.</p>
          <details className="nota" style={{ marginTop: 8 }}>
            <summary style={{ cursor: "pointer", fontWeight: 600 }}>¿Cómo se preparó (entrenó) el motor para responder?</summary>
            <ol style={{ paddingLeft: 18, lineHeight: 1.6, marginTop: 6 }}>
              <li><strong>Extracción:</strong> se leyeron los PDF oficiales y se separó cada artículo (246 del Estatuto y 115 del Reglamento).</li>
              <li><strong>Pasajes:</strong> los artículos largos se partieron en 474 pasajes que se solapan, para no perder contexto.</li>
              <li><strong>Vocabulario y pesos BM25:</strong> cada palabra (normalizada, sin tildes y con su raíz) es una de las 2 308 dimensiones; las palabras raras pesan más (IDF).</li>
              <li><strong>Índice binario:</strong> cada pasaje se guardó como un vector de 2 308 reales de 32 bits (IEEE 754) en <code>indice.bin</code>.</li>
              <li><strong>Consulta:</strong> la pregunta se convierte en otro vector y el motor NASM calcula 474 productos punto con SIMD (4 reales por instrucción) y ordena los mejores con <code>comiss</code>.</li>
              <li><strong>Evaluación:</strong> con 14 preguntas de prueba, la respuesta correcta sale entre las 3 primeras en 12 casos.</li>
            </ol>
          </details>
          <form onSubmit={(e) => { e.preventDefault(); consultar(); }} style={{ display: "flex", gap: 8, marginTop: 12 }}>
            <input value={pregunta} onChange={(e) => setPregunta(e.target.value)} placeholder="Escribe tu pregunta…" maxLength={300}
              style={{ flex: 1, padding: "10px 12px", borderRadius: 10, border: "1px solid #cfd8e3", fontSize: 16 }} />
            <button className="boton-principal" type="submit" disabled={cargando}><Search size={16} aria-hidden="true" /> {cargando ? "Buscando…" : "Consultar"}</button>
          </form>
          <div className="atajos" style={{ marginTop: 10 }}>
            {EJEMPLOS.map((e) => <button key={e} type="button" className="atajo" onClick={() => consultar(e)}>{e}</button>)}
          </div>
        </section>

        {resultado && (
          <motion.section className="historial" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
            <h2><Bot size={20} aria-hidden="true" /> Respuesta</h2>
            {estadoIA === "ok" || estadoIA === "nube" ? (
              <>
                <p style={{ whiteSpace: "pre-wrap", lineHeight: 1.55 }}>{respuesta || (estadoIA === "ok" ? "Redactando con el modelo local…" : "Redactando con la IA (Gemini)…")}</p>
                <p className="nota" style={{ marginTop: 4 }}>{estadoIA === "ok" ? "Redactado por IA local (Ollama)" : "Redactado por IA en la nube (Google Gemini)"} a partir de los artículos que encontró el motor NASM. Verifica siempre el artículo original.</p>
              </>
            ) : (
              <p className="nota">Para una respuesta redactada instala Ollama en esta computadora (ver guía). Abajo tienes los artículos que encontró el motor.</p>
            )}
            {resultado.articulos.map((a, k) => (
              <motion.details key={`${a.sigla}${a.num}`} open={k === 0} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: k * 0.07 }}
                style={{ border: "1px solid #d5dbe5", borderRadius: 10, padding: "10px 12px", marginTop: 10 }}>
                <summary style={{ cursor: "pointer", fontWeight: 600 }}>
                  {a.documento} — Art. {a.num}{a.nombre ? ` (${a.nombre})` : ""} <span className="nota">· puntaje {a.puntaje >= 99 ? "directo" : a.puntaje.toFixed(2)}</span>
                </summary>
                <p className="nota" style={{ margin: "6px 0" }}>{[a.capitulo, a.seccion].filter(Boolean).join(" · ")}</p>
                <p style={{ lineHeight: 1.55 }}>{a.texto}</p>
              </motion.details>
            ))}
          </motion.section>
        )}
      </div>

      <div className="normativa__col">
        <section className="historial">
          <h2><Cpu size={20} aria-hidden="true" /> Motor de búsqueda</h2>
          <div className="cifras">
            <div className="dato"><span className="visor__etiqueta">Pasajes comparados</span><span className="cifra">{resultado ? conMiles(resultado.motor.pasajes) : "474"}</span></div>
            <div className="dato"><span className="visor__etiqueta">Dimensiones por vector</span><span className="cifra">{resultado ? conMiles(resultado.motor.dimensiones) : "≈2 300"}</span></div>
            <div className="dato"><span className="visor__etiqueta">{resultado?.motor?.ciclos ? "Ciclos RDTSC (NASM)" : "Tiempo"}</span><span className="cifra">{resultado ? (resultado.motor.ciclos ? conMiles(resultado.motor.ciclos) : `${resultado.ms} ms`) : "—"}</span></div>
            <div className="dato"><span className="visor__etiqueta">Dónde se calculó</span><span className="cifra">{resultado ? (resultado.enNavegador ? "Navegador" : "Motor NASM") : "—"}</span></div>
          </div>
          <p className="nota" style={{ marginTop: 8 }}>
            IA: {estadoIA === "ok" ? `local, conectada (${modelo})` : estadoIA === "nube" ? "Google Gemini (en la nube)" : estadoIA === "buscando" ? "buscando…" : "no disponible — la búsqueda funciona igual"}
            {modelos.length > 1 && (
              <select value={modelo} onChange={(e) => setModelo(e.target.value)} style={{ marginLeft: 8 }}>{modelos.map((m) => <option key={m}>{m}</option>)}</select>
            )}
          </p>
        </section>

        <section className="historial">
          <h2><Activity size={20} aria-hidden="true" /> Monitor de consultas</h2>
          <div className="cifras">
            <div className="dato"><span className="visor__etiqueta">Consultas {monitor ? "(servidor)" : "(esta sesión)"}</span><span className="cifra">{monitor ? monitor.consultas : sesion.consultas}</span></div>
            {monitor && <div className="dato"><span className="visor__etiqueta">Ciclos promedio</span><span className="cifra">{conMiles(monitor.ciclos_promedio)}</span></div>}
          </div>
          <p className="nota" style={{ margin: "10px 0 4px" }}>Artículos más consultados</p>
          {masConsultados.length === 0 && <p className="vacio">Aún no hay consultas.</p>}
          {masConsultados.map(([k, v]) => (
            <div key={k} style={{ display: "grid", gridTemplateColumns: "130px 1fr 30px", gap: 8, alignItems: "center", margin: "4px 0" }}>
              <span style={{ fontSize: 14 }}>{k.replace(/^EO /, "Estatuto ").replace(/^RD /, "Reglamento ")}</span>
              <div style={{ background: "#eaf0f8", borderRadius: 6, height: 12 }}><motion.div initial={{ width: 0 }} animate={{ width: `${(100 * v) / maxBarra}%` }} style={{ background: "#0b2e5c", height: 12, borderRadius: 6 }} /></div>
              <strong style={{ fontSize: 14 }}>{v}</strong>
            </div>
          ))}
          <p className="nota" style={{ margin: "12px 0 4px" }}>Últimas preguntas</p>
          <ul style={{ paddingLeft: 18, lineHeight: 1.6 }}>
            {(monitor?.ultimas || sesion.ultimas).slice(0, 6).map((u, k) => <li key={k}>{u.pregunta} <span className="nota">→ {u.primero}</span></li>)}
          </ul>
        </section>
      </div>
    </div>
  );
}
