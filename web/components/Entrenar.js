"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Cpu, Pause, Play, SkipBack, StepBack, StepForward } from "lucide-react";
import RegistroBits from "./RegistroBits";
import Grafica from "./Grafica";
import { guardarEntrenamiento } from "@/lib/sesion";
import { formatear, conMiles, bitsDeFloat } from "@/lib/ieee754";

const AZUL = "#1e5ac8";
const ROJO = "#c82828";
const VERDE = "#1e8c3c";

const EJEMPLOS = [
  { nombre: "Y = 2.5X + 1", m: 2.5, b: 1 },
  { nombre: "Y = 3X", m: 3, b: 0 },
  { nombre: "Y = −2X + 4", m: -2, b: 4 },
  { nombre: "Y = 0.5X − 1", m: 0.5, b: -1 },
];

// Respaldo sin servidor: el mismo algoritmo de nucleo.asm (entrenar_epoca) con reales de 32 bits.
// Math.fround redondea cada operacion como lo hacen mulss / addss / subss.
function entrenarEnNavegador({ m, b, alfa, epocas }) {
  const f = Math.fround;
  const a = f(alfa), mo = f(m), bo = f(b);
  let w = 0, s = 0;
  const lista = [];
  for (let e = 1; e <= epocas; e++) {
    let suma = 0;
    for (let x = 0; x < 5; x++) {
      const yReal = f(f(mo * x) + bo);
      const yPred = f(f(x * w) + s);
      const err = f(yReal - yPred);
      suma = f(suma + f(err * err));
      let d = f(a * err);
      s = f(s + d);
      d = f(d * x);
      w = f(w + d);
    }
    lista.push({ epoca: e, w, b: s, mse: f(suma / 5), bits_w: bitsDeFloat(w), bits_b: bitsDeFloat(s), ciclos: null });
  }
  return { parametros: { m, b, alfa, epocas }, epocas: lista, resumen: { ciclos_total: null }, local: true };
}

