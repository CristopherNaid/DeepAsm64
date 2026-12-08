// Pide al puente en AWS que compile la prueba de escritorio en PDF (LaTeX)
export const dynamic = "force-dynamic";

export async function POST(request) {
  const url = process.env.MOTOR_URL;
  const token = process.env.MOTOR_TOKEN;
  if (!url || !token) {
    return Response.json({ error: "Falta configurar MOTOR_URL y MOTOR_TOKEN. Mientras tanto puedes descargar el archivo .tex." }, { status: 503 });
  }
  const { codigo, meta } = await request.json();
  try {
    const respuesta = await fetch(`${url}/prueba`, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${token}` },
      body: JSON.stringify({ codigo, meta }),
      signal: AbortSignal.timeout(60000),
      cache: "no-store",
    });
    if (!respuesta.ok) {
      const datos = await respuesta.json().catch(() => ({ error: "Error del servidor puente" }));
      return Response.json(datos, { status: respuesta.status });
    }
    return new Response(await respuesta.arrayBuffer(), {
      headers: { "content-type": "application/pdf", "content-disposition": 'attachment; filename="prueba_escritorio.pdf"' },
    });
  } catch {
    return Response.json({ error: "No se pudo conectar con el servidor en AWS. Puedes descargar el archivo .tex y compilarlo en Overleaf." }, { status: 502 });
  }
}
