// Prueba de línea de comandos: node consultar.mjs "pregunta"
// Arma el vector de la pregunta y llama al motor NASM (../motor/consulta).
import fs from "fs";
import { execFileSync } from "child_process";
import { vectorPregunta, reordenar, articuloDirecto, resaltar } from "./vectorizar.mjs";
const M = JSON.parse(fs.readFileSync(new URL("./modelo.json", import.meta.url)));
const q = process.argv.slice(2).join(" ");
const v = vectorPregunta(q, M);
const salida = execFileSync(new URL("../motor/consulta", import.meta.url).pathname, [new URL("./indice.bin", import.meta.url).pathname, "40"], { input: Buffer.from(v.buffer) });
const r = JSON.parse(salida);
const top = reordenar(q, r.top.map((t) => ({ i: t.p, s: t.s })), M, M.normas, 5);
console.log(`Motor NASM: ${r.n} pasajes × ${r.d} dimensiones en ${r.ciclos} ciclos (${(r.ciclos / r.n).toFixed(0)} ciclos por pasaje)`);
// Imprime el texto COMPLETO de cada artículo: palabras de la pregunta subrayadas, frase clave en amarillo
const U = "\x1b[4;1m", Y = "\x1b[30;43m", R0 = "\x1b[0m";
const pintar = (a) => resaltar(a.texto, q).map(([t, f]) => (f.s ? Y : "") + (f.m ? U : "") + t + (f.m || f.s ? R0 : "")).join("");
const completo = process.env.TEXTO_COMPLETO !== "0";
for (const t of top.slice(0, completo ? 3 : 5)) {
  const a = M.normas[t.i];
  console.log(`\n${t.s.toFixed(3)}  ${a.sigla === "EO" ? "Estatuto" : "Reglamento"} Art. ${a.num}${a.nombre ? " (" + a.nombre + ")" : ""}`);
  console.log([a.titulo, a.capitulo, a.seccion].filter(Boolean).join(" > "));
  console.log(completo ? pintar(a) : a.texto.slice(0, 90) + "…");
}
