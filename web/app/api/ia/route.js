// IA en la nube para cualquier telefono: Google Gemini redacta la respuesta usando
// SOLO los articulos que encontro el motor NASM, y cita documento y numero.
// La clave GEMINI_API_KEY vive solo en las variables de entorno de Vercel (nunca en el codigo).
// Modo "expandir": antes de buscar, Gemini lee la pregunta (y la conversacion previa) junto con el
// mapa del Estatuto y del Reglamento, y devuelve palabras clave y articulos candidatos.
// El motor NASM sigue siendo el que busca y ordena; la IA solo le ayuda a entender la pregunta.
import { MAPA } from "@/lib/mapaNormativo";

export const dynamic = "force-dynamic";

const SISTEMA_EXPANDIR =
  "Ayudas a un buscador del Estatuto Organico de la UAGRM (EO) y del Reglamento General y de Debates del ICU (RD). " +
  "Recibes el mapa de capitulos y secciones con sus rangos de articulos, la conversacion previa y la pregunta nueva. " +
  "Devuelve SOLO JSON: {\"consulta\": \"pregunta reescrita completa y autonoma, en espanol, usando el vocabulario formal de la normativa\", " +
  "\"claves\": \"8 a 15 palabras clave y sinonimos formales\", \"articulos\": [{\"doc\":\"EO\"|\"RD\",\"num\":numero}]} " +
  "con hasta 4 articulos probables segun el mapa. Si la pregunta nueva depende de la conversacion previa (por ejemplo 'y cuanto dura?'), completala con ese contexto.";

const SISTEMA =
  "Eres un asistente que responde preguntas sobre el Estatuto Organico de la UAGRM y el Reglamento General y de Debates del Ilustre Consejo Universitario (ICU). " +
  "Responde en espanol, claro y en maximo 6 lineas, usando SOLO los articulos que se te entregan. " +
  "Cita siempre el documento y el numero, por ejemplo (Reglamento, Art. 51) o (Estatuto, Art. 25). " +
  "Si los articulos no responden la pregunta, dilo con claridad y no inventes.";

const BASE = "https://generativelanguage.googleapis.com/v1beta";
const PREFERIDOS = [process.env.GEMINI_MODEL, "gemini-flash-lite-latest", "gemini-flash-latest", "gemini-2.5-flash-lite", "gemini-2.5-flash"].filter(Boolean);
let modelosVivos = null;

