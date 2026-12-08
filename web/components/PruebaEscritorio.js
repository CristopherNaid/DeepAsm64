"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { FileCode2, FileDown, Play, RotateCcw, SkipBack, SkipForward, TriangleAlert } from "lucide-react";
import { EJEMPLOS, ejecutar, generarLatex, gruposRegistros, hex } from "@/lib/simulador.mjs";

const CAMPOS = [
  { id: "nombre", etiqueta: "Nombre completo", ejemplo: "Rosa Cruz José María" },
  { id: "registro", etiqueta: "Registro", ejemplo: "225003015" },
  { id: "grupo", etiqueta: "Grupo", ejemplo: "MV" },
  { id: "carrera", etiqueta: "Carrera", ejemplo: "Ing. Sistemas" },
  { id: "materia", etiqueta: "Materia", ejemplo: "Programación Ensamblador" },
  { id: "docente", etiqueta: "Docente", ejemplo: "MSc. Ing. Valentín Guzmán Flores" },
  { id: "titulo", etiqueta: "Título del ejercicio", ejemplo: "Suma de un arreglo con LOOP" },
];

const VACIO = { nombre: "", registro: "", grupo: "", carrera: "Ing. Sistemas", materia: "Programación Ensamblador", docente: "MSc. Ing. Valentín Guzmán Flores", titulo: "" };

function leerGuardado() {
  try {
    const t = window.localStorage.getItem("deepasm64-alumno");
    return t ? { ...VACIO, ...JSON.parse(t) } : VACIO;
  } catch {
    return VACIO;
  }
}

