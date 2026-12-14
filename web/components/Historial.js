"use client";

// Mis consultas: historial personal (en la nube con cuenta, o en este dispositivo sin cuenta).
// Tocar una consulta la vuelve a hacer en la aplicación.
import { useEffect, useState } from "react";
import { RefreshCw, RotateCcw, Trash2 } from "lucide-react";
import Cuenta from "@/components/Cuenta";
import { useSesion, leerHistorial, borrarHistorialLocal } from "@/lib/sesion";

const fecha = new Intl.DateTimeFormat("es-BO", { dateStyle: "short", timeStyle: "short" });

export default function Historial({ abierto, alElegir }) {
  const { usuario } = useSesion();
  const [datos, setDatos] = useState(null);
  const [confirmar, setConfirmar] = useState(false);
  async function cargar() { setDatos(await leerHistorial()); }
  useEffect(() => { if (abierto) cargar(); }, [usuario, abierto]);
  return (
    <section className="mi-historial" aria-labelledby="titulo-mi-historial">
      <div className="historial__barra">
        <h2 id="titulo-mi-historial">Mis consultas</h2>
        <button type="button" className="boton-escuchar" onClick={cargar}><RefreshCw size={15} aria-hidden="true" /> Actualizar</button>
      </div>
      <Cuenta />
      {datos && (
        <>
          <p className="mi-historial__origen">{datos.origen === "nube" ? "Guardado en tu cuenta: lo ves desde cualquier celular o computadora." : "Guardado solo en este dispositivo. Entra con tu cuenta para llevarlo a cualquier lado."}</p>
          {datos.error && <p className="aviso aviso--error">No se pudo leer tu historial de la nube. Toca «Actualizar» en un momento.</p>}
          {datos.consultas.length === 0 ? (
            <p className="vacio">Todavía no hiciste consultas. Escribe una pregunta del Estatuto o del Reglamento.</p>
          ) : (
            <ul className="lista-consultas">
              {datos.consultas.map((c, k) => (
                <li key={c.id || k}>
                  <button type="button" className="lista-consultas__boton" onClick={() => alElegir?.(c.pregunta)}>
                    <span className="lista-consultas__pregunta">{c.pregunta}</span>
                    {c.respuesta_ia && <span className="lista-consultas__ia">{c.respuesta_ia}</span>}
                    <span className="lista-consultas__meta">{fecha.format(new Date(c.creado_en))} · {(c.articulos || []).join(", ")}
                      <RotateCcw size={13} aria-hidden="true" /> Preguntar otra vez</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          {datos.origen === "local" && datos.consultas.length > 0 && (
            <button type="button" className={`boton-secundario${confirmar ? " boton-peligro" : ""}`}
              onClick={async () => { if (!confirmar) { setConfirmar(true); setTimeout(() => setConfirmar(false), 4000); return; } await borrarHistorialLocal(); setConfirmar(false); cargar(); }}>
              <Trash2 size={15} aria-hidden="true" /> {confirmar ? "Toca otra vez para borrar todo" : "Borrar historial de este dispositivo"}
            </button>
          )}
        </>
      )}
    </section>
  );
}
