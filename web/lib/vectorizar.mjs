// =====================================================================
// DeepAsm 64 :: Aplicación «Consulta normativa»
// Convierte un texto (artículo o pregunta) en un vector de reales float32:
// una posición por cada raíz de palabra del vocabulario (≈2 300). El producto
// punto pregunta·artículo (puntaje BM25) lo hace el motor en ensamblador
// (motor/consulta.asm) con mulps/addps: 4 floats por instrucción (SIMD).
// Este mismo archivo lo usan el indexador, el puente y la presentación.
// =====================================================================

const STOP = new Set(("a al ante bajo cabe con contra de del desde durante en entre hacia hasta mediante para por segun sin so sobre tras " +
  "el la los las lo un una unos unas y e o u ni que se su sus le les mi mis tu es son ser sera seran sido esta este esto estos estas ese esa " +
  "eso esos esas aquel cual cuales cuando donde como mas menos muy ya no si tambien asi otro otra otros otras dicho dicha mismo misma " +
  "presente cada todo toda todos todas debe deben podra podran puede pueden haber hay ha han fue fueron sean siendo cuyo cuya hasta " +
  "que quien quienes cuanto cuantos cuantas cuanta cual qué tiene tienen tener hace hacer dice decir sobre segun pasa sucede " +
  "seccion capitulo titulo primero segundo tercero cuarto quinto sexto septimo octavo noveno ii iii iv vi vii viii ix xi xii xiii").split(" "));

// sufijos que se quitan para juntar «delegado», «delegados», «delegada»…
const SUFIJOS = ["amientos", "imientos", "amiento", "imiento", "aciones", "uciones", "adoras", "adores", "ancias", "encias",
  "mente", "acion", "ucion", "ables", "ibles", "istas", "ancia", "encia", "adora", "ador", "ados", "adas", "idos", "idas",
  "ando", "iendo", "able", "ible", "ista", "ivos", "ivas", "ivo", "iva", "ado", "ada", "ido", "ida", "es", "as", "os", "s", "a", "o", "e"];

// Frases y sinónimos que se escriben de varias formas se llevan a una sola
// palabra, igual en los artículos y en las preguntas.
const CANON = [
  [/\bilustre consejo universitario\b|\bhonorable consejo universitario\b|\bh c u\b/g, "icu"],
  [/\bfederacion universitaria local\b/g, "ful"], [/\bfederacion universitaria de profesores\b/g, "fup"],
  [/\bsindicato de trabajadores universitarios\b/g, "stu"], [/\bconsejo facultativo\b/g, "consejofacultativo"],
  [/\bcongreso universitario\b/g, "congresouniversitario"], [/\bcogobierno paritario\b/g, "cogobierno"],
  [/\b(constituid[oa]s?|conformad[oa]s?|integrad[oa]s?|conforman?|integran?|componen?|compuest[oa]s?)\b/g, "conforma"],
  [/\b(requisitos?|se requiere|requiere|requieren)\b/g, "requisito"],
  [/\b(convocatorias?|convocad[oa]s?|convocar|convoca|convocan|convocara)\b/g, "convoca"],
  [/\b(elegid[oa]s?|eleccion|elecciones|elige|eligen|elegir|elegira)\b/g, "elige"],
  [/\b(sancion|sanciones|sancionad[oa]s?|sancionar|castig[oa]s?)\b/g, "sancion"],
  [/\b(delegad[oa]s?|consejer[oa]s?)\b/g, "consejero"],
  [/\b(estudiantes?|estudiantil(es)?)\b/g, "estudiante"],
  [/\b(docentes?|profesor(es|as)?)\b/g, "docente"],
  [/\b(periodo|mandato|dura|duracion)\b/g, "periodo"],
  [/\b(minutos?|uso de la palabra|intervenir|intervencion|intervenciones|hablar)\b/g, "usopalabra"],
  [/\b(gratuita|gratuito|gratis|gratuidad)\b/g, "gratuidad"],
  [/\b(publicas?|publicos?|publicidad)\b/g, "publico"],
  [/\b(atribuciones|atribucion|funciones|deberes|competencias)\b/g, "atribucion"],
];
export function normalizar(t) {
  let s = String(t).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
  for (const [re, r] of CANON) s = s.replace(re, r);
  return s;
}

export function raiz(p) {
  for (const s of SUFIJOS) if (p.length - s.length >= 4 && p.endsWith(s)) return p.slice(0, -s.length);
  return p;
}

