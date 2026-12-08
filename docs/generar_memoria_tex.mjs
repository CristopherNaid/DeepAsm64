// Genera la sección "Prueba de escritorio del motor: cómo trabaja la memoria"
// a partir del simulador, para que todas las direcciones y valores del documento
// salgan de la ejecución real del código de motor/nucleo.asm.
// Uso (desde la raíz): node docs/generar_memoria_tex.mjs docs/documentacion/memoria_motor.tex
import fs from "fs";
import { EJEMPLOS, ejecutar, hex, realDeBits, textoReal } from "../web/lib/simulador.mjs";

const salida = process.argv[2] || "memoria_motor.tex";
const ej = EJEMPLOS.find((e) => e.id === "deepasm64");
const r = ejecutar(ej.codigo);
const esc = (t) => String(t).replace(/_/g, "\\_");

// ---------- bytes de cada variable ----------
const todos = [...r.filasData.map((f) => ({ ...f, sec: "data" })), ...r.filasBss.map((f) => ({ ...f, sec: "bss", inicial: 0, final: f.final ?? 0 }))];
const byteEn = (dir, campo) => todos.find((f) => f.dir === dir)[campo];
const dword = (dir, campo) => {
  let v = 0n;
  for (let b = 0; b < 4; b++) v |= BigInt(byteEn(dir + b, campo)) << BigInt(8 * b);
  return v;
};
const bytesTexto = (dir, campo) => [0, 1, 2, 3].map((b) => hex(byteEn(dir + b, campo), 2)).join("\\,");

// ---------- tabla .data ----------
const filasData = [];
const valoresX = ["0.0", "1.0", "2.0", "3.0", "4.0"];
const xs = r.simbolos.datos_x.dir;
valoresX.forEach((v, i) => {
  const dir = xs + 4 * i;
  filasData.push(`${i === 0 ? "\\texttt{datos\\_x}" : ""} & X[${i}] = ${v} & \\texttt{${hex(dir, 16)}} & \\texttt{${bytesTexto(dir, "inicial")}} & \\texttt{${hex(dword(dir, "inicial"), 8)}} \\\\ \\hline`);
});
for (const [nombre, valor] of [["n_datos_f", "5.0"], ["mil_f", "1000.0"], ["millon_f", "1000000.0"]]) {
  const dir = r.simbolos[nombre].dir;
  filasData.push(`\\texttt{${esc(nombre)}} & ${valor} & \\texttt{${hex(dir, 16)}} & \\texttt{${bytesTexto(dir, "inicial")}} & \\texttt{${hex(dword(dir, "inicial"), 8)}} \\\\ \\hline`);
}

// ---------- tabla .bss ----------
const filasBss = ["peso_w", "sesgo_b", "alfa", "m_obj", "b_obj", "mse"].map((nombre) => {
  const dir = r.simbolos[nombre].dir;
  const v = dword(dir, "final");
  return `\\texttt{${esc(nombre)}} & \\texttt{${hex(dir, 16)}} & \\texttt{00\\,00\\,00\\,00} & \\texttt{${bytesTexto(dir, "final")}} & \\texttt{${hex(v, 8)}} & ${textoReal(realDeBits(v))} \\\\ \\hline`;
});

// ---------- iteraciones de la época (tomadas de la traza de XMM) ----------
// cada vez que se ejecuta "addss xmm1, xmm7" termina una iteración
const valorXmm = (reg, hastaPaso) => {
  const lista = r.traza[reg].filter((e) => e.paso <= hastaPaso);
  return lista.length ? realDeBits(BigInt("0x" + lista[lista.length - 1].valor)) : 0;
};
const finesIteracion = r.pasos.filter((p) => p.texto.startsWith("addss xmm1, xmm7")).map((p) => p.n);
const filasIter = finesIteracion.map((paso, i) => {
  const f = (reg) => textoReal(valorXmm(reg, paso));
  const dirX = xs + 4 * i;
  return `${i} & \\texttt{${hex(dirX, 6)}} & ${f("XMM0")} & ${f("XMM5")} & ${f("XMM3")} & ${f("XMM6")} & ${f("XMM2")} & ${f("XMM1")} & ${f("XMM8")} \\\\ \\hline`;
});

