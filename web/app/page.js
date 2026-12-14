"use client";

// DeepAsm 64: la aplicación es la consulta del Estatuto Orgánico de la UAGRM y del Reglamento
// General y de Debates del ICU. El motor ya está entrenado (índice BM25 en IEEE 754) y responde
// con el binario NASM SIMD; la IA (Gemini) entiende la pregunta y redacta citando el artículo.
import { useEffect, useRef, useState } from "react";
import { History, X } from "lucide-react";
import Normativa from "@/components/Normativa";
import Historial from "@/components/Historial";

export default function Inicio() {
  const [panel, setPanel] = useState(false);
  const cerrar = useRef(null);

  useEffect(() => {
    if (!panel) return;
    const tecla = (e) => { if (e.key === "Escape") setPanel(false); };
    window.addEventListener("keydown", tecla);
    cerrar.current?.focus();
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", tecla); document.body.style.overflow = ""; };
  }, [panel]);

  function preguntarDeNuevo(p) {
    setPanel(false);
    window.dispatchEvent(new CustomEvent("deepasm:consultar", { detail: p }));
  }

  return (
    <>
      <a href="#contenido" className="saltar">Saltar al contenido</a>
      <div className="franja">
        <div className="franja__dentro">
          <img src="/logo-uagrm.png" alt="UAGRM" className="franja__uagrm" width={320} height={160} fetchPriority="high" />
          <img src="/escudo-ficct-hd.png" alt="Escudo de la FICCT" className="franja__ficct" width={154} height={200} />
          <div className="franja__texto">
            <p className="franja__universidad">Universidad Autónoma Gabriel René Moreno</p>
            <p className="franja__facultad">Facultad de Ingeniería en Ciencias de la Computación y Telecomunicaciones</p>
          </div>
          <img src="/logo-iicct.png" alt="Instituto de Investigación FICCT – UAGRM" className="franja__iicct" width={354} height={140} />
        </div>
      </div>

      <header className="barra-app">
        <div className="barra-app__dentro">
          <img src="/logo-deepasm64.png" alt="" aria-hidden="true" className="barra-app__logo" width={512} height={512} />
          <div className="barra-app__nombre">
            <p className="barra-app__titulo" translate="no">DeepAsm 64</p>
            <p className="barra-app__sub">Consulta normativa UAGRM · Proyecto N.º 123</p>
          </div>
          <button type="button" className="barra-app__historial" onClick={() => setPanel(true)} aria-haspopup="dialog" aria-expanded={panel}>
            <History size={18} aria-hidden="true" /> <span>Mis consultas</span>
          </button>
        </div>
      </header>

      <main className="contenido" id="contenido" tabIndex={-1}>
        <Normativa />
      </main>

      <footer className="pie">
        <img src="/escudo-ficct.png" alt="" className="pie__escudo" aria-hidden="true" width={250} height={325} loading="lazy" />
        <div>
          <p>Proyecto N.º 123 · Feria Facultativa Ensamblador, FICCT – UAGRM. Santa Cruz de la Sierra, 2026.</p>
          <p>Tutor: MSc. Ing. Valentín Guzmán Flores.</p>
          <p>Azurduy Zambrana Angel Moisés, Carballo Lopez Cristopher Naid, Guzmán Colque Ruth Esther, Magne Manzano Víctor Alejandro y Rosa Cruz José María.</p>
        </div>
      </footer>

      <div className={`panel${panel ? " panel--abierto" : ""}`} aria-hidden={!panel}>
        <div className="panel__fondo" onClick={() => setPanel(false)} />
        <aside className="panel__hoja" role="dialog" aria-modal="true" aria-label="Mis consultas" inert={!panel ? "" : undefined}>
          <button ref={cerrar} type="button" className="panel__cerrar" onClick={() => setPanel(false)} aria-label="Cerrar mis consultas"><X size={20} aria-hidden="true" /></button>
          <Historial abierto={panel} alElegir={preguntarDeNuevo} />
        </aside>
      </div>
    </>
  );
}
