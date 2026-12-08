"use client";

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

// Gráfica de líneas interactiva (Recharts): tooltip al pasar el dedo o el mouse,
// líneas de referencia para los valores objetivo y escala logarítmica opcional.
function reducir(datos, maximo = 300) {
  if (datos.length <= maximo) return datos;
  const paso = datos.length / maximo;
  const salida = [];
  for (let i = 0; i < maximo; i++) salida.push(datos[Math.floor(i * paso)]);
  salida.push(datos[datos.length - 1]);
  return salida;
}

function formatoEje(valor, log) {
  if (log) return Number(valor).toExponential(0);
  return Math.abs(valor) >= 100 ? valor.toFixed(0) : Number(valor.toFixed(2));
}

function Burbuja({ active, payload, label, log }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="burbuja">
      <strong>Época {label}</strong>
      {payload.map((p) => (
        <span key={p.dataKey} style={{ color: p.color }}>
          {p.name}: {log ? Number(p.value).toExponential(3) : Number(p.value).toFixed(6)}
        </span>
      ))}
    </div>
  );
}

export default function Grafica({ titulo, datos, series, log = false, marcador, referencias = [] }) {
  if (!datos?.length) return null;
  const visibles = reducir(datos);
  return (
    <figure className="grafica">
      <figcaption className="grafica__titulo">{titulo}</figcaption>
      <div className="grafica__lienzo">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={visibles} margin={{ top: 8, right: 12, bottom: 4, left: 0 }}>
            <CartesianGrid stroke="#e3e7ee" strokeDasharray="3 3" />
            <XAxis dataKey="epoca" type="number" domain={["dataMin", "dataMax"]} tick={{ fontSize: 12 }}
              tickLine={false} label={{ value: "Época", position: "insideBottom", offset: -2, fontSize: 12 }}
              height={36} />
            <YAxis scale={log ? "log" : "auto"}
              domain={log ? ["auto", "auto"] : [(min) => Math.min(0, Math.floor(min)), (max) => Math.ceil(max * 1.05 * 2) / 2]}
              allowDataOverflow={log} tick={{ fontSize: 12 }} tickLine={false} width={56}
              tickFormatter={(v) => formatoEje(v, log)} />
            <Tooltip content={<Burbuja log={log} />} />
            {series.length > 1 && <Legend verticalAlign="top" height={28} iconType="plainline" wrapperStyle={{ fontSize: 12 }} />}
            {referencias.map((r) => (
              <ReferenceLine key={`${r.y}-${r.color}`} y={r.y} stroke={r.color} strokeDasharray="6 5" strokeOpacity={0.7} />
            ))}
            {marcador !== undefined && <ReferenceLine x={marcador} stroke="#0b2e5c" strokeDasharray="3 3" />}
            {series.map((s) => (
              <Line key={s.clave} type="monotone" dataKey={s.clave} name={s.nombre} stroke={s.color}
                strokeWidth={2.5} dot={false} activeDot={{ r: 5 }} isAnimationActive={false} />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </figure>
  );
}
