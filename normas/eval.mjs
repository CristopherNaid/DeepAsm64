import fs from "fs";
import { vectorPregunta, buscar, reordenar } from "./vectorizar.mjs";
const M = JSON.parse(fs.readFileSync("modelo.json"));
const b = fs.readFileSync("indice.bin"); const n = b.readInt32LE(0);
const idx = new Float32Array(b.buffer, b.byteOffset + 16, n * M.D);
const T = [["¿Quiénes conforman el ICU?", ["RD5", "EO25"]], ["requisitos para ser rector", ["EO38"]], ["sanciones a los consejeros por faltas", ["RD16", "EO28"]],
["¿cómo se elige la directiva del ICU?", ["RD21", "RD10"]], ["¿cuánto dura el mandato del rector?", ["EO37"]], ["¿la universidad es gratuita?", ["EO1"]],
["¿Cuántos minutos tiene un consejero para intervenir en el debate?", ["RD51"]], ["¿Qué es el cogobierno paritario?", ["EO4", "EO24"]],
["quorum para sesionar el consejo", ["RD46"]], ["¿quién convoca a sesión del ICU?", ["EO31"]], ["¿qué es la autonomía universitaria?", ["EO4", "EO1"]],
["¿cuántos delegados estudiantiles hay en el ICU?", ["RD5"]], ["¿puede un consejero ser interrumpido?", ["RD54"]], ["¿las sesiones del ICU son públicas?", ["EO32"]]];
let h1 = 0, h3 = 0;
for (const [q, ok] of T) {
  const top = reordenar(q, buscar(vectorPregunta(q, M), idx, n, M.D, 40), M, M.normas, 3).map((t) => M.normas[t.i].sigla + M.normas[t.i].num);
  if (ok.includes(top[0])) h1++; if (top.some((x) => ok.includes(x))) h3++;
  console.log(ok.includes(top[0]) ? "✓" : top.some((x) => ok.includes(x)) ? "~" : "✗", q, top.join(" "));
}
console.log("acierto@1", h1, "/", T.length, " acierto@3", h3);
