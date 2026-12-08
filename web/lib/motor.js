// Reenvia un pedido al servidor puente en AWS (solo se ejecuta en el servidor de Vercel)
export async function llamarMotor(ruta, cuerpo) {
  const url = process.env.MOTOR_URL;
  const token = process.env.MOTOR_TOKEN;
  if (!url || !token) {
    return Response.json(
      { error: "Falta configurar MOTOR_URL y MOTOR_TOKEN en las variables de entorno." },
      { status: 503 }
    );
  }
  try {
    const respuesta = await fetch(`${url}${ruta}`, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${token}` },
      body: JSON.stringify(cuerpo),
      signal: AbortSignal.timeout(20000),
      cache: "no-store",
    });
    const datos = await respuesta.json();
    return Response.json(datos, { status: respuesta.status });
  } catch {
    return Response.json(
      { error: "No se pudo conectar con el motor en AWS. Revisa que la instancia EC2 esté encendida y el puerto 3001 abierto." },
      { status: 502 }
    );
  }
}
