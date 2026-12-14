"use client";

// Aplicación principal de DeepAsm 64: consulta del Estatuto Orgánico de la UAGRM y del
// Reglamento General y de Debates del ICU.
// La respuesta llega en dos partes:
//  1) Respuesta de la IA: Gemini en la nube (o Ollama si esta computadora lo tiene)
//     redacta usando SOLO los artículos que encontró el motor, y los cita.
//  2) Respuesta del motor entrenado: el motor NASM (SIMD: movaps, mulps, addps) compara la
//     pregunta con los 475 pasajes del índice BM25 y devuelve los artículos con su puntaje.
// Búsqueda inteligente: antes de buscar, Gemini lee la pregunta (y la conversación previa) con el
// mapa de capítulos y la reescribe con el vocabulario de la normativa; el motor NASM sigue siendo
// el que busca y ordena. Se puede seguir preguntando como en un chat.
// La pregunta se puede dictar por voz; la respuesta y los artículos se pueden escuchar y copiar.
import { useCallback, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Activity, BookOpenCheck, Bot, Check, Copy, Cpu, Library, MessageCircle, Mic, MicOff, RotateCcw, Search, Send, Sparkles, Square, Volume2 } from "lucide-react";
import { vectorPregunta, buscar, reordenar, articuloDirecto, resaltar } from "@/lib/vectorizar.mjs";
import { conMiles } from "@/lib/ieee754";
import { guardarConsulta } from "@/lib/sesion";

const EJEMPLOS = [
  "¿Quiénes conforman el ICU?",
  "¿Cuánto tiempo tiene un consejero para hacer uso de la palabra?",
  "¿Cuál es el quórum para sesionar?",
  "Requisitos para ser Rector",
  "¿Cómo se elige la directiva del ICU?",
  "¿La universidad es gratuita?",
];
const OLLAMA = "http://localhost:11434";
const SISTEMA =
  "Eres un asistente que responde preguntas sobre el Estatuto Orgánico de la UAGRM y el Reglamento General y de Debates del Ilustre Consejo Universitario (ICU). " +
  "Responde en español, en máximo 6 líneas, usando SOLO los artículos que se te entregan. Cita siempre el documento y el número, por ejemplo (Reglamento, Art. 51) o (Estatuto, Art. 25). " +
  "Si los artículos no responden la pregunta, dilo con claridad y no inventes.";

const nombreDoc = (a) => (a.sigla === "EO" ? "Estatuto" : "Reglamento");
const claveArt = (a) => `${a.sigla}-${a.num}`;

// Separa la respuesta de la IA en texto y citas «(Reglamento, Art. 51)» para enlazarlas al artículo.
function trozosConCitas(texto, articulos) {
  const re = /\(([^()]*?(Estatuto|Reglamento)[^()]*?Art\.?\s*(\d+)[^()]*)\)/gi;
  const partes = []; let ultimo = 0; let m;
  while ((m = re.exec(texto))) {
    if (m.index > ultimo) partes.push({ texto: texto.slice(ultimo, m.index) });
    const sigla = /estatuto/i.test(m[2]) ? "EO" : "RD";
    const art = articulos.find((a) => a.sigla === sigla && String(a.num) === m[3]);
    partes.push({ cita: `${sigla === "EO" ? "Estatuto" : "Reglamento"}, Art. ${m[3]}`, destino: art ? claveArt(art) : null });
    ultimo = m.index + m[0].length;
  }
  if (ultimo < texto.length) partes.push({ texto: texto.slice(ultimo) });
  return partes;
}

// ---------- texto del artículo: resaltado, copiar, explorar ----------
const rutaArticulo = (a) => [a.titulo, a.capitulo, a.seccion].filter(Boolean).join(" › ");
const textoArticulo = (a, conRuta = true) =>
  `${a.documento || a.doc}, Artículo ${a.num}${a.nombre ? ` (${a.nombre})` : ""}\n${conRuta && rutaArticulo(a) ? rutaArticulo(a) + "\n" : ""}\n${a.texto}`;

async function copiarTexto(t) {
  try { await navigator.clipboard.writeText(t); return true; } catch {}
  const ta = document.createElement("textarea"); ta.value = t; ta.style.position = "fixed"; ta.style.opacity = "0";
  document.body.appendChild(ta); ta.select();
  let ok = false; try { ok = document.execCommand("copy"); } catch {}
  document.body.removeChild(ta); return ok;
}

