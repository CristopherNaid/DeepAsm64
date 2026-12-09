// IA en la nube para cualquier telefono: Google Gemini redacta la respuesta usando
// SOLO los articulos que encontro el motor NASM, y cita documento y numero.
// La clave GEMINI_API_KEY vive solo en las variables de entorno de Vercel (nunca en el codigo).
export const dynamic = "force-dynamic";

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

export async function POST(request) {
  const clave = process.env.GEMINI_API_KEY;
  if (!clave) return Response.json({ error: "sin-clave" }, { status: 503 });
  let cuerpo;
  try { cuerpo = await request.json(); } catch { return Response.json({ error: "JSON invalido" }, { status: 400 }); }
  const pregunta = String(cuerpo.pregunta || "").trim().slice(0, 300);
  const articulos = Array.isArray(cuerpo.articulos) ? cuerpo.articulos.slice(0, 4) : [];
  if (pregunta.length < 3 || !articulos.length) return Response.json({ error: "Faltan datos" }, { status: 400 });
  const contexto = articulos
    .map((a) => `[${String(a.documento || "").slice(0, 80)}, Art. ${String(a.num || "").slice(0, 10)}${a.nombre ? " (" + String(a.nombre).slice(0, 80) + ")" : ""}]\n${String(a.texto || "").slice(0, 1500)}`)
    .join("\n\n");
  const pedido = {
    systemInstruction: { parts: [{ text: SISTEMA }] },
    contents: [{ role: "user", parts: [{ text: `Articulos:\n${contexto}\n\nPregunta: ${pregunta}` }] }],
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
