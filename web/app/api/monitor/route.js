// Estadísticas de la consulta normativa (desde que arrancó el puente)
export const dynamic = "force-dynamic";

export async function GET() {
  const url = process.env.MOTOR_URL;
  const token = process.env.MOTOR_TOKEN;
  if (!url || !token) return Response.json({ error: "sin-puente" }, { status: 503 });
  try {
    const r = await fetch(`${url}/consulta/monitor`, { headers: { authorization: `Bearer ${token}` }, cache: "no-store", signal: AbortSignal.timeout(8000) });
    return Response.json(await r.json(), { status: r.status });
  } catch {
    return Response.json({ error: "sin-puente" }, { status: 502 });
  }
}