function BotonCopiar({ articulo }) {
  const [ok, setOk] = useState(false);
  return (
    <button type="button" className="boton-escuchar" onClick={async () => { if (await copiarTexto(textoArticulo(articulo))) { setOk(true); setTimeout(() => setOk(false), 1800); } }}>
      {ok ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />} {ok ? "¡Copiado!" : "Copiar artículo"}
    </button>
  );
}

// Texto COMPLETO del artículo: palabras de la pregunta subrayadas, frase que mejor responde en amarillo.
function TextoResaltado({ texto, pregunta }) {
  const partes = resaltar(texto, pregunta);
  return (
    <p className="articulo__texto">
      {partes.map(([t, f], k) => (f.m || f.s)
        ? <mark key={k} className={`${f.m ? "resalta-palabra" : ""} ${f.s ? "resalta-frase" : ""}`}>{t}</mark>
        : t)}
    </p>
  );
}

// Explorador: documento › capítulo › artículo, con el texto completo.
function Explorador({ cargar }) {
  const [M, setM] = useState(null);
  const [sigla, setSigla] = useState("EO");
  const [cap, setCap] = useState("");
  const [num, setNum] = useState(null);
  const [abierto, setAbierto] = useState(false);
  useEffect(() => { if (abierto && !M) cargar().then((x) => setM(x.M)); }, [abierto, M, cargar]);
  const cap0 = (a) => [a.titulo, a.capitulo].filter(Boolean).join(" › ") || "Sin capítulo";
  let cuerpo = <p className="carril__fuente">Cargando los 361 artículos…</p>;
  if (M) {
    const delDoc = M.normas.filter((a) => a.sigla === sigla);
    const capitulos = [...new Set(delDoc.map(cap0))];
    const capActual = capitulos.includes(cap) ? cap : capitulos[0];
    const lista = delDoc.filter((a) => cap0(a) === capActual);
    const art = lista.find((a) => a.num === num) || lista[0];
    cuerpo = (
      <>
        <div className="explorador__filtros">
          <label>Documento
            <select value={sigla} onChange={(e) => { setSigla(e.target.value); setCap(""); setNum(null); }}>
              <option value="EO">Estatuto Orgánico ({M.normas.filter((a) => a.sigla === "EO").length} artículos)</option>
              <option value="RD">Reglamento de Debates ({M.normas.filter((a) => a.sigla === "RD").length} artículos)</option>
            </select>
          </label>
          <label>Capítulo
            <select value={capActual} onChange={(e) => { setCap(e.target.value); setNum(null); }}>
              {capitulos.map((c) => <option key={c}>{c}</option>)}
            </select>
          </label>
        </div>
        <div className="explorador__numeros">
          {lista.map((a) => <button key={a.num} type="button" className="sugerencia-clara" aria-pressed={art && a.num === art.num} onClick={() => setNum(a.num)}>Art. {a.num}</button>)}
        </div>
        {art && (
          <article className="explorador__articulo">
            <h4>{art.doc}, Art. {art.num}{art.nombre ? ` · ${art.nombre}` : ""}</h4>
            <p className="articulo__ubicacion">{rutaArticulo(art)}</p>
            <p className="articulo__texto">{art.texto}</p>
            <div className="articulo__acciones"><BotonCopiar articulo={{ ...art, documento: art.doc }} /></div>
          </article>
        )}
      </>
    );
  }
  return (
    <details className="explicacion explorador" onToggle={(e) => setAbierto(e.currentTarget.open)}>
      <summary><Library size={16} aria-hidden="true" /> Explorar por capítulo</summary>
      {abierto && cuerpo}
    </details>
  );
}

