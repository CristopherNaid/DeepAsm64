/** @type {import("next").NextConfig} */
const nextConfig = {
  // Incluye los binarios NASM y el indice normativo en las funciones serverless
  outputFileTracingIncludes: {
    "/api/consulta": ["./bin/consulta", "./public/normas/**"],
    "/api/entrenar": ["./bin/deepasm64"],
    "/api/bench": ["./bin/deepasm64"],
  },
};
export default nextConfig;
