// Ejecuta el motor NASM (binarios ELF64 estaticos de web/bin) dentro de la funcion
// serverless de Vercel, que corre en Linux x86-64. Asi la web usa el ensamblador real
// sin un servidor aparte. Se copian a /tmp porque alli se pueden marcar como ejecutables.
import { execFile } from "child_process";
import fs from "fs";
import path from "path";

const listos = {};

function ejecutable(nombre) {
  if (listos[nombre]) return listos[nombre];
  const origen = path.join(process.cwd(), "bin", nombre);
  const carpeta = path.join("/tmp", "deepasm64-bin");
  fs.mkdirSync(carpeta, { recursive: true });
  const destino = path.join(carpeta, nombre);
  if (!fs.existsSync(destino)) fs.copyFileSync(origen, destino);
  fs.chmodSync(destino, 0o755);
  listos[nombre] = destino;
  return destino;
}

export function ejecutarNasm(nombre, args, entrada) {
  return new Promise((resolve, reject) => {
    const hijo = execFile(ejecutable(nombre), args, { timeout: 15000, maxBuffer: 8 * 1024 * 1024 }, (err, stdout) =>
      err ? reject(err) : resolve(stdout)
    );
    if (entrada) hijo.stdin.end(entrada);
  });
}

export const lineasJson = (texto) => texto.split("\n").filter((l) => l.trim()).map((l) => JSON.parse(l));

export function entero(valor, min, max) {
  const n = Math.round(Number(valor));
  if (!Number.isFinite(n)) return null;
  return Math.min(max, Math.max(min, n));
}
