// Genera el índice de la consulta normativa:
//   indice.bin  -> [N:int32][D:int32][0][0] + N×D float32 (cabecera de 16 bytes: filas alineadas a 16 para movaps)
//                  N = pasajes (los artículos largos se parten en varios)
//   modelo.json -> vocabulario, idf, pasajes y datos de cada artículo
// Uso: node indexar.mjs     (después de python3 parsear.py)
import fs from "fs";
import { crearModelo, vectorArticulo, textoPasaje } from "./vectorizar.mjs";
const normas = JSON.parse(fs.readFileSync(new URL("./normas.json", import.meta.url)));
const modelo = crearModelo(normas), N = modelo.pasajes.length, D = modelo.D;
const buf = Buffer.alloc(16 + N * D * 4);
buf.writeInt32LE(N, 0); buf.writeInt32LE(D, 4);
modelo.pasajes.forEach((p, i) => vectorArticulo(textoPasaje(normas, p), modelo).forEach((x, j) => buf.writeFloatLE(x, 16 + (i * D + j) * 4)));
fs.writeFileSync(new URL("./indice.bin", import.meta.url), buf);
fs.writeFileSync(new URL("./modelo.json", import.meta.url), JSON.stringify({ ...modelo, normas }));
console.log(`indice.bin: ${normas.length} artículos -> ${N} pasajes × ${D} dimensiones (${(buf.length / 1e6).toFixed(2)} MB)`);

// copia para la página web (búsqueda en el navegador si el servidor no responde)
const WEB = new URL("../web/", import.meta.url);
if (fs.existsSync(WEB)) {
  fs.mkdirSync(new URL("public/normas/", WEB), { recursive: true });
  fs.copyFileSync(new URL("./indice.bin", import.meta.url), new URL("public/normas/indice.bin", WEB));
  fs.copyFileSync(new URL("./modelo.json", import.meta.url), new URL("public/normas/modelo.json", WEB));
  fs.copyFileSync(new URL("./vectorizar.mjs", import.meta.url), new URL("lib/vectorizar.mjs", WEB));
  console.log("Copiado a web/public/normas y web/lib/vectorizar.mjs");
}
