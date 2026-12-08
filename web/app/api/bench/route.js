import { llamarMotor } from "@/lib/motor";

export const dynamic = "force-dynamic";

export async function POST(request) {
  const { epocas } = await request.json();
  return llamarMotor("/bench", { epocas });
}
