"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Gauge } from "lucide-react";
import { Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { conMiles } from "@/lib/ieee754";

const OPCIONES = [10000, 100000, 1000000];

export default function Velocidad() {
  const [epocas, setEpocas] = useState(100000);
  const [resultado, setResultado] = useState(null);
  const [mediciones, setMediciones] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");

  async function medir() {
    setCargando(true);
    setError("");
    try {
      const r = await fetch("/api/bench", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ epocas }),
      });
      const json = await r.json();
      if (!r.ok) throw new Error(json.error || "El motor no respondió.");
      setResultado(json);
      setMediciones((ms) => [
        ...ms.slice(-5),
        {
          etiqueta: `#${ms.length + 1} · ${conMiles(json.epocas)}`,
          ciclos: Number((json.ciclos / json.iteraciones).toFixed(1)),
        },
      ]);
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  }

  const ms = resultado ? resultado.ns_total / 1e6 : 0;
  const porIteracion = resultado ? resultado.ciclos / resultado.iteraciones : 0;
  const porSegundo = resultado ? resultado.iteraciones / (resultado.ns_total / 1e9) : 0;
  const cifras = resultado
    ? [
        ["Iteraciones", conMiles(resultado.iteraciones)],
        ["Ciclos de reloj", conMiles(resultado.ciclos)],
        ["Tiempo total", `${ms.toFixed(3)} ms`],
        ["Ciclos por iteración", porIteracion.toFixed(1)],
        ["Iteraciones por segundo", `${(porSegundo / 1e6).toLocaleString("es-BO", { maximumFractionDigits: 1 })} millones`],
        ["W y B aprendidos", `${resultado.w.toFixed(4)} y ${resultado.b.toFixed(4)}`],
      ]
    : [];

  return (
    <div className="panel-doble">
      <div className="controles">
        <h2>Velocidad del código nativo</h2>
        <p>
          El motor entrena sin imprimir nada y mide los ciclos de reloj con la instrucción RDTSC. Cada época
          procesa 5 ejemplos.
        </p>
        <fieldset className="opciones">
          <legend>Épocas a ejecutar</legend>
          {OPCIONES.map((n) => (
            <label key={n} className={epocas === n ? "opcion opcion--activa" : "opcion"}>
              <input type="radio" name="epocas" value={n} checked={epocas === n} onChange={() => setEpocas(n)} />
              {conMiles(n)}
            </label>
          ))}
        </fieldset>
        <motion.button className="boton-principal" type="button" onClick={medir} disabled={cargando} whileTap={{ scale: 0.97 }}>
          <Gauge size={18} aria-hidden="true" />
          {cargando ? "Midiendo…" : "Medir con RDTSC"}
        </motion.button>
        {error && <p className="aviso aviso--error" role="alert">{error}</p>}
      </div>

      <section className="visor">
        {!resultado ? (
          <p className="vacio">Elige cuántas épocas ejecutar y presiona “Medir con RDTSC”.</p>
        ) : (
          <>
            <div className="cifras">
              {cifras.map(([etiqueta, valor], k) => (
                <motion.div key={`${etiqueta}-${resultado.ciclos}`} className="dato"
                  initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: k * 0.05 }}>
                  <span className="visor__etiqueta">{etiqueta}</span>
                  <span className="cifra">{valor}</span>
                </motion.div>
              ))}
            </div>
            <figure className="grafica">
              <figcaption className="grafica__titulo">Ciclos por iteración en cada medición</figcaption>
              <div className="grafica__lienzo grafica__lienzo--bajo">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={mediciones} margin={{ top: 20, right: 8, bottom: 4, left: 0 }}>
                    <CartesianGrid stroke="#e3e7ee" strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="etiqueta" tick={{ fontSize: 11 }} tickLine={false} />
                    <YAxis tick={{ fontSize: 12 }} tickLine={false} width={40} />
                    <Tooltip cursor={{ fill: "rgba(11,46,92,0.06)" }} formatter={(v) => [`${v} ciclos`, "Por iteración"]} />
                    <Bar dataKey="ciclos" fill="#0b2e5c" radius={[4, 4, 0, 0]}>
                      <LabelList dataKey="ciclos" position="top" fontSize={12} />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </figure>
          </>
        )}
      </section>
    </div>
  );
}
