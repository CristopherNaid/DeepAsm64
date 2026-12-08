import { llamarMotor } from "@/lib/motor";
import { ejecutarNasm, lineasJson, entero } from "@/lib/motorNasm";

export const dynamic = "force-dynamic";

export async function POST(request) {
  const { m, b, alfa, epocas } = await request.json();
  // Si hay un servidor puente configurado (AWS), se usa; si no, el motor corre aqui mismo.
  if (process.env.MOTOR_URL && process.env.MOTOR_TOKEN) return llamarMotor("/entrenar", { m, b, alfa, epocas });
  const mi = entero(Number(m) * 1000, -10000, 10000);
  const bi = entero(Number(b) * 1000, -10000, 10000);
  const ai = entero(Number(alfa) * 1e6, 1, 50000);
  const ei = entero(epocas, 1, 5000);
  if ([mi, bi, ai, ei].includes(null)) return Response.json({ error: "Parametros invalidos" }, { status: 400 });
  try {
    const lineas = lineasJson(await ejecutarNasm("deepasm64", ["json", String(mi), String(bi), String(ai), String(ei)]));
    const resumen = lineas.find((l) => l.fin) || {};
    return Response.json({ parametros: { m: mi / 1000, b: bi / 1000, alfa: ai / 1e6, epocas: ei }, epocas: lineas.filter((l) => !l.fin), resumen, motor: "vercel" });
  } catch (e) {
    console.error(e);
    return Response.json({ error: "Fallo al ejecutar el motor" }, { status: 502 });
  }
}