// sinónimos y siglas frecuentes en la normativa universitaria
const ALIAS = {
  icu: "ilustre consejo universitario", hcu: "consejo universitario", ful: "federacion universitaria local",
  fup: "federacion universitaria profesores", stu: "sindicato trabajadores universitarios", uagrm: "universidad",
  delegado: "delegado consejero", consejero: "consejero delegado", estudiante: "estudiante estudiantil",
  docente: "docente profesor", profesor: "profesor docente", rector: "rector rectoral", decano: "decano facultad",
  votacion: "voto votacion", votar: "voto votacion", minutos: "tiempo minutos uso palabra", intervenir: "uso palabra intervencion",
  hablar: "uso palabra intervencion", sesion: "sesion reunion", quorum: "quorum mitad mas uno",
  conforman: "constituido miembros integrado", conforma: "constituido miembros integrado", integran: "constituido miembros",
  componen: "constituido miembros", compone: "constituido miembros", miembros: "miembros constituido",
  requisitos: "requiere requisitos", requisito: "requiere requisitos", sancion: "sancionado separar falta grave",
  sanciones: "sancionado separar falta grave", castigo: "sancionado separar falta", faltas: "falta grave sancionado",
  elige: "eleccion elegido voto", eligen: "eleccion elegido voto", elegir: "eleccion elegido voto", eleccion: "eleccion elegido voto",
  dura: "periodo años", duracion: "periodo años", mandato: "periodo mandato años", gratis: "gratuita", gratuito: "gratuita",
};

export function tokens(t, conAlias = false) {
  const base = normalizar(t).split(" ").filter((p) => p.length > 1 && !STOP.has(p));
  const ext = [];
  for (const p of base) { ext.push(p); if (conAlias && ALIAS[p]) ext.push(...ALIAS[p].split(" ")); }
  return ext.filter((p) => !STOP.has(p)).map(raiz);
}

export const K1 = 1.2, B = 0.6;

// Vocabulario: cada raíz recibe una posición; D se redondea a múltiplo de 4
// (un registro XMM lleva 4 floats de 32 bits).
// Los artículos largos (p. ej. el Art. 4 del Estatuto, ~1000 palabras) se parten
// en pasajes de 110 palabras que se solapan, para que una idea no se «diluya».
export function pasajes(normas, largo = 110, paso = 80) {
  const out = [];
  normas.forEach((a, i) => {
    const w = a.texto.split(" ");
    if (w.length <= largo + 40) { out.push([i, 0, w.length]); return; }
    for (let k = 0; k < w.length; k += paso) { out.push([i, k, Math.min(w.length, k + largo)]); if (k + largo >= w.length) break; }
  });
  return out;
}
export function textoPasaje(normas, p) {
  const a = normas[p[0]];
  return `${a.nombre} ${a.nombre} ${a.seccion} ${a.texto.split(" ").slice(p[1], p[2]).join(" ")}`;
}

export function crearModelo(normas) {
  const df = new Map(), largos = [], ps = pasajes(normas);
  for (const p of ps) {
    const ts = tokens(textoPasaje(normas, p)); largos.push(ts.length);
    for (const t of new Set(ts)) df.set(t, (df.get(t) || 0) + 1);
  }
  const vocab = [...df.keys()].sort();
  const N = ps.length, D = Math.ceil(vocab.length / 4) * 4;
  const idf = vocab.map((t) => +Math.log(1 + (N - df.get(t) + 0.5) / (df.get(t) + 0.5)).toFixed(5));
  return { D, vocab, idf, pasajes: ps, largoMedio: largos.reduce((x, y) => x + y, 0) / N };
}
const posiciones = new WeakMap();
function pos(modelo) {
  if (!posiciones.has(modelo)) posiciones.set(modelo, new Map(modelo.vocab.map((t, k) => [t, k])));
  return posiciones.get(modelo);
}

// Artículo: pesos BM25 (idf × frecuencia saturada, normalizada por el largo).
export function vectorArticulo(texto, modelo) {
  const P = pos(modelo), ts = tokens(texto), tf = new Map();
  for (const t of ts) if (P.has(t)) tf.set(P.get(t), (tf.get(P.get(t)) || 0) + 1);
  const v = new Float32Array(modelo.D), L = ts.length / modelo.largoMedio;
  for (const [p, c] of tf) v[p] = Math.fround(modelo.idf[p] * (c * (K1 + 1)) / (c + K1 * (1 - B + B * L)));
  return v;
}
// Pregunta: 1 por cada palabra (0.2 si viene de un sinónimo).
// Así, pregunta·artículo = puntaje BM25 del artículo.
export function vectorPregunta(texto, modelo) {
  const P = pos(modelo), v = new Float32Array(modelo.D);
  const base = new Set(tokens(texto, false));
  for (const t of tokens(texto, true)) if (P.has(t)) { const p = P.get(t); v[p] = Math.max(v[p], base.has(t) ? 1 : 0.2); }
  return v;
}

export function textoIndexable(a) {
  return `${a.nombre} ${a.nombre} ${a.seccion} ${a.texto}`;
}

