"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { conMiles } from "@/lib/ieee754";
import { RefreshCw } from "lucide-react";

export default function Historial() {
  const [entrenamientos, setEntrenamientos] = useState([]);
  const [benchmarks, setBenchmarks] = useState([]);
  const [estado, setEstado] = useState("cargando");

  async function cargar() {
    if (!supabase) {
      setEstado("sin-configurar");
      return;
    }
    setEstado("cargando");
    const [e, b] = await Promise.all([
      supabase.from("entrenamientos").select("*").order("creado_en", { ascending: false }).limit(20),
      supabase.from("benchmarks").select("*").order("creado_en", { ascending: false }).limit(10),
    ]);
    if (e.error || b.error) {
      setEstado("error");
      return;
    }
    setEntrenamientos(e.data);
    setBenchmarks(b.data);
    setEstado("listo");
  }

  useEffect(() => {
    cargar();
  }, []);

  if (estado === "sin-configurar") {
    return <p className="aviso">El historial aparecerá cuando se configuren NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_ANON_KEY en Vercel.</p>;
  }
  if (estado === "error") {
    return <p className="aviso aviso--error">No se pudo leer Supabase. Revisa que las tablas existan y las políticas de lectura.</p>;
  }

  const fecha = (f) => new Date(f).toLocaleString("es-BO", { dateStyle: "short", timeStyle: "short" });

  return (
    <div className="historial">
      <div className="historial__barra">
        <h2>Entrenamientos recientes</h2>
        <button type="button" onClick={cargar}><RefreshCw size={15} aria-hidden="true" /> Actualizar</button>
      </div>
      {estado === "cargando" && <p className="vacio">Cargando…</p>}
      {estado === "listo" && entrenamientos.length === 0 && (
        <p className="vacio">Todavía no hay entrenamientos. Entrena la neurona y vuelve aquí.</p>
      )}
      {entrenamientos.length > 0 && (
        <div className="tabla-desliza">
          <table>
            <thead>
              <tr><th>Fecha</th><th>Función</th><th>α</th><th>Épocas</th><th>W final</th><th>B final</th><th>Ciclos</th></tr>
            </thead>
            <tbody>
              {entrenamientos.map((f) => (
                <tr key={f.id}>
                  <td>{fecha(f.creado_en)}</td>
                  <td>Y = {f.m}·X + {f.b}</td>
                  <td>{f.alfa}</td>
                  <td>{f.epocas}</td>
                  <td>{Number(f.w_final).toFixed(4)}</td>
                  <td>{Number(f.b_final).toFixed(4)}</td>
                  <td>{conMiles(f.ciclos_total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <h2>Mediciones de velocidad</h2>
      {benchmarks.length === 0 && estado === "listo" && <p className="vacio">Sin mediciones todavía.</p>}
      {benchmarks.length > 0 && (
        <div className="tabla-desliza">
          <table>
            <thead><tr><th>Fecha</th><th>Iteraciones</th><th>Ciclos</th><th>Tiempo</th></tr></thead>
            <tbody>
              {benchmarks.map((f) => (
                <tr key={f.id}>
                  <td>{fecha(f.creado_en)}</td>
                  <td>{conMiles(f.iteraciones)}</td>
                  <td>{conMiles(f.ciclos)}</td>
                  <td>{(f.ns_total / 1e6).toFixed(3)} ms</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
