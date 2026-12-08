// Utilidades IEEE 754 (precision simple, 32 bits) para la interfaz

export function bitsDeFloat(numero) {
  const vista = new DataView(new ArrayBuffer(4));
  vista.setFloat32(0, numero);
  return vista.getUint32(0).toString(2).padStart(32, "0");
}

export function floatDeBits(bits) {
  const vista = new DataView(new ArrayBuffer(4));
  vista.setUint32(0, parseInt(bits, 2) >>> 0);
  return vista.getFloat32(0);
}

export function decodificar(bits) {
  const signo = Number(bits[0]);
  const exponente = parseInt(bits.slice(1, 9), 2);
  const mantisa = bits.slice(9);
  const fraccion = parseInt(mantisa, 2) / 2 ** 23;
  let tipo = "normal";
  if (exponente === 255) tipo = fraccion === 0 ? "infinito" : "NaN";
  else if (exponente === 0) tipo = fraccion === 0 ? "cero" : "subnormal";
  return { signo, exponente, exponenteReal: exponente - 127, mantisa, fraccion, tipo };
}

export function formatear(n, decimales = 6) {
  if (n === null || n === undefined || Number.isNaN(n)) return "—";
  if (!Number.isFinite(n)) return n > 0 ? "∞" : "−∞";
  return Number(n).toFixed(decimales);
}

export function conMiles(n) {
  if (n === null || n === undefined) return "—";
  return Number(n).toLocaleString("es-BO");
}