export default function Entrenar() {
  const [m, setM] = useState(2.5);
  const [b, setB] = useState(1);
  const [alfa, setAlfa] = useState(0.01);
  const [epocas, setEpocas] = useState(300);
  const [datos, setDatos] = useState(null);
  const [indice, setIndice] = useState(0);
  const [reproduciendo, setReproduciendo] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");
  const temporizador = useRef(null);
  const visor = useRef(null);

  async function entrenar(e) {
    e.preventDefault();
    setCargando(true);
    setError("");
    setReproduciendo(false);
    try {
      const r = await fetch("/api/entrenar", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ m, b, alfa, epocas }),
      });
      const json = await r.json().catch(() => ({}));
      if (r.status === 503 || r.status === 502) {
        // Sin servidor AWS: se usa el respaldo en el navegador
        setDatos(entrenarEnNavegador({ m, b, alfa, epocas }));
      } else if (!r.ok) {
        throw new Error(json.error || "El motor no respondió.");
      } else {
        setDatos(json);
      }
      setIndice(0);
      setReproduciendo(true);
      setDatos((d) => {
        const u = d?.epocas?.[d.epocas.length - 1];
        if (u) guardarEntrenamiento({ m, b, alfa, epocas, w_final: u.w, b_final: u.b, ciclos_total: d.ciclos_total ?? null }).catch(() => {});
        return d;
      });
      visor.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  }

  // Reproduce las épocas: el cálculo ya lo hizo el binario NASM en AWS
  useEffect(() => {
    clearInterval(temporizador.current);
    if (!reproduciendo || !datos) return;
    const total = datos.epocas.length;
    const salto = Math.max(1, Math.ceil(total / 150));
    temporizador.current = setInterval(() => {
      setIndice((i) => {
        if (i + salto >= total - 1) {
          setReproduciendo(false);
          return total - 1;
        }
        return i + salto;
      });
    }, 60);
    return () => clearInterval(temporizador.current);
  }, [reproduciendo, datos]);

  const lista = datos?.epocas || [];
  const actual = lista[indice];
  const previa = indice > 0 ? lista[indice - 1] : null;
  const serie = lista.map((d) => ({ epoca: d.epoca, w: d.w, b: d.b, mse: Math.max(d.mse, 1e-12) }));
  const avance = lista.length ? ((indice + 1) / lista.length) * 100 : 0;

  return (
    <div className="panel-doble">
      <form className="controles" onSubmit={entrenar}>
        <h2>Función que la neurona debe descubrir</h2>
        <p className="formula">
          Y = <strong>{formatear(m, 2)}</strong> · X + <strong>{formatear(b, 2)}</strong>
        </p>
        <div className="atajos" aria-label="Funciones de ejemplo">
          {EJEMPLOS.map((ej) => (
            <button key={ej.nombre} type="button" className={m === ej.m && b === ej.b ? "atajo atajo--activo" : "atajo"}
              onClick={() => { setM(ej.m); setB(ej.b); }}>
              {ej.nombre}
            </button>
          ))}
        </div>
        <div className="dos-columnas">
          <label>
            Pendiente (m)
            <input type="number" step="0.1" min="-10" max="10" value={m}
              onChange={(e) => setM(Number(e.target.value))} required />
          </label>
          <label>
            Intercepto (b)
            <input type="number" step="0.1" min="-10" max="10" value={b}
              onChange={(e) => setB(Number(e.target.value))} required />
          </label>
        </div>
        <label>
          Tasa de aprendizaje α = {alfa.toFixed(3)}
          <input type="range" min="0.001" max="0.05" step="0.001" value={alfa}
            onChange={(e) => setAlfa(Number(e.target.value))} />
        </label>
        <label>
          Épocas: {epocas}
          <input type="range" min="10" max="2000" step="10" value={epocas}
            onChange={(e) => setEpocas(Number(e.target.value))} />
        </label>
        <motion.button className="boton-principal" type="submit" disabled={cargando} whileTap={{ scale: 0.97 }}>
          <Cpu size={18} aria-hidden="true" />
          {cargando ? "Entrenando en el procesador…" : "Entrenar en ensamblador"}
        </motion.button>
        {error && <p className="aviso aviso--error" role="alert">{error}</p>}
        <p className="nota">
          El cálculo lo hace el binario NASM x86-64 en el servidor. Aquí se reproduce época por época.
        </p>
      </form>

      <section className="visor" aria-live="polite" ref={visor}>
        <div className="visor__cabecera">
          <div className="dato">
            <span className="visor__etiqueta">Época</span>
            <span className="visor__valor">{actual ? actual.epoca : 0}</span>
          </div>
          <div className="dato">
            <span className="visor__etiqueta">Peso W</span>
            <span className="visor__valor" style={{ color: ROJO }}>{formatear(actual?.w ?? 0)}</span>
          </div>
          <div className="dato">
            <span className="visor__etiqueta">Sesgo B</span>
            <span className="visor__valor" style={{ color: VERDE }}>{formatear(actual?.b ?? 0)}</span>
          </div>
          <div className="dato">
            <span className="visor__etiqueta">Error (MSE)</span>
            <span className="visor__valor">{actual ? actual.mse.toExponential(2) : "—"}</span>
          </div>
        </div>

        <div className="barra-avance" aria-hidden="true">
          <motion.div className="barra-avance__relleno" animate={{ width: `${avance}%` }} transition={{ duration: 0.1 }} />
        </div>

        <RegistroBits nombre="XMM1 (peso W)" bits={actual?.bits_w} anterior={previa?.bits_w} />
        <RegistroBits nombre="XMM2 (sesgo B)" bits={actual?.bits_b} anterior={previa?.bits_b} compacto />

        {lista.length === 0 && (
          <p className="vacio">Elige una función y presiona “Entrenar en ensamblador” para ver los registros cambiar.</p>
        )}

        {lista.length > 0 && (
          <>
            <div className="reproductor">
              <button type="button" onClick={() => setIndice(0)} aria-label="Ir al inicio"><SkipBack size={18} /></button>
              <button type="button" onClick={() => setIndice((i) => Math.max(0, i - 1))} aria-label="Época anterior"><StepBack size={18} /></button>
              <button type="button" className="reproductor__play" onClick={() => setReproduciendo((r) => !r)}>
                {reproduciendo ? <><Pause size={18} /> Pausar</> : <><Play size={18} /> Reproducir</>}
              </button>
              <button type="button" onClick={() => setIndice((i) => Math.min(lista.length - 1, i + 1))} aria-label="Época siguiente"><StepForward size={18} /></button>
              <input type="range" min="0" max={lista.length - 1} value={indice}
                onChange={(e) => { setReproduciendo(false); setIndice(Number(e.target.value)); }}
                aria-label="Elegir época" />
            </div>

            <div className="graficas">
              <Grafica
                titulo="Aprendizaje de W y B"
                datos={serie}
                series={[
                  { clave: "w", nombre: "Peso W (XMM1)", color: ROJO },
                  { clave: "b", nombre: "Sesgo B (XMM2)", color: VERDE },
                ]}
                referencias={[{ y: datos.parametros.m, color: ROJO }, { y: datos.parametros.b, color: VERDE }]}
                marcador={actual?.epoca}
              />
              <Grafica
                titulo="Error cuadrático medio (escala logarítmica)"
                datos={serie}
                series={[{ clave: "mse", nombre: "MSE", color: AZUL }]}
                log
                marcador={actual?.epoca}
              />
            </div>

            {datos.local ? (
              <p className="nota">
                Servidor AWS no disponible: se muestra el mismo algoritmo de <code>nucleo.asm</code> calculado en el navegador
                con reales de 32 bits (IEEE 754). Los ciclos RDTSC solo se miden con el motor NASM real.
              </p>
            ) : (
              <p className="nota">
                Ciclos de reloj (RDTSC) de toda la ejecución: <strong>{conMiles(datos.resumen?.ciclos_total)}</strong>.
                Esta época: {conMiles(actual?.ciclos)} ciclos.
              </p>
            )}
          </>
        )}
      </section>
    </div>
  );
}