// Pide a Google la lista de modelos que acepta esta clave y deja primero los "flash" (rapidos y gratis).
async function modelosDisponibles(clave) {
  if (modelosVivos) return modelosVivos;
  try {
    const r = await fetch(`${BASE}/models?pageSize=200`, { headers: { "x-goog-api-key": clave }, cache: "no-store", signal: AbortSignal.timeout(8000) });
    const j = await r.json();
    const ok = (j.models || [])
      .filter((m) => (m.supportedGenerationMethods || []).includes("generateContent"))
      .map((m) => m.name.replace(/^models\//, ""))
      .filter((n) => n.includes("flash") && !n.includes("image") && !n.includes("tts") && !n.includes("live") && !n.includes("audio"));
    const orden = [...PREFERIDOS.filter((n) => ok.includes(n)), ...ok.filter((n) => !PREFERIDOS.includes(n))];
    if (orden.length) modelosVivos = orden.slice(0, 4);
  } catch (e) { console.error("lista de modelos", e); }
  return modelosVivos || PREFERIDOS;
}

export async function GET() {
  return Response.json({ disponible: Boolean(process.env.GEMINI_API_KEY) });
}

function textoHistorial(h) {
  return (Array.isArray(h) ? h.slice(-3) : [])
    .map((t) => `Usuario: ${String(t.pregunta || "").slice(0, 300)}\nAsistente: ${String(t.respuesta || "").slice(0, 600)}`)
    .join("\n");
}

async function expandir(clave, pregunta, historial) {
  const pedido = {
    systemInstruction: { parts: [{ text: SISTEMA_EXPANDIR }] },
    contents: [{ role: "user", parts: [{ text: `MAPA:\n${MAPA}\n\nCONVERSACION PREVIA:\n${textoHistorial(historial) || "(ninguna)"}\n\nPREGUNTA NUEVA: ${pregunta}` }] }],
    generationConfig: { temperature: 0.1, maxOutputTokens: 400, responseMimeType: "application/json" },
  };
  for (const modelo of await modelosDisponibles(clave)) {
    try {
      const r = await fetch(`${BASE}/models/${modelo}:generateContent`, {
        method: "POST", headers: { "content-type": "application/json", "x-goog-api-key": clave },
        body: JSON.stringify(pedido), signal: AbortSignal.timeout(7000), cache: "no-store",
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) { if (j.error?.status === "RESOURCE_EXHAUSTED") break; continue; }
      const crudo = (j.candidates?.[0]?.content?.parts || []).map((p) => p.text || "").join("");
      const d = JSON.parse(crudo.replace(/^```json|```$/g, "").trim());
      const articulos = (Array.isArray(d.articulos) ? d.articulos : [])
        .filter((a) => (a.doc === "EO" || a.doc === "RD") && Number.isInteger(+a.num) && +a.num > 0 && +a.num < 400)
        .slice(0, 4).map((a) => ({ doc: a.doc, num: +a.num }));
      return Response.json({ consulta: String(d.consulta || pregunta).slice(0, 300), claves: String(d.claves || "").slice(0, 300), articulos, modelo });
    } catch (e) { console.error("expandir", modelo, e.name); }
  }
  return Response.json({ error: "sin-expansion" }, { status: 502 });
}

export async function POST(request) {
  const clave = process.env.GEMINI_API_KEY;
  if (!clave) return Response.json({ error: "sin-clave" }, { status: 503 });
  let cuerpo;
  try { cuerpo = await request.json(); } catch { return Response.json({ error: "JSON invalido" }, { status: 400 }); }
  if (cuerpo.modo === "expandir") {
    const p = String(cuerpo.pregunta || "").trim().slice(0, 300);
    if (p.length < 2) return Response.json({ error: "Faltan datos" }, { status: 400 });
    return expandir(clave, p, cuerpo.historial);
  }
  const pregunta = String(cuerpo.pregunta || "").trim().slice(0, 300);
  const articulos = Array.isArray(cuerpo.articulos) ? cuerpo.articulos.slice(0, 4) : [];
  if (pregunta.length < 3 || !articulos.length) return Response.json({ error: "Faltan datos" }, { status: 400 });
  const contexto = articulos
    .map((a) => `[${String(a.documento || "").slice(0, 80)}, Art. ${String(a.num || "").slice(0, 10)}${a.nombre ? " (" + String(a.nombre).slice(0, 80) + ")" : ""}]\n${String(a.texto || "").slice(0, 1500)}`)
    .join("\n\n");
  const pedido = {
    systemInstruction: { parts: [{ text: SISTEMA }] },
    contents: [{ role: "user", parts: [{ text: `Articulos:\n${contexto}\n\n${textoHistorial(cuerpo.historial) ? "Conversacion previa:\n" + textoHistorial(cuerpo.historial) + "\n\n" : ""}Pregunta: ${pregunta}` }] }],
    generationConfig: { temperature: 0.2, maxOutputTokens: 600 },
  };
  let ultimo = "sin respuesta";
  for (const modelo of await modelosDisponibles(clave)) {
    try {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${modelo}:generateContent`, {
        method: "POST",
        headers: { "content-type": "application/json", "x-goog-api-key": clave },
        body: JSON.stringify(pedido),
        signal: AbortSignal.timeout(12000),
        cache: "no-store",
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) {
        ultimo = `${modelo}: ${r.status} ${j.error?.status || ""}`;
        console.error("Gemini", ultimo, j.error?.message);
        if (j.error?.status === "RESOURCE_EXHAUSTED") return Response.json({ error: "cupo" }, { status: 502 });
        continue; // modelo no disponible o error: probar el siguiente
      }
      const texto = (j.candidates?.[0]?.content?.parts || []).map((p) => p.text || "").join("").trim();
      if (!texto) return Response.json({ error: "vacio" }, { status: 502 });
      // el modelo que respondio pasa al frente para la siguiente consulta
      if (modelosVivos) modelosVivos = [modelo, ...modelosVivos.filter((m) => m !== modelo)];
      return Response.json({ texto, modelo });
    } catch (e) {
      ultimo = `${modelo}: ${e.name}`;
      console.error(e);
    }
  }
  return Response.json({ error: "fallo", detalle: ultimo }, { status: 502 });
}