const serie = (reg) => finesIteracion.map((paso, i) => `(${i},${valorXmm(reg, paso).toFixed(6)})`).join(" ");
const wFinal = textoReal(realDeBits(dword(r.simbolos.peso_w.dir, "final")));
const bFinal = textoReal(realDeBits(dword(r.simbolos.sesgo_b.dir, "final")));
const mseFinal = textoReal(realDeBits(dword(r.simbolos.mse.dir, "final")));

const tex = String.raw`% ---- generado por docs/generar_memoria_tex.mjs: no editar a mano ----
\subsection{Prueba de Escritorio del Motor: Cómo Trabaja la Memoria.}
\label{sec:memoria_motor}

Para comprobar a mano lo que hace el procesador se realizó la prueba de escritorio del propio
código de DeepAsm~64, es decir, las rutinas \texttt{reiniciar\_modelo} y
\texttt{entrenar\_epoca} del archivo \texttt{nucleo.asm}, precedidas por la conversión de parámetros que hace \texttt{main.asm}
($m = 2500$ milésimas $= 2.5$, $b = 1000$ milésimas $= 1.0$ y $\alpha = 10\,000$ millonésimas
$= 0.01$). Se ejecutó una época completa (${finesIteracion.length} ejemplos, ${r.pasos.length}
instrucciones). La prueba la genera la pestaña \textit{Prueba de escritorio} de la página
(Sección~\ref{sec:prueba_web}) y sus resultados coinciden con los del binario real
al ejecutar
\texttt{./deepasm64 json 2500 1000 10000 1}: $W = 0.760912$, $B = 0.275676$ y
$MSE = 39.293766$.

\subsubsection{Organización de la memoria.}

El programa usa dos zonas de memoria, igual que en la hoja de examen:

\begin{itemize}[leftmargin=*]
\item \textbf{\texttt{section .data}} (datos inicializados) empieza en la dirección
\texttt{0000000000403010}. Cada variable ocupa los bytes que indica su directiva: \texttt{dd}
reserva 4 bytes (DWORD), por eso \texttt{datos\_x}, que tiene 5 reales, ocupa 20 bytes, de
\texttt{0x403010} a \texttt{0x403023}, y la siguiente variable empieza en \texttt{0x403024}.
\item \textbf{\texttt{section .bss}} (variables de reserva) empieza en \texttt{0000000000407030}.
\texttt{resd 1} separa 4 bytes sin valor en el archivo; el sistema operativo los entrega en cero
al cargar el programa. Allí se guardan $W$, $B$, $\alpha$, $m$, $b$ y el MSE.
\item \textbf{Little endian:} x86-64 guarda primero el byte menos significativo. El real
$1.0$ vale \texttt{3F800000} en IEEE~754, pero en memoria aparece como
\texttt{00 00 80 3F}: el byte \texttt{00} en la dirección más baja y \texttt{3F} en la más alta.
\item \textbf{IEEE 754:} los números con decimales no se guardan como enteros. Cada \texttt{dd}
real se codifica con 1 bit de signo, 8 de exponente (con exceso 127) y 23 de mantisa. Por
ejemplo, $2.0 = 1.0 \times 2^{1}$: signo 0, exponente $1 + 127 = 128 =$ \texttt{10000000},
mantisa 0, es decir \texttt{40000000}.
\end{itemize}

\begin{table}[H]
\centering
\setlength{\arrayrulewidth}{0.8pt}
\renewcommand{\arraystretch}{1.25}
\caption{Mapa de la sección \texttt{.data} del motor (bytes en el orden en que están en memoria)}
\label{tab:mapa_data}
{\small
\begin{tabular}{|l|l|c|c|c|}
\hline
\rowcolor[gray]{0.9}\textbf{Variable} & \textbf{Valor} & \textbf{Dirección inicial} & \textbf{Bytes (little endian)} & \textbf{IEEE 754} \\
\hline
${filasData.join("\n")}
\end{tabular}}
\end{table}

\begin{table}[H]
\centering
\setlength{\arrayrulewidth}{0.8pt}
\renewcommand{\arraystretch}{1.25}
\caption{Sección \texttt{.bss} antes y después de una época}
\label{tab:mapa_bss}
{\small
\begin{tabular}{|l|c|c|c|c|c|}
\hline
\rowcolor[gray]{0.9}\textbf{Variable} & \textbf{Dirección} & \textbf{Al cargar} & \textbf{Al terminar} & \textbf{IEEE 754} & \textbf{Valor} \\
\hline
${filasBss.join("\n")}
\end{tabular}}
\end{table}

La Figura~\ref{fig:mapa_memoria} reúne las dos secciones en un solo esquema: cada fila es una
variable de 4 bytes y cada casilla es un byte, en el orden de sus direcciones (+0 a +3). Al leer la
fila de \texttt{datos\_x[1]} de izquierda a derecha aparece \texttt{00 00 80 3F}, que leído al revés
es \texttt{3F800000}, el 1.0 en IEEE~754. En la parte inferior se descompone el peso final $W$ en
sus tres campos: el exponente \texttt{01111110} = 126 indica $2^{126-127} = 2^{-1}$, y la mantisa
$1.521824$ multiplicada por $2^{-1}$ da $0.760912$, el mismo valor que imprime el motor.

\begin{figure}[H]
\centering
\includegraphics[width=\textwidth]{diagramas/mapa_memoria.png}
\caption{Mapa de memoria del motor después de una época y descomposición IEEE~754 del peso $W$ (elaborado en draw.io).}
\label{fig:mapa_memoria}
\end{figure}

Del mapa se obtienen tres conclusiones para la prueba de escritorio. Las direcciones avanzan de 4
en 4 porque todas las variables son \texttt{dd} o \texttt{resd}; si fueran \texttt{dq} avanzarían de
8 en 8. Los valores de \texttt{.data} no cambian durante la ejecución, por eso en la hoja de memoria
aparecen en negro, mientras que todos los de \texttt{.bss} se escriben y aparecen en rojo. Y los
reales nunca se ven como enteros en memoria: 1000.0 no es \texttt{000003E8} sino \texttt{447A0000},
porque está codificado en IEEE~754.

\subsubsection{Cómo se recorre el arreglo.}

\texttt{lea rsi, [datos\_x]} copia en RSI la \textit{dirección} del arreglo
(\texttt{0000000000403010}), no su contenido. Dentro del bucle,
\texttt{movss xmm0, [rsi + rcx*4]} usa direccionamiento con base, índice y escala: como cada
real ocupa 4 bytes, el elemento $i$ está en $\texttt{RSI} + 4i$. Con RCX $= 0, 1, 2, 3, 4$ se
leen las direcciones \texttt{0x403010}, \texttt{0x403014}, \texttt{0x403018}, \texttt{0x40301C}
y \texttt{0x403020}. \texttt{inc rcx}, \texttt{cmp rcx, N\_DATOS} y \texttt{jl .bucle}
repiten el cuerpo mientras $i < 5$.

Los registros generales solo guardan enteros y direcciones; los cálculos con decimales se hacen
en los registros XMM, que se ven en la hoja como 8 dígitos hexadecimales (los 32 bits bajos,
\textit{scalar single}) con su valor decimal. \texttt{push rcx} y \texttt{push rsi} guardan esos
registros en la pila al entrar a \texttt{entrenar\_epoca} y \texttt{pop rsi}, \texttt{pop rcx}
los devuelven al salir, por eso al final RCX y RSI recuperan su valor anterior (cero).

La Figura~\ref{fig:pila} muestra la pila en cuatro momentos. \texttt{call} guarda primero la
dirección de retorno; cada \texttt{push} resta 8 a RSP y escribe 8 bytes en la nueva cima. Los
\texttt{pop} se hacen en orden inverso (primero RSI, luego RCX) porque la pila es LIFO: el último
dato que entra es el primero que sale. Si el orden se invirtiera, RCX recibiría el valor de RSI y
viceversa. Al final, \texttt{ret} saca la dirección de retorno y RSP vuelve exactamente al valor
inicial.

\begin{figure}[H]
\centering
\includegraphics[width=\textwidth]{diagramas/pila.png}
\caption{Estado de la pila durante \texttt{entrenar\_epoca} (elaborado en draw.io).}
\label{fig:pila}
\end{figure}

\begin{table}[H]
\centering
\setlength{\arrayrulewidth}{0.8pt}
\renewcommand{\arraystretch}{1.25}
\caption{Valores de los registros XMM al terminar cada iteración de la época}
\label{tab:iteraciones}
{\footnotesize\setlength{\tabcolsep}{4pt}
\begin{tabular}{|c|c|c|c|c|c|c|c|c|}
\hline
\rowcolor[gray]{0.9}$i$ & \textbf{Dir. X} & \textbf{XMM0} $X$ & \textbf{XMM5} $Y_{real}$ & \textbf{XMM3} $\hat{Y}$ & \textbf{XMM6} $Error$ & \textbf{XMM2} $B$ & \textbf{XMM1} $W$ & \textbf{XMM8} $\sum E^2$ \\
\hline
${filasIter.join("\n")}
\end{tabular}}
\end{table}

La Figura~\ref{fig:iteraciones} grafica la tabla anterior. El error crece de una iteración a la
siguiente aunque $W$ y $B$ mejoran, porque cada ejemplo tiene una salida deseada mayor
($Y = 1, 3.5, 6, 8.5, 11$) y en la primera época el modelo todavía está lejos de ella. Por la
misma razón el ajuste de $W$ es cada vez más grande: el incremento es $\alpha \cdot Error \cdot X$
y tanto el error como $X$ aumentan. Esta es la razón por la que se necesitan muchas épocas: cada
una acerca $W$ y $B$ un poco más a $2.5$ y $1.0$.

\begin{figure}[H]
\centering
\begin{tikzpicture}
\begin{axis}[
  width=0.88\textwidth, height=6.4cm, axis y line*=left,
  xlabel={Iteración $i$ dentro de la época}, ylabel={\textcolor{red!75!black}{Error (XMM6)}},
  xtick={0,1,2,3,4}, ymin=0, ymax=10, grid=major, grid style={gray!25},
  legend style={at={(0.02,0.98)}, anchor=north west, font=\small, fill=white}]
\addplot[color=red!75!black, mark=*, thick, mark size=2.4pt] coordinates {${serie("XMM6")}};
\addlegendentry{Error (eje izquierdo)}
\addlegendimage{color=blue!70!black, mark=square*, thick}
\addlegendentry{Peso $W$ (eje derecho)}
\addlegendimage{color=green!50!black, mark=triangle*, thick}
\addlegendentry{Sesgo $B$ (eje derecho)}
\end{axis}
\begin{axis}[
  width=0.88\textwidth, height=6.4cm, axis y line*=right, axis x line=none,
  ylabel={\textcolor{blue!70!black}{$W$ y $B$}}, xtick={0,1,2,3,4}, ymin=0, ymax=1]
\addplot[color=blue!70!black, mark=square*, thick, mark size=2.4pt] coordinates {${serie("XMM1")}};
\addplot[color=green!50!black, mark=triangle*, thick, mark size=2.6pt] coordinates {${serie("XMM2")}};
\end{axis}
\end{tikzpicture}
\caption{Error, peso y sesgo al final de cada iteración de la primera época (datos de la prueba de escritorio).}
\label{fig:iteraciones}
\end{figure}

Al salir del bucle, \texttt{movss [peso\_w], xmm1} y \texttt{movss [sesgo\_b], xmm2} escriben
$W = ${wFinal}$ y $B = ${bFinal}$ en la sección \texttt{.bss}, y
\texttt{divss xmm8, [n\_datos\_f]} divide la suma entre 5 para dejar $MSE = ${mseFinal}$ en
\texttt{[mse]}. Las Figuras~\ref{fig:hoja_memoria_motor} y~\ref{fig:hoja_registros_motor} son
la hoja de memoria y la hoja de registros que genera la página para este mismo código.

\begin{figure}[H]
\centering
\fbox{\includegraphics[width=0.8\textwidth]{capturas/pdfneurona-2.png}}
\caption{Hoja de memoria de la prueba de escritorio del motor: a la izquierda \texttt{.data}, a la derecha \texttt{.bss}; en rojo los bytes que escribió el programa.}
\label{fig:hoja_memoria_motor}
\end{figure}

\begin{figure}[H]
\centering
\fbox{\includegraphics[width=0.95\textwidth]{capturas/pdfneurona-3.png}}
\caption{Hoja de registros de la prueba de escritorio del motor: solo aparecen los registros que se modificaron, incluidos los XMM con su valor IEEE 754 y su decimal.}
\label{fig:hoja_registros_motor}
\end{figure}
`;
fs.writeFileSync(salida, tex);
console.log(`Escrito ${salida}: ${finesIteracion.length} iteraciones, W=${wFinal}, B=${bFinal}, MSE=${mseFinal}`);