function descargar(nombre, contenido, tipo) {
  const url = URL.createObjectURL(contenido instanceof Blob ? contenido : new Blob([contenido], { type: tipo }));
  const a = document.createElement("a");
  a.href = url;
  a.download = nombre;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function PruebaEscritorio() {
  const [codigo, setCodigo] = useState(EJEMPLOS[0].codigo);
  const [ejemplo, setEjemplo] = useState(EJEMPLOS[0].id);
  const [datos, setDatos] = useState(VACIO);
  const [vista, setVista] = useState("memoria");
  const [paso, setPaso] = useState(null);
  const [generando, setGenerando] = useState(false);
  const [mensaje, setMensaje] = useState(null);
  const lineas = useRef(null);

  useEffect(() => setDatos(leerGuardado()), []);
  useEffect(() => {
    try { window.localStorage.setItem("deepasm64-alumno", JSON.stringify(datos)); } catch { /* sin almacenamiento */ }
  }, [datos]);

  const { resultado, error } = useMemo(() => {
    try {
      return { resultado: ejecutar(codigo), error: null };
    } catch (e) {
      return { resultado: null, error: e };
    }
  }, [codigo]);

  useEffect(() => setPaso(null), [codigo]);

  const titulo = datos.titulo || EJEMPLOS.find((e) => e.id === ejemplo)?.titulo || "Ejercicio de ensamblador x86-64";
  const meta = { ...datos, titulo, fecha: new Date().toLocaleDateString("es-BO") };
  const totalPasos = resultado?.pasos.length ?? 0;
  const pasoActual = paso === null ? totalPasos : paso;
  const instruccion = resultado && pasoActual > 0 ? resultado.pasos[pasoActual - 1] : null;

  // valor de cada registro hasta el paso elegido (para la vista de registros)
  const trazaHasta = (reg) => (resultado ? resultado.traza[reg].filter((e) => e.paso <= pasoActual) : []);

  function elegirEjemplo(e) {
    setEjemplo(e.id);
    setCodigo(e.codigo);
    setMensaje(null);
  }

  async function bajarPdf() {
    if (!resultado) return;
    setGenerando(true);
    setMensaje(null);
    try {
      const r = await fetch("/api/prueba", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ codigo, meta }),
      });
      if (!r.ok) {
        const d = await r.json().catch(() => ({}));
        throw new Error(d.error || "No se pudo generar el PDF");
      }
      descargar(`prueba_escritorio_${datos.registro || "alumno"}.pdf`, await r.blob());
      setMensaje({ tipo: "ok", texto: "PDF generado: carátula, hoja de memoria y hoja de registros." });
    } catch (e) {
      setMensaje({ tipo: "error", texto: e.message });
    } finally {
      setGenerando(false);
    }
  }

  function bajarTex() {
    if (!resultado) return;
    descargar(`prueba_escritorio_${datos.registro || "alumno"}.tex`, generarLatex(resultado, meta), "application/x-tex");
    setMensaje({ tipo: "ok", texto: "Archivo .tex descargado. Súbelo a Overleaf junto con el escudo (escudo-ficct.png) y compílalo con pdfLaTeX." });
  }

  const numeroLineas = codigo.split("\n").length;
  const lineaError = error?.linea;

  return (
    <div className="prueba">
      <div className="controles">
        <h2>Prueba de escritorio automática</h2>
        <p>
          Viene cargado el propio código de la neurona (nucleo.asm); también puedes escribir tu ejercicio en NASM x86-64. La página lo ejecuta instrucción por instrucción, llena la hoja
          de memoria (direcciones desde <code>0x403010</code> para <code>.data</code> y desde <code>0x407030</code> para
          <code> .bss</code>) y la hoja de registros, y genera el PDF con el formato del examen.
        </p>

        <fieldset className="prueba__alumno">
          <legend>Datos para la carátula</legend>
          <div className="prueba__campos">
            {CAMPOS.map((c) => (
              <label key={c.id} className={c.id === "nombre" || c.id === "carrera" || c.id === "materia" || c.id === "docente" || c.id === "titulo" ? "prueba__ancho" : ""}>
                {c.etiqueta}
                <input value={datos[c.id]} placeholder={c.id === "titulo" ? (EJEMPLOS.find((e) => e.id === ejemplo)?.titulo || c.ejemplo) : c.ejemplo} maxLength={120}
                  onChange={(e) => setDatos({ ...datos, [c.id]: e.target.value })} />
              </label>
            ))}
          </div>
        </fieldset>

        <div>
          <span className="visor__etiqueta">Ejemplos listos</span>
          <div className="atajos">
            {EJEMPLOS.map((e) => (
              <button key={e.id} type="button" className={e.id === ejemplo ? "atajo atajo--activo" : "atajo"} onClick={() => elegirEjemplo(e)}>
                {e.titulo}
              </button>
            ))}
          </div>
        </div>

        <label>
          Código NASM
          <div className="editor">
            <pre className="editor__lineas" ref={lineas} aria-hidden="true">
              {Array.from({ length: numeroLineas }, (_, i) => (
                <span key={i} className={i + 1 === lineaError ? "editor__error" : undefined}>{i + 1}{"\n"}</span>
              ))}
            </pre>
            <textarea
              className="editor__texto"
              value={codigo}
              spellCheck={false}
              onChange={(e) => { setCodigo(e.target.value); setEjemplo(null); }}
              onScroll={(e) => { if (lineas.current) lineas.current.scrollTop = e.target.scrollTop; }}
            />
          </div>
        </label>

        {error ? (
          <p className="aviso aviso--error"><TriangleAlert size={16} aria-hidden="true" /> {error.message}</p>
        ) : (
          <p className="nota">
            <Play size={14} aria-hidden="true" /> {totalPasos} instrucciones ejecutadas · {resultado.filasData.length} bytes en .data ·{" "}
            {resultado.filasBss.length} bytes reservados en .bss
          </p>
        )}

        <div className="prueba__botones">
          <button type="button" className="boton-principal" disabled={!resultado || generando} onClick={bajarPdf}>
            <FileDown size={18} aria-hidden="true" /> {generando ? "Compilando LaTeX…" : "Descargar PDF"}
          </button>
          <button type="button" className="boton-secundario" disabled={!resultado} onClick={bajarTex}>
            <FileCode2 size={18} aria-hidden="true" /> Descargar .tex
          </button>
        </div>
        {mensaje && <p className={mensaje.tipo === "error" ? "aviso aviso--error" : "aviso"}>{mensaje.texto}</p>}
        {resultado?.avisos.map((a) => <p key={a} className="nota">⚠ {a}</p>)}
      </div>

      <section className="visor">
        <div className="subpestanas" role="tablist">
          {[["memoria", "Hoja de memoria"], ["registros", "Hoja de registros"], ["pasos", "Paso a paso"]].map(([id, nombre]) => (
            <button key={id} type="button" role="tab" aria-selected={vista === id}
              className={vista === id ? "subpestana subpestana--activa" : "subpestana"} onClick={() => setVista(id)}>
              {nombre}
            </button>
          ))}
        </div>

        {!resultado && <p className="vacio">Corrige el error del código para ver la prueba de escritorio.</p>}

        {resultado && (
          <div className="reproductor">
            <button type="button" className="atajo" aria-label="Ir al inicio" onClick={() => setPaso(0)}><SkipBack size={15} /></button>
            <input type="range" min={0} max={totalPasos} value={pasoActual} aria-label="Paso"
              onChange={(e) => setPaso(Number(e.target.value))} />
            <button type="button" className="atajo" aria-label="Ir al final" onClick={() => setPaso(null)}><SkipForward size={15} /></button>
            <span className="reproductor__texto">
              Paso {pasoActual}/{totalPasos}
              {instruccion && <> · línea {instruccion.linea}: <code>{instruccion.texto}</code></>}
            </span>
          </div>
        )}

        {resultado && vista === "memoria" && (
          <div className="hojas">
            <TablaMemoria
              titulo={["Variable", "DIRECCION 64 BITS", "[DATO]"]}
              filas={resultado.filasData.map((f) => ({ ...f, valor: valorEnPaso(resultado, f, pasoActual, true) }))}
            />
            <TablaMemoria
              roja
              titulo={["RESERVA", "DIRECCION", "[DATO]"]}
              filas={resultado.filasBss.map((f) => ({ ...f, valor: valorEnPaso(resultado, f, pasoActual, false) }))}
            />
          </div>
        )}

        {resultado && vista === "registros" && (
          <div className="hoja-registros">
            {gruposRegistros(resultado).length === 0 && <p className="vacio">El programa no modificó ningún registro.</p>}
            {gruposRegistros(resultado).map((grupo) => (
              <div key={grupo[0]} className="desplazable"><table className="tabla-hoja tabla-hoja--registros" style={{ minWidth: `${grupo.length * 128}px` }}>
                <thead>
                  <tr>{grupo.map((r) => <th key={r}>{r}</th>)}</tr>
                </thead>
                <tbody>
                  {Array.from({ length: Math.max(1, ...grupo.map((r) => trazaHasta(r).length)) }, (_, i) => (
                    <tr key={i}>
                      {grupo.map((r) => {
                        const e = trazaHasta(r)[i];
                        const nuevo = e && e.paso === pasoActual;
                        return <td key={r} className={nuevo ? "celda-nueva" : undefined}>{e ? e.valor : ""}{e?.decimal !== undefined && <small className="celda-decimal">{e.decimal}</small>}</td>;
                      })}
                    </tr>
                  ))}
                </tbody>
              </table></div>
            ))}
            <p className="nota">Solo aparecen los registros que el programa modificó: si usa RSI, RDI, RBP o registros XMM se agregan columnas; los XMM muestran sus 32 bits en IEEE 754 y el valor decimal. Cada casilla es un valor nuevo, en el orden en que se escribió; en amarillo, el último cambio.</p>
          </div>
        )}

        {resultado && vista === "pasos" && (
          <ol className="lista-pasos">
            {resultado.pasos.map((p) => (
              <motion.li key={p.n} layout className={p.n === pasoActual ? "lista-pasos__activo" : undefined} onClick={() => setPaso(p.n)}>
                <span className="lista-pasos__n">{p.n}</span>
                <code>{p.texto}</code>
                <span className={p.cambios.length ? "lista-pasos__cambios" : "lista-pasos__cambios lista-pasos__cambios--nada"}>{p.cambios.join(" · ") || "sin cambios (solo banderas o salto)"}</span>
              </motion.li>
            ))}
          </ol>
        )}

        {resultado && (
          <p className="nota banderas">
            Banderas:{" "}
            {["ZF", "SF", "CF", "OF"].map((b) => {
              const f = instruccion ? instruccion.flags : { ZF: 0, SF: 0, CF: 0, OF: 0 };
              return <span key={b} className={f[b] ? "bandera bandera--uno" : "bandera"}>{b}={f[b]}</span>;
            })}
            <button type="button" className="atajo" onClick={() => setPaso(null)}><RotateCcw size={14} aria-hidden="true" /> Estado final</button>
          </p>
        )}
      </section>
    </div>
  );
}

