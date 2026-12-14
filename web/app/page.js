"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Binary, BookOpenCheck, BrainCircuit, ClipboardList, Database, Gauge, Network } from "lucide-react";
import Entrenar from "@/components/Entrenar";
import Laboratorio from "@/components/Laboratorio";
import Velocidad from "@/components/Velocidad";
import Historial from "@/components/Historial";
import Proyecto from "@/components/Proyecto";
import PruebaEscritorio from "@/components/PruebaEscritorio";
import Normativa from "@/components/Normativa";

const SECCIONES = [
  { id: "normativa", nombre: "Estatuto y Reglamento", Icono: BookOpenCheck, Componente: Normativa },
  { id: "entrenar", nombre: "Entrenar la neurona", Icono: BrainCircuit, Componente: Entrenar },
  { id: "bits", nombre: "IEEE 754", Icono: Binary, Componente: Laboratorio },
  { id: "prueba", nombre: "Prueba de escritorio", Icono: ClipboardList, Componente: PruebaEscritorio },
  { id: "velocidad", nombre: "Velocidad", Icono: Gauge, Componente: Velocidad },
  { id: "historial", nombre: "Historial", Icono: Database, Componente: Historial },
  { id: "proyecto", nombre: "Proyecto", Icono: Network, Componente: Proyecto },
];

export default function Inicio() {
  const [activa, setActiva] = useState("normativa");
  const { Componente } = SECCIONES.find((s) => s.id === activa);

  return (
    <>
      <div className="franja">
        <div className="franja__dentro">
          <img src="/logo-uagrm.png" alt="UAGRM" className="franja__uagrm" />
          <img src="/escudo-ficct-hd.png" alt="Escudo de la FICCT" className="franja__ficct" />
          <div className="franja__texto">
            <p className="franja__universidad">Universidad Autónoma Gabriel René Moreno</p>
            <p className="franja__facultad">Facultad de Ingeniería en Ciencias de la Computación y Telecomunicaciones</p>
          </div>
          <img src="/logo-iicct.png" alt="Instituto de Investigación FICCT – UAGRM" className="franja__iicct" />
        </div>
      </div>
      <header className="cabecera">
        <div className="cabecera__marca">
          <img src="/logo-deepasm64.png" alt="Logo de DeepAsm 64" className="cabecera__logo" />
          <h1>DeepAsm 64</h1>
          <p className="cabecera__bajada">Consulta del Estatuto Orgánico de la UAGRM y del Reglamento General y de Debates del ICU con un motor de búsqueda escrito en ensamblador x86-64 SIMD.</p>
          <div className="cabecera__proyecto" aria-label="Proyecto número 123">
            <span>Proyecto N.º</span><strong>123</strong>
          </div>
        </div>
        <nav className="pestanas" aria-label="Secciones">
          {SECCIONES.map(({ id, nombre, Icono }) => (
            <button
              key={id}
              type="button"
              className={id === activa ? "pestana pestana--activa" : "pestana"}
              aria-current={id === activa ? "page" : undefined}
              onClick={() => setActiva(id)}
            >
              <Icono size={17} aria-hidden="true" />
              <span>{nombre}</span>
              {id === activa && <motion.span layoutId="subrayado" className="pestana__marca" />}
            </button>
          ))}
        </nav>
      </header>

      <main className="contenido">
        <AnimatePresence mode="wait">
          <motion.div key={activa} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.18 }}>
            <Componente />
          </motion.div>
        </AnimatePresence>
      </main>

      <footer className="pie">
        <img src="/escudo-ficct.png" alt="" className="pie__escudo" aria-hidden="true" />
        <div>
          <p>Proyecto N.º 123 · Feria Facultativa Ensamblador, FICCT – UAGRM. Santa Cruz de la Sierra, 2026.</p>
          <p>Tutor: MSc. Ing. Valentín Guzmán Flores.</p>
          <p>Azurduy Zambrana Angel Moisés, Carballo Lopez Cristopher Naid, Guzmán Colque Ruth Esther, Magne Manzano Víctor Alejandro y Rosa Cruz José María.</p>
        </div>
      </footer>
    </>
  );
}