// producto punto con 4 «carriles» como mulps/addps (misma idea que el motor NASM)
export function buscar(q, indice, n, D, k = 5) {
  const pts = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    let c0 = 0, c1 = 0, c2 = 0, c3 = 0; const o = i * D;
    for (let j = 0; j < D; j += 4) {
      c0 += indice[o + j] * q[j]; c1 += indice[o + j + 1] * q[j + 1];
      c2 += indice[o + j + 2] * q[j + 2]; c3 += indice[o + j + 3] * q[j + 3];
    }
    pts[i] = Math.fround((c0 + c2) + (c1 + c3));
  }
  const top = [];
  const usado = new Uint8Array(n);
  for (let r = 0; r < k; r++) {
    let m = -1;
    for (let i = 0; i < n; i++) if (!usado[i] && (m < 0 || pts[i] > pts[m])) m = i;
    if (m < 0) break; usado[m] = 1; top.push({ i: m, s: pts[m] });
  }
  return top;
}

// «artículo 32 del estatuto», «art. 45 reglamento» -> búsqueda directa por número
export function articuloDirecto(pregunta, normas) {
  const t = normalizar(pregunta);
  const m = t.match(/\bart(?:iculo)?\s*(\d{1,3})\b/);
  if (!m) return null;
  const num = +m[1];
  const sigla = /reglamento|debate/.test(t) ? "RD" : /estatuto/.test(t) ? "EO" : null;
  const i = normas.findIndex((a) => a.num === num && (!sigla || a.sigla === sigla));
  return i >= 0 ? i : null;
}

// Segunda etapa (liviana): junta los pasajes por artículo y premia a los que
// nombran las palabras de la pregunta en su encabezado o al inicio del pasaje.
export function reordenar(pregunta, candidatos, modelo, normas, k = 5) {
  const q = [...new Set(tokens(pregunta, false).filter((t) => t.length > 2))];
  const mejor = new Map();
  for (const c of candidatos) {
    const p = modelo.pasajes[c.i], a = normas[p[0]];
    const inicio = new Set(tokens(a.texto.split(" ").slice(p[1], p[1] + 35).join(" ")));
    const cab = new Set(tokens(`${a.nombre} ${a.seccion} ${a.capitulo}`));
    const r1 = q.length ? q.filter((t) => inicio.has(t)).length / q.length : 0;
    const r2 = q.length ? q.filter((t) => cab.has(t)).length / q.length : 0;
    const s = Math.fround(c.s * (1 + 0.5 * r1 + 0.25 * r2));
    if (!mejor.has(p[0]) || mejor.get(p[0]).s < s) mejor.set(p[0], { i: p[0], pasaje: c.i, s0: c.s, s });
  }
  return [...mejor.values()].sort((x, y) => y.s - x.s).slice(0, k);
}

// ---------------------------------------------------------------------
// Resaltado: marca en el texto COMPLETO del artículo lo que pidió el usuario.
//   m = palabra de la pregunta (o su sinónimo): se subraya
//   s = frase que mejor responde: fondo amarillo
// Devuelve [[texto, {m, s}], …] sin cortar nada del artículo.
// ---------------------------------------------------------------------
export function resaltar(texto, pregunta) {
  // palabras de la pregunta + sinónimos (menos la expansión de siglas: «ICU» no debe marcar «universitario»)
  const q = new Set(tokens(pregunta, false));
  for (const p of normalizar(pregunta).split(" ")) if (ALIAS[p] && !["icu", "hcu", "ful", "fup", "stu", "uagrm"].includes(p)) tokens(ALIAS[p], false).forEach((t) => q.add(t));
  if (!q.size) return [[texto, { m: false, s: false }]];
  const trozos = texto.split(/(\s+)/); // palabras y espacios, tal cual
  const stems = trozos.map((w) => (/^\s*$/.test(w) ? [] : tokens(w, false)));
  const coincide = stems.map((ts) => ts.some((t) => q.has(t)));
  // frases: terminan en . ; : ? o en salto de lista (a), b), 1.)
  const frases = []; let ini = 0, pos = 0;
  trozos.forEach((w, i) => { if (/[.;:?]$/.test(w.trim()) && w.trim().length > 1 && !/^\d+\.?$/.test(w.trim())) { frases.push([ini, i]); ini = i + 1; } });
  if (ini < trozos.length) frases.push([ini, trozos.length - 1]);
  const puntaje = frases.map(([a, b]) => { const s = new Set(); for (let i = a; i <= b; i++) stems[i].forEach((t) => q.has(t) && s.add(t)); return s.size; });
  const mejor = Math.max(0, ...puntaje);
  const enFrase = new Array(trozos.length).fill(false);
  if (mejor > 0) {
    let usadas = 0;
    frases.forEach(([a, b], k) => { if (puntaje[k] === mejor && usadas < 2) { usadas++; for (let i = a; i <= b; i++) enFrase[i] = true; } });
  }
  const out = [];
  trozos.forEach((w, i) => {
    const f = { m: coincide[i], s: enFrase[i] };
    const ult = out[out.length - 1];
    // los espacios entre dos palabras de la misma frase también quedan marcados
    if (/^\s+$/.test(w) && ult) { const sig = enFrase[i + 1]; f.s = enFrase[i - 1] && sig; f.m = ult[1].m && coincide[i + 1]; }
    if (ult && ult[1].m === f.m && ult[1].s === f.s) ult[0] += w; else out.push([w, f]);
  });
  return out;
}