// Valor de un byte de memoria después de "paso" instrucciones
function valorEnPaso(res, fila, paso, esData) {
  const clave = `[0x${hex(fila.dir, 6)}]`;
  const inicial = esData ? hex(fila.inicial, 2) : "00";   // .bss empieza en cero
  let valor = inicial;
  let cambiado = false;
  for (const p of res.pasos) {
    if (p.n > paso) break;
    const c = p.cambios.find((t) => t.startsWith(clave));
    if (c) { valor = c.split("= ")[1]; cambiado = true; }
  }
  return { texto: valor, antes: cambiado && valor !== inicial ? inicial : null, escrito: cambiado };
}

function TablaMemoria({ titulo, filas, roja }) {
  return (
    <table className={roja ? "tabla-hoja tabla-hoja--roja" : "tabla-hoja"}>
      <thead>
        <tr>{titulo.map((t, i) => <th key={i}>{t}</th>)}</tr>
      </thead>
      <tbody>
        {filas.length === 0 && <tr><td colSpan={3} className="vacio">Sin datos</td></tr>}
        {filas.map((f) => (
          <tr key={f.dir}>
            <td className="tabla-hoja__var">{f.variable}</td>
            <td>{hex(f.dir, 16)}</td>
            <td>
              {f.valor.antes && <s>{f.valor.antes}</s>}{" "}
              <span className={f.valor.escrito ? "celda-roja" : undefined}>{f.valor.texto}</span>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
