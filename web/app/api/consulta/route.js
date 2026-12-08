// Envía la pregunta al puente en AWS: el motor NASM busca los artículos del
// Estatuto Orgánico y del Reglamento de Debates (producto punto SIMD).
export const dynamic = "force-dynamic";

export async function POST(request) {
  const url = process.env.MOTOR_URL;
  const token = process.env.MOTOR_TOKEN;
  if (!url || !token) return Response.json({ error: "sin-puente" }, { status: 503 });
  const { pregunta } = await request.json();
  try {
    const r = await fetch(`${url}/consulta`, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${token}` },
      body: JSON.stringify({ pregunta }),
      signal: AbortSignal.timeout(15000),
      cache: "no-store",
    });
    return Response.json(await r.json(), { status: r.status });
  } catch {
    return Response.json({ error: "sin-puente" }, { status: 502 });
  }
}
