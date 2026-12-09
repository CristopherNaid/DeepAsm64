"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { conMiles } from "@/lib/ieee754";
import { RefreshCw, Trash2 } from "lucide-react";
import Cuenta from "@/components/Cuenta";
import { useSesion, leerHistorial, borrarHistorialLocal } from "@/lib/sesion";

function MiHistorial() {
  const { usuario } = useSesion();
  const [datos, setDatos] = useState(null);
  async function cargar() { setDatos(await leerHistorial()); }
  useEffect(() => { cargar(); }, [usuario]);
  const fecha = (f) => new Date(f).toLocaleString("es-BO", { dateStyle: "short", timeStyle: "short" });
  return (
    <section className="mi-historial" aria-labelledby="titulo-mi-historial">
      <div className="historial__barra">
        <h2 id="titulo-mi-historial">Mis consultas</h2>
        <button type="button" onClick={cargar}><RefreshCw size={15} aria-hidden="true" /> Actualizar</button>
      </div>
      <Cuenta />
      {datos && (
        <>
          <p className="mi-historial__origen">{datos.origen === "nube" ? "Guardado en tu cuenta: lo ves desde cualquier celular o computadora." : "Guardado solo en este dispositivo. Entra con tu cuenta para llevarlo a cualquier lado."}</p>
          {datos.error && <p className="aviso aviso--error">No se pudo leer tu historial de la nube. Intenta de nuevo en un momento.</p>}
          {datos.consultas.length === 0 ? (
            <p className="vacio">Todavía no hiciste consultas. Ve a «Consulta» y pregunta algo del Estatuto o del Reglamento.</p>
          ) : (
            <ul className="lista-consultas">
              {datos.consultas.map((c, k) => (
                <li key={c.id || k}>
                  <p className="lista-consultas__pregunta">{c.pregunta}</p>
                  {c.respuesta_ia && <p className="lista-consultas__ia">{c.respuesta_ia}</p>}
                  <p className="lista-consultas__meta">{fecha(c.creado_en)} · {(c.articulos || []).join(", ")}</p>
                </li>
              ))}
            </ul>
          )}
          {datos.origen === "local" && datos.consultas.length > 0 && (
            <button type="button" className="boton-secundario" onClick={async () => { await borrarHistorialLocal(); cargar(); }}>
              <Trash2 size={15} aria-hidden="true" /> Borrar historial de este dispositivo
            </button>
          )}
          {datos.entrenamientos.length > 0 && (
            <>
              <h3>Mis entrenamientos</h3>
              <div className="tabla-desliza"><table>
                <thead><tr><th>Fecha</th><th>Función</th><th>α</th><th>Épocas</th><th>W</th><th>B</th></tr></thead>
                <tbody>{datos.entrenamientos.map((f) => (
                  <tr key={f.id}><td>{fecha(f.creado_en)}</td><td>Y = {f.m}·X + {f.b}</td><td>{f.alfa}</td><td>{f.epocas}</td><td>{Number(f.w_final).toFixed(4)}</td><td>{Number(f.b_final).toFixed(4)}</td></tr>
                ))}</tbody>
              </table></div>
            </>
          )}
        </>
      )}
    </section>
  );
}

export default function Historial() {
  return (<div className="historial-pagina"><MiHistorial /><HistorialGeneral /></div>);
}

function HistorialGeneral() {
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

  if (estado === "sin-configurar") return null;
  if (estado === "error") {
    return <p className="aviso aviso--error">No se pudo leer Supabase. Revisa que las tablas existan y las políticas de lectura.</p>;
  }

  const fecha = (f) => new Date(f).toLocaleString("es-BO", { dateStyle: "short", timeStyle: "short" });

  return (
    <div className="historial">
      <div className="historial__barra">
        <h2>Entrenamientos de todos</h2>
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