export default function Normativa() {
  const [pregunta, setPregunta] = useState("");
  const [resultado, setResultado] = useState(null);
  const [respuesta, setRespuesta] = useState("");
  const [estadoRespuesta, setEstadoRespuesta] = useState("espera"); // espera | redactando | lista | error
  const [estadoIA, setEstadoIA] = useState("buscando");
  const [modelo, setModelo] = useState("");
  const [cargando, setCargando] = useState(false);
  const [monitor, setMonitor] = useState(null);
  const [abierto, setAbierto] = useState(null);
  const [escuchando, setEscuchando] = useState(false);
  const [hablando, setHablando] = useState(null); // "ia" o la clave del artículo
  const [vozDisponible, setVozDisponible] = useState({ dictar: false, leer: false });
  const [guardado, setGuardado] = useState("");
  const [avisoVoz, setAvisoVoz] = useState("");
  const [entendida, setEntendida] = useState(null);   // lo que la IA entendió de la pregunta
  const [historial, setHistorial] = useState([]);     // conversación: [{pregunta, respuesta}]
  const [seguimiento, setSeguimiento] = useState("");
  const [paso, setPaso] = useState("");
  const reconocedor = useRef(null);
  const local = useRef(null);
  const ultimaPregunta = useRef("");

  useEffect(() => {
    setVozDisponible({
      dictar: typeof window !== "undefined" && Boolean(window.SpeechRecognition || window.webkitSpeechRecognition),
      leer: typeof window !== "undefined" && "speechSynthesis" in window,
    });
    fetch(`${OLLAMA}/api/tags`, { signal: AbortSignal.timeout(2500) })
      .then((r) => r.json())
      .then((j) => {
        const ms = (j.models || []).map((m) => m.name).filter((n) => !n.includes("embed"));
        if (!ms.length) throw new Error("sin modelo");
        setModelo(ms.find((n) => n.startsWith("qwen2.5")) || ms[0]); setEstadoIA("local");
      })
      .catch(() => fetch("/api/ia").then((r) => r.json()).then((j) => setEstadoIA(j.disponible ? "nube" : "no")).catch(() => setEstadoIA("no")));
    return () => { try { window.speechSynthesis?.cancel(); } catch {} };
  }, []);

  // "Preguntar otra vez" desde Mis consultas
  const consultarRef = useRef(null);
  consultarRef.current = consultar;
  useEffect(() => {
    const otra = (e) => { window.scrollTo({ top: 0, behavior: "smooth" }); consultarRef.current?.(e.detail); };
    window.addEventListener("deepasm:consultar", otra);
    return () => window.removeEventListener("deepasm:consultar", otra);
  }, []);

  // ---------- voz ----------
  function dictar() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return;
    if (escuchando) { reconocedor.current?.stop(); return; }
    const r = new SR();
    r.lang = "es-BO"; r.interimResults = true; r.maxAlternatives = 1;
    let final = "";
    r.onresult = (e) => {
      let texto = "";
      for (const res of e.results) texto += res[0].transcript;
      final = texto; setPregunta(texto);
    };
    r.onend = () => { setEscuchando(false); if (final.trim().length >= 3) consultar(final); };
    r.onerror = (e) => {
      setEscuchando(false);
      if (e.error === "not-allowed") setAvisoVoz("Permite el micrófono para dictar la pregunta.");
      else if (e.error !== "no-speech" && e.error !== "aborted") setAvisoVoz("Este navegador no permite dictar. Prueba con Chrome o escribe la pregunta.");
    };
    setAvisoVoz("");
    reconocedor.current = r; setEscuchando(true);
    try { r.start(); } catch { setEscuchando(false); }
  }

  // Lee en voz alta un texto (la respuesta de la IA o un artículo). Un segundo toque lo detiene.
  function hablar(id, texto) {
    const s = window.speechSynthesis;
    s.cancel();
    if (hablando === id) { setHablando(null); return; }
    const limpio = texto.replace(/\(([^)]*)\)/g, ", $1,").replace(/Art\./g, "artículo");
    const u = new SpeechSynthesisUtterance(limpio);
    u.lang = "es-ES";
    const voz = s.getVoices().find((v) => v.lang?.startsWith("es"));
    if (voz) u.voice = voz;
    u.rate = 1; u.onend = () => setHablando(null); u.onerror = () => setHablando(null);
    s.speak(u); setHablando(id);
  }
  const escuchar = () => hablar("ia", respuesta);

  // ---------- motor ----------
  const cargarIndice = useCallback(async () => {
    if (!local.current) {
      const [m, b] = await Promise.all([fetch("/normas/modelo.json").then((r) => r.json()), fetch("/normas/indice.bin").then((r) => r.arrayBuffer())]);
      const dv = new DataView(b);
      local.current = { M: m, n: dv.getInt32(0, true), idx: new Float32Array(b, 16) };
    }
    return local.current;
  }, []);

  async function busquedaLocal(q) {
    const { M, n, idx } = await cargarIndice();
    const t0 = performance.now();
    let top = reordenar(q, buscar(vectorPregunta(q, M), idx, n, M.D, 40), M, M.normas, 5);
    const d = articuloDirecto(q, M.normas);
    if (d !== null) top = [{ i: d, s: 99 }, ...top.filter((t) => t.i !== d)].slice(0, 5);
    return {
      pregunta: q, ms: +(performance.now() - t0).toFixed(2), enNavegador: true,
      motor: { pasajes: n, dimensiones: M.D, donde: "Navegador (respaldo)" },
      articulos: top.map((t) => { const a = M.normas[t.i]; return { ...a, documento: a.doc, puntaje: +t.s.toFixed(4) }; }),
    };
  }

  // Pide a la IA que entienda la pregunta (con la conversación previa) antes de que el motor busque.
  async function entender(q, previo) {
    try {
      const res = await fetch("/api/ia", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ modo: "expandir", pregunta: q, historial: previo }), signal: AbortSignal.timeout(8000),
      });
      const j = await res.json();
      return res.ok ? j : null;
    } catch { return null; }
  }

  // conversacion = true: pregunta de seguimiento (mantiene el chat); false: conversación nueva.
  async function consultar(q = pregunta, conversacion = false) {
    q = q.trim(); if (q.length < 3 || cargando) return;
    try { window.speechSynthesis?.cancel(); } catch {}
    const previo = conversacion ? historial : [];
    if (!conversacion) setHistorial([]);
    setHablando(null); setPregunta(conversacion ? pregunta : q); setCargando(true); setRespuesta(""); setResultado(null); setGuardado(""); setEntendida(null);
    ultimaPregunta.current = q;
    let ayuda = null;
    if (estadoIA === "nube") { setPaso("La IA está entendiendo tu pregunta…"); ayuda = await entender(q, previo); setEntendida(ayuda); }
    setPaso("El motor NASM está comparando tu pregunta con los 475 pasajes…");
    let r;
    try {
      const res = await fetch("/api/consulta", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ pregunta: q, extra: ayuda ? `${ayuda.consulta} ${ayuda.claves}` : "", sugeridos: ayuda?.articulos || [] }),
      });
      r = await res.json();
      if (!res.ok) throw new Error(r.error);
    } catch {
      r = await busquedaLocal(ayuda ? `${q} ${ayuda.consulta} ${ayuda.claves}` : q);
    }
    r.preguntaVista = q;
    setResultado(r); setCargando(false); setPaso(""); setAbierto(r.articulos[0] ? claveArt(r.articulos[0]) : null);
    if (r.monitor) setMonitor(r.monitor);
    let texto = "";
    if (estadoIA === "local") texto = await redactarLocal(q, r.articulos);
    else if (estadoIA === "nube") texto = await redactarNube(ayuda?.consulta && conversacion ? `${q} (${ayuda.consulta})` : q, r.articulos, previo);
    if (ultimaPregunta.current !== q) return;
    setHistorial([...previo, { pregunta: q, respuesta: texto }]);
    const donde = await guardarConsulta({ pregunta: q, respuesta_ia: texto, articulos: r.articulos.slice(0, 3).map((a) => `${nombreDoc(a)} ${a.num}`), ciclos: r.motor?.ciclos });
    setGuardado(donde === "nube" ? "Guardado en tu historial" : "Guardado en este dispositivo");
  }

  async function redactarNube(q, articulos, previo = []) {
    setEstadoRespuesta("redactando");
    try {
      const res = await fetch("/api/ia", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pregunta: q, historial: previo, articulos: articulos.slice(0, 4).map(({ documento, num, nombre, texto }) => ({ documento, num, nombre, texto })) }),
      });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error);
      setRespuesta(j.texto); setEstadoRespuesta("lista"); return j.texto;
    } catch (e) {
      setRespuesta(e.message === "cupo" ? "La IA llegó a su límite gratuito por ahora. La respuesta del motor sigue disponible al lado." : "La IA no respondió esta vez. La respuesta del motor sigue disponible al lado.");
      setEstadoRespuesta("error"); return "";
    }
  }

  async function redactarLocal(q, articulos) {
    setEstadoRespuesta("redactando");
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
      setEstadoRespuesta("lista"); return txt;
    } catch { setRespuesta("No se pudo conectar con Ollama en esta computadora."); setEstadoRespuesta("error"); return ""; }
  }

  function irAlArticulo(destino) {
    if (!destino) return;
    setAbierto(destino);
    document.getElementById(`art-${destino}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  const maxPuntaje = resultado ? Math.max(...resultado.articulos.filter((a) => a.puntaje < 99).map((a) => a.puntaje), 0.0001) : 1;
  const nombreIA = estadoIA === "local" ? `IA local (${modelo})` : "Google Gemini";

  return (
    <div className="consulta">
      {/* ---------- pregunta ---------- */}
      <section className="consulta__pregunta" aria-labelledby="titulo-consulta">
        <div className="consulta__encabezado">
          <div>
            <h1 id="titulo-consulta" className="consulta__titulo">Pregúntale al Estatuto y al Reglamento del ICU</h1>
            <p className="consulta__bajada">Escribe o dicta tu pregunta. Te respondemos con el artículo exacto de la normativa de la UAGRM.</p>
          </div>
          <pre className="mini-consola" aria-hidden="true" translate="no">
            <span className="mini-consola__archivo">motor/consulta.asm</span>{"\n"}
            <span className="mini-consola__k">movaps</span> xmm1, [rsi]{"\n"}
            <span className="mini-consola__k">mulps </span> xmm1, [rdi]{"\n"}
            <span className="mini-consola__k">addps </span> xmm0, xmm1{"\n"}
            <span className="mini-consola__c">; 475 pasajes × 2 312 reales</span>
          </pre>
        </div>
        <form className="barra-pregunta" onSubmit={(e) => { e.preventDefault(); consultar(); }}>
          <Search className="barra-pregunta__lupa" size={20} aria-hidden="true" />
          <input value={pregunta} onChange={(e) => setPregunta(e.target.value)} placeholder={escuchando ? "Te escucho…" : "Ej.: ¿cuál es el quórum del ICU?…"} name="pregunta" autoComplete="off"
            maxLength={300} aria-label="Tu pregunta" enterKeyHint="search" />
          {vozDisponible.dictar && (
            <button type="button" className={`barra-pregunta__voz${escuchando ? " barra-pregunta__voz--activa" : ""}`} onClick={dictar}
              aria-label={escuchando ? "Detener dictado" : "Dictar la pregunta"} aria-pressed={escuchando}>
              {escuchando ? <MicOff size={20} aria-hidden="true" /> : <Mic size={20} aria-hidden="true" />}
            </button>
          )}
          <button type="submit" className="barra-pregunta__enviar" disabled={cargando}>{cargando ? "Buscando…" : "Consultar"}</button>
        </form>
        {avisoVoz && <p className="aviso-voz" role="status">{avisoVoz}</p>}
        <div className="sugerencias" aria-label="Preguntas de ejemplo">
          {EJEMPLOS.map((e) => <button key={e} type="button" className="sugerencia" onClick={() => consultar(e)}>{e}</button>)}
        </div>
      </section>

      {/* ---------- respuestas ---------- */}
      {!resultado && !cargando && (
        <section className="pasos" aria-label="Cómo responde la aplicación">
          <ol>
            <li><span className="pasos__n">1</span><strong>Preguntas</strong><span>Escribe o dicta con tus palabras. La IA la entiende y la pasa al lenguaje de la normativa.</span></li>
            <li><span className="pasos__n">2</span><strong>El motor busca</strong><span>El binario NASM compara tu pregunta con los 475 pasajes, 4 números por instrucción.</span></li>
            <li><span className="pasos__n">3</span><strong>Recibes el artículo</strong><span>La IA explica citando el artículo; abajo tienes el texto oficial completo.</span></li>
          </ol>
        </section>
      )}
      {cargando && <p className="consulta__cargando" role="status" aria-live="polite">{paso || "El motor NASM está comparando tu pregunta con los 475 pasajes…"}</p>}

      <AnimatePresence>
        {resultado && (
          <motion.div className="carriles" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            {/* carril 1: IA */}
            <section className="carril carril--ia" aria-labelledby="titulo-ia">
              <header className="carril__cabecera">
                <span className="carril__icono" aria-hidden="true"><Bot size={18} /></span>
                <div>
                  <h3 id="titulo-ia">Respuesta de la IA</h3>
                  <p className="carril__fuente">{estadoIA === "no" ? "IA no disponible en este servidor" : `Redactada por ${nombreIA} solo con los artículos que encontró el motor`}</p>
                </div>
                {vozDisponible.leer && estadoRespuesta === "lista" && (
                  <button type="button" className="boton-escuchar" onClick={escuchar} aria-pressed={hablando === "ia"}>
                    {hablando === "ia" ? <><Square size={14} aria-hidden="true" /> Detener</> : <><Volume2 size={16} aria-hidden="true" /> Escuchar</>}
                  </button>
                )}
              </header>
              {historial.length > 0 && (
                <ol className="chat" aria-label="Conversación anterior">
                  {historial.filter((t) => t.pregunta !== resultado.preguntaVista).map((t, k) => (
                    <li key={k}><p className="chat__pregunta">{t.pregunta}</p>{t.respuesta && <p className="chat__respuesta">{t.respuesta}</p>}</li>
                  ))}
                </ol>
              )}
              {historial.length > 0 && <p className="chat__actual">{resultado.preguntaVista}</p>}
              {estadoIA === "no" ? (
                <p className="carril__texto carril__texto--suave">Lee la respuesta del motor entrenado: allí está el artículo que responde tu pregunta.</p>
              ) : estadoRespuesta === "redactando" && !respuesta ? (
                <div className="redactando" role="status"><span /><span /><span /> Redactando la respuesta…</div>
              ) : (
                <p className={`carril__texto${estadoRespuesta === "error" ? " carril__texto--suave" : ""}`}>
                  {trozosConCitas(respuesta, resultado.articulos).map((p, k) => p.cita
                    ? <button key={k} type="button" className="cita" onClick={() => irAlArticulo(p.destino)} disabled={!p.destino}>{p.cita}</button>
                    : <span key={k}>{p.texto}</span>)}
                </p>
              )}
              {estadoIA === "nube" && estadoRespuesta !== "redactando" && (
                <form className="seguimiento" onSubmit={(e) => { e.preventDefault(); const t = seguimiento; setSeguimiento(""); consultar(t, true); }}>
                  <MessageCircle size={17} aria-hidden="true" />
                  <input value={seguimiento} onChange={(e) => setSeguimiento(e.target.value)} placeholder="Sigue preguntando sobre esto…" aria-label="Pregunta de seguimiento" name="seguimiento" autoComplete="off" maxLength={300} />
                  <button type="submit" aria-label="Enviar pregunta de seguimiento" disabled={seguimiento.trim().length < 3 || cargando}><Send size={16} aria-hidden="true" /></button>
                </form>
              )}
              <p className="carril__aviso" aria-live="polite">La IA puede equivocarse: confirma siempre en el artículo original.{guardado && <> · {guardado}</>}
                {historial.length > 1 && <> · <button type="button" className="enlace" onClick={() => { setHistorial([]); setResultado(null); setPregunta(""); }}><RotateCcw size={12} aria-hidden="true" /> Nueva conversación</button></>}
              </p>
            </section>

            {/* carril 2: motor entrenado */}
            <section className="carril carril--motor" aria-labelledby="titulo-motor">
              <header className="carril__cabecera">
                <span className="carril__icono carril__icono--motor" aria-hidden="true"><Cpu size={18} /></span>
                <div>
                  <h3 id="titulo-motor">Respuesta del motor entrenado</h3>
                  <p className="carril__fuente">{resultado.enNavegador ? "Calculada en tu navegador (respaldo)" : "Motor NASM x86-64 con SIMD, en la nube"}</p>
                </div>
              </header>
              {entendida && (
                <p className="entendida"><Sparkles size={15} aria-hidden="true" /> <span>Búsqueda ampliada por la IA: <em>{entendida.consulta}</em></span></p>
              )}
              <dl className="medidores">
                <div><dt>Pasajes comparados</dt><dd>{conMiles(resultado.motor.pasajes)}</dd></div>
                <div><dt>Dimensiones</dt><dd>{conMiles(resultado.motor.dimensiones)}</dd></div>
                <div><dt>{resultado.motor.ciclos ? "Ciclos de reloj" : "Tiempo"}</dt><dd>{resultado.motor.ciclos ? conMiles(resultado.motor.ciclos) : `${resultado.ms} ms`}</dd></div>
              </dl>
              <ol className="ranking">
                {resultado.articulos.map((a, k) => {
                  const id = claveArt(a); const directo = a.puntaje >= 99;
                  return (
                    <li key={id} id={`art-${id}`} className={`ranking__item${abierto === id ? " ranking__item--abierto" : ""}`}>
                      <button type="button" className="ranking__boton" onClick={() => setAbierto(abierto === id ? null : id)} aria-expanded={abierto === id}>
                        <span className="ranking__puesto">{k + 1}</span>
                        <span className="ranking__nombre">
                          <strong>{nombreDoc(a)}, Art. {a.num}</strong>{a.nombre ? ` · ${a.nombre}` : ""}
                          {a.ia && <span className="etiqueta-ia">{a.soloIA ? "sugerido por la IA" : "la IA también lo sugirió"}</span>}
                          <span className="ranking__barra" aria-hidden="true"><span style={{ width: directo ? "100%" : `${a.soloIA ? 6 : Math.max(6, Math.min(100, (100 * a.puntaje) / maxPuntaje))}%` }} /></span>
                        </span>
                        <span className="ranking__puntaje">{directo ? "directo" : a.soloIA ? "IA" : a.puntaje.toFixed(2)}</span>
                      </button>
                      {abierto === id && (
                        <motion.div className="articulo" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}>
                          <p className="articulo__ubicacion">{a.documento}{rutaArticulo(a) ? ` › ${rutaArticulo(a)}` : ""}</p>
                          <TextoResaltado texto={a.texto} pregunta={resultado.preguntaVista} />
                          <p className="leyenda"><span className="resalta-palabra">Subrayado</span>: palabras de tu pregunta · <span className="resalta-frase">amarillo</span>: la frase que mejor responde</p>
                          <div className="articulo__acciones">
                            <BotonCopiar articulo={a} />
                          {vozDisponible.leer && (
                            <>
                              <button type="button" className="boton-escuchar" aria-pressed={hablando === id}
                                onClick={() => hablar(id, `${a.documento}, artículo ${a.num}. ${a.nombre ? a.nombre + ". " : ""}${a.texto}`)}>
                                {hablando === id ? <><Square size={14} aria-hidden="true" /> Detener</> : <><Volume2 size={16} aria-hidden="true" /> Escuchar el artículo</>}
                              </button>
                            </>
                          )}
                          </div>
                        </motion.div>
                      )}
                    </li>
                  );
                })}
              </ol>
              <p className="carril__aviso">Puntaje BM25: producto punto entre tu pregunta y cada pasaje, calculado de 4 en 4 con mulps y addps.</p>
            </section>
          </motion.div>
        )}
      </AnimatePresence>

      <Explorador cargar={cargarIndice} />

      {/* ---------- cómo funciona + monitor ---------- */}
      <div className="consulta__pie">
        <details className="explicacion">
          <summary>¿Cómo se entrenó el motor para responder?</summary>
          <ol>
            <li><strong>Extracción:</strong> se leyeron los PDF oficiales y se separó cada artículo: 246 del Estatuto y 115 del Reglamento.</li>
            <li><strong>Pasajes:</strong> los artículos largos se partieron en 475 pasajes que se solapan, para no perder contexto.</li>
            <li><strong>Vocabulario BM25:</strong> cada palabra normalizada es una de las 2 312 dimensiones; las palabras raras pesan más.</li>
            <li><strong>Índice IEEE 754:</strong> cada pasaje se guardó como un vector de 2 312 reales de 32 bits en <code>indice.bin</code>.</li>
            <li><strong>Consulta:</strong> la pregunta se vuelve otro vector y el motor NASM calcula 475 productos punto con SIMD.</li>
            <li><strong>Evaluación:</strong> con 14 preguntas de prueba, la respuesta correcta sale entre las 3 primeras en 12.</li>
          </ol>
        </details>
        {monitor && (
          <section className="monitor" aria-labelledby="titulo-monitor">
            <h3 id="titulo-monitor"><Activity size={16} aria-hidden="true" /> Lo más consultado hoy</h3>
            <p className="monitor__resumen">{conMiles(monitor.consultas)} consultas · {conMiles(monitor.ciclos_promedio)} ciclos de reloj en promedio</p>
            <ul>
              {monitor.mas_consultados.slice(0, 5).map(([k, v]) => (
                <li key={k}><span>{k.replace(/^EO /, "Estatuto, Art. ").replace(/^RD /, "Reglamento, Art. ")}</span><span>{v}</span></li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}
