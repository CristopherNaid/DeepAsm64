"use client";

import { motion } from "framer-motion";

// Muestra los 32 bits de un registro en formato IEEE 754.
// Si recibe "anterior", anima los bits que cambiaron (Framer Motion).
// Si recibe "alTocar", cada bit se puede invertir con un toque.
function campoDe(i) {
  if (i === 0) return "signo";
  if (i <= 8) return "exponente";
  return "mantisa";
}

export default function RegistroBits({ nombre, bits, anterior, alTocar, compacto = false }) {
  const cadena = bits || "0".repeat(32);
  return (
    <figure className={`registro ${compacto ? "registro--compacto" : ""}`}>
      {nombre && <figcaption className="registro__nombre">{nombre}</figcaption>}
      <div className="registro__celdas" role="group" aria-label={`Bits de ${nombre || "registro"}`}>
        {cadena.split("").map((bit, i) => {
          const cambio = Boolean(anterior) && anterior[i] !== bit;
          const clase = `bit bit--${campoDe(i)} ${bit === "1" ? "bit--uno" : ""} ${cambio ? "bit--cambio" : ""}`;
          const animacion = cambio
            ? { initial: { rotateX: 90, scale: 0.9 }, animate: { rotateX: 0, scale: 1 }, transition: { duration: 0.28 } }
            : {};
          if (alTocar) {
            return (
              <motion.button key={`${i}-${bit}`} type="button" className={clase} whileTap={{ scale: 0.88 }}
                onClick={() => alTocar(i)} aria-label={`Bit ${31 - i}, valor ${bit}. Tocar para invertir`}
                initial={{ rotateX: 90 }} animate={{ rotateX: 0 }} transition={{ duration: 0.22 }}>
                {bit}
              </motion.button>
            );
          }
          return (
            <motion.span key={`${i}-${cambio ? cadena : "x"}`} className={clase} {...animacion}>
              {bit}
            </motion.span>
          );
        })}
      </div>
      {!compacto && (
        <div className="registro__leyenda" aria-hidden="true">
          <span className="leyenda leyenda--signo">Signo (1 bit)</span>
          <span className="leyenda leyenda--exponente">Exponente (8 bits)</span>
          <span className="leyenda leyenda--mantisa">Mantisa (23 bits)</span>
        </div>
      )}
    </figure>
  );
}
