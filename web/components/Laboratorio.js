"use client";

import { useState } from "react";
import RegistroBits from "./RegistroBits";
import { bitsDeFloat, floatDeBits, decodificar } from "@/lib/ieee754";

export default function Laboratorio() {
  const [bits, setBits] = useState(bitsDeFloat(2.5));
  const [texto, setTexto] = useState("2.5");
  const valor = floatDeBits(bits);
  const d = decodificar(bits);

  function escribirNumero(e) {
    setTexto(e.target.value);
    const n = Number(e.target.value.replace(",", "."));
    if (e.target.value.trim() !== "" && !Number.isNaN(n)) setBits(bitsDeFloat(n));
  }

  function invertir(i) {
    const nuevo = bits.slice(0, i) + (bits[i] === "1" ? "0" : "1") + bits.slice(i + 1);
    setBits(nuevo);
    setTexto(String(floatDeBits(nuevo)));
  }

  return (
    <div className="panel-doble">
      <div className="controles">
        <h2>Cómo guarda el procesador un número decimal</h2>
        <p>
          Escribe un número o toca cualquier bit del registro para invertirlo. Así se guarda el peso W
          dentro de XMM1 mientras la neurona aprende.
        </p>
        <label>
          Número decimal
          <input inputMode="decimal" value={texto} onChange={escribirNumero} />
        </label>
        <div className="atajos">
          {[0, 1, -1, 0.1, 2.5, 3.14159].map((n) => (
            <button key={n} type="button" className="atajo" onClick={() => { setTexto(String(n)); setBits(bitsDeFloat(n)); }}>
              {n}
            </button>
          ))}
        </div>
      </div>

      <section className="visor">
        <div className="visor__cabecera visor__cabecera--simple">
          <div>
            <span className="visor__etiqueta">Valor guardado (32 bits)</span>
            <span className="visor__valor visor__valor--grande">
              {Number.isFinite(valor) ? valor.toPrecision(9).replace(/\.?0+$/, "") : String(valor)}
            </span>
          </div>
        </div>
        <RegistroBits nombre="XMM1 (toca un bit para invertirlo)" bits={bits} alTocar={invertir} />

        <dl className="desglose">
          <div>
            <dt className="t-signo">Signo</dt>
            <dd>{d.signo} → {d.signo ? "negativo" : "positivo"}</dd>
          </div>
          <div>
            <dt className="t-exponente">Exponente</dt>
            <dd>{d.exponente} − 127 = {d.exponenteReal}</dd>
          </div>
          <div>
            <dt className="t-mantisa">Mantisa</dt>
            <dd>1 + {d.fraccion.toPrecision(7)}</dd>
          </div>
        </dl>
        {d.tipo === "normal" ? (
          <p className="formula formula--centrada">
            (−1)<sup>{d.signo}</sup> × {(1 + d.fraccion).toPrecision(8)} × 2<sup>{d.exponenteReal}</sup>
          </p>
        ) : (
          <p className="aviso">Caso especial de IEEE 754: {d.tipo}.</p>
        )}
        <p className="nota">Hexadecimal: 0x{parseInt(bits, 2).toString(16).toUpperCase().padStart(8, "0")}</p>
      </section>
    </div>
  );
}
