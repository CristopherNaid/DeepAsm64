"use client";

import { useState } from "react";
import { BookOpen, Github, Globe, Users } from "lucide-react";

const DIAGRAMAS = [
  { archivo: "arquitectura_3capas.png", titulo: "Arquitectura en tres capas" },
  { archivo: "flujo_modos.png", titulo: "Modos de ejecución del motor" },
  { archivo: "flujo_entrenamiento.png", titulo: "Flujo del modo consola" },
  { archivo: "flujo_epoca.png", titulo: "Flujo de entrenar_epoca" },
  { archivo: "mapa_memoria.png", titulo: "Mapa de memoria e IEEE 754" },
  { archivo: "pila.png", titulo: "La pila en entrenar_epoca" },
  { archivo: "clases_motor.png", titulo: "Diagrama de clases del motor" },
  { archivo: "flujo_simulador.png", titulo: "Algoritmo de la prueba de escritorio" },
];

const EQUIPO = [
  { nombre: "Azurduy Zambrana Angel Moisés", registro: "225000466", grupo: "MV", orcid: "0009-0003-4458-9355", rol: "Logística y Git/GitHub" },
  { nombre: "Carballo Lopez Cristopher Naid", registro: "225000695", grupo: "SX", orcid: "0009-0000-6770-5505", rol: "Líder, full-stack, AWS y Vercel" },
  { nombre: "Guzmán Colque Ruth Esther", registro: "225001519", grupo: "SX", orcid: "0009-0008-3275-0646", rol: "Documentación LaTeX y exposición" },
  { nombre: "Magne Manzano Víctor Alejandro", registro: "225001845", grupo: "SX", orcid: "0009-0001-8467-2036", rol: "Logística y desarrollo" },
  { nombre: "Rosa Cruz José María", registro: "225003015", grupo: "MV", orcid: "0009-0008-4250-7092", rol: "Documentación y desarrollo con IA" },
];

export default function Proyecto() {
  const [diagrama, setDiagrama] = useState(DIAGRAMAS[0].archivo);
  const actual = DIAGRAMAS.find((d) => d.archivo === diagrama);

  return (
    <div className="proyecto">
      <section className="historial">
        <h2><BookOpen size={20} aria-hidden="true" /> Cómo está construido</h2>
        <p>
          La página solo envía los parámetros y dibuja los resultados. Todo el cálculo de la neurona lo hace un
          binario escrito en ensamblador NASM x86-64 que corre en un servidor Linux de AWS. Los resultados se
          guardan en Supabase.
        </p>
        <div className="atajos" role="tablist" aria-label="Diagramas">
          {DIAGRAMAS.map((d) => (
            <button key={d.archivo} type="button" role="tab" aria-selected={d.archivo === diagrama}
              className={d.archivo === diagrama ? "atajo atajo--activo" : "atajo"} onClick={() => setDiagrama(d.archivo)}>
              {d.titulo}
            </button>
          ))}
        </div>
        <figure className="diagrama">
          <img src={`/diagramas/${actual.archivo}`} alt={actual.titulo} />
          <figcaption>{actual.titulo} (elaborado en draw.io)</figcaption>
        </figure>
      </section>

      <section className="historial">
        <h2><Users size={20} aria-hidden="true" /> Equipo</h2>
        <p className="nota">Proyecto N.º 123 · Tutor: MSc. Ing. Valentín Guzmán Flores. Feria Facultativa Ensamblador, FICCT – UAGRM.</p>
        <div className="tabla-desliza">
          <table>
            <thead>
              <tr><th>Nombre</th><th>Registro</th><th>Grupo</th><th>ORCID</th><th>Rol</th></tr>
            </thead>
            <tbody>
              {EQUIPO.map((p) => (
                <tr key={p.registro}>
                  <td className="td-texto">{p.nombre}</td>
                  <td>{p.registro}</td>
                  <td>{p.grupo}</td>
                  <td><a href={`https://orcid.org/${p.orcid}`} target="_blank" rel="noreferrer">{p.orcid}</a></td>
                  <td className="td-texto">{p.rol}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="enlaces">
          <a href="https://github.com/CristopherNaid/DeepAsm64" target="_blank" rel="noreferrer"><Github size={16} aria-hidden="true" /> github.com/CristopherNaid/DeepAsm64</a>
          <span><Globe size={16} aria-hidden="true" /> Facultad: FICCT – UAGRM</span>
        </div>
      </section>
    </div>
  );
}
