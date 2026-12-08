import { llamarMotor } from "@/lib/motor";

export const dynamic = "force-dynamic";

export async function POST(request) {
  const { m, b, alfa, epocas } = await request.json();
  return llamarMotor("/entrenar", { m, b, alfa, epocas });
}
