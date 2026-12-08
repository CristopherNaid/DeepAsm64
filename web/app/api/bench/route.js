import { llamarMotor } from "@/lib/motor";
import { ejecutarNasm, lineasJson, entero } from "@/lib/motorNasm";

export const dynamic = "force-dynamic";

export async function POST(request) {
  const { epocas } = await request.json();
  if (process.env.MOTOR_URL && process.env.MOTOR_TOKEN) return llamarMotor("/bench", { epocas });
  const e = entero(epocas, 1, 1000000);
  if (e === null) return Response.json({ error: "Parametros invalidos" }, { status: 400 });
  try {
    const [resultado] = lineasJson(await ejecutarNasm("deepasm64", ["bench", String(e)]));
    return Response.json(resultado);
  } catch (err) {
    console.error(err);
    return Response.json({ error: "Fallo al ejecutar el motor" }, { status: 502 });
  }
}
