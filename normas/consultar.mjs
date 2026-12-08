// Prueba de línea de comandos: node consultar.mjs "pregunta"
// Arma el vector de la pregunta y llama al motor NASM (../motor/consulta).
import fs from "fs";
import { execFileSync } from "child_process";
import { vectorPregunta, reordenar, articuloDirecto } from "./vectorizar.mjs";
const M = JSON.parse(fs.readFileSync(new URL("./modelo.json", import.meta.url)));
const q = process.argv.slice(2).join(" ");
const v = vectorPregunta(q, M);
const salida = execFileSync(new URL("../motor/consulta", import.meta.url).pathname, [new URL("./indice.bin", import.meta.url).pathname, "40"], { input: Buffer.from(v.buffer) });
const r = JSON.parse(salida);
const top = reordenar(q, r.top.map((t) => ({ i: t.p, s: t.s })), M, M.normas, 5);
console.log(`Motor NASM: ${r.n} pasajes × ${r.d} dimensiones en ${r.ciclos} ciclos (${(r.ciclos / r.n).toFixed(0)} ciclos por pasaje)`);
for (const t of top) { const a = M.normas[t.i]; console.log(`${t.s.toFixed(3)}  ${a.sigla === "EO" ? "Estatuto" : "Reglamento"} Art. ${a.num} ${a.nombre ? "(" + a.nombre + ")" : ""} — ${a.texto.slice(0, 90)}…`); }
