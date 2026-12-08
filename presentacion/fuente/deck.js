// Presentación DeepAsm 64 — tema claro y formal (Feria Facultativa Ensamblador, FICCT-UAGRM)
// Todos los datos salen de la documentación del proyecto.
const { crear, icono, chip, cabecera, tarjeta, linea, THEME, HEX, MONO, SERIF } = require("./base");
// applyTheme escribe los colores del tema en el .pptx; si no está disponible se omite
let applyTheme = async () => {};
try { ({ applyTheme } = require(process.env.SKILL ? process.env.SKILL + "/scripts/apply_theme.js" : "./apply_theme.js")); } catch { /* opcional */ }
const fs = require("fs");
const lu = require("react-icons/lu");
const si = require("react-icons/si");
const REPO = "https://github.com/CristopherNaid/DeepAsm64";

(async () => {
  const { pres, C } = crear();
  let n = 0;
  const secciones = [];
  const nueva = (master, sec) => { n += 1; return pres.addSlide({ masterName: master, sectionTitle: sec }); };
  const txt = (s, t, o) => s.addText(t, { isTextBox: true, margin: 0, color: HEX.texto, fontSize: 14, ...o });
  const ic = {};
  const lista = [
    ["cpu", lu.LuCpu, HEX.marino], ["ojo", lu.LuEye, HEX.rojo], ["rayo", lu.LuZap, HEX.dorado], ["gorro", lu.LuGraduationCap, HEX.marino],
    ["meta", lu.LuTarget, HEX.rojo], ["check", lu.LuCircleCheck, HEX.verde], ["reloj", lu.LuTimer, HEX.dorado], ["ayuda", lu.LuCircleHelp, HEX.rojo],
    ["capas", lu.LuLayers, HEX.marino], ["sigma", lu.LuSigma, HEX.violeta], ["foco", lu.LuLightbulb, HEX.dorado], ["nube", lu.LuCloud, HEX.azul],
    ["cel", lu.LuSmartphone, HEX.marino], ["term", lu.LuTerminal, HEX.marino], ["binario", lu.LuBinary, HEX.azul], ["medidor", lu.LuGauge, HEX.dorado],
    ["codigo", lu.LuCode, HEX.marino], ["llave", lu.LuWrench, HEX.dorado], ["cerebro", lu.LuBrain, HEX.violeta], ["memoria", lu.LuMemoryStick, HEX.dorado],
    ["rama", lu.LuGitBranch, HEX.violeta], ["frasco", lu.LuFlaskConical, HEX.verde], ["libro", lu.LuBookOpen, HEX.marino], ["red", lu.LuNetwork, HEX.violeta],
    ["escudo", lu.LuShieldCheck, HEX.verde], ["portapapeles", lu.LuClipboardList, HEX.marino], ["usuarios", lu.LuUsers, HEX.marino],
    ["cohete", lu.LuRocket, HEX.rojo], ["bandera", lu.LuFlag, HEX.rojo], ["globo", lu.LuGlobe, HEX.azul], ["base", lu.LuDatabase, HEX.verde],
    ["servidor", lu.LuServer, HEX.dorado], ["ruta", lu.LuRoute, HEX.marino], ["bicho", lu.LuBug, HEX.rojo],
    ["linux", si.SiUbuntu, "E95420"], ["gnu", si.SiGnu, "1F2937"], ["node", si.SiNodedotjs, "3C873A"], ["next", si.SiNextdotjs, "000000"],
    ["react", si.SiReact, "0E7490"], ["drawio", si.SiDiagramsdotnet, "F08705"], ["supabase", si.SiSupabase, "3ECF8E"], ["vercel", si.SiVercel, "000000"],
    ["github", si.SiGithub, "1F2937"], ["latex", si.SiLatex, "008080"],
  ];
  for (const [k, comp, col] of lista) ic[k] = await icono(comp, col);
  const circulo = (s, clave, x, y, d, nombre, borde = HEX.borde) => {
    s.addShape("ellipse", { x, y, w: d, h: d, fill: { color: HEX.fondo }, line: { color: borde, width: 1.5 }, objectName: nombre + "_c" });
    s.addImage({ data: ic[clave], x: x + d * 0.24, y: y + d * 0.24, w: d * 0.52, h: d * 0.52, objectName: nombre + "_i" });
  };
  const seccion = (num, titulo, sub, temas, clave) => {
    pres.addSection({ title: titulo });
    const s = nueva("SECCION", titulo);
    secciones.push(n);
    txt(s, num, { x: 8.6, y: 1.2, w: 4.2, h: 3.6, fontSize: 200, bold: true, color: HEX.tinte, fontFace: SERIF, align: "right", valign: "middle", objectName: "a1_zoom_numero" });
    chip(s, `SECCIÓN ${num}`, 0.9, 2.2, { color: HEX.rojo, nombre: "a2_zoom_secchip" });
    s.addText(titulo, { placeholder: "title" });
    s.addText(sub, { placeholder: "body" });
    let x = 0.9;
    temas.forEach((t, k) => { x += chip(s, t, x, 5.05, { color: HEX.marino, tam: 12, nombre: `a${3 + k}_float_tema${k}` }) + 0.2; });
    circulo(s, clave, 11.25, 5.2, 1.2, "a3_zoom_secicono", HEX.marino);
    return s;
  };
  const notas = (s, t) => s.addNotes(t.replace(/\n\s+/g, "\n"));

  // =============================================================== 1. PORTADA
  pres.addSection({ title: "Portada" });
  let s = nueva("PORTADA", "Portada");
  s.addImage({ path: "img/escudo-ficct.png", x: 0.6, y: 0.4, w: 0.92, h: 1.2, objectName: "escudo_portada" });
  txt(s, "UNIVERSIDAD AUTÓNOMA GABRIEL RENÉ MORENO", { x: 1.75, y: 0.5, w: 10, h: 0.42, fontSize: 18, bold: true, color: HEX.marino, fontFace: SERIF });
  txt(s, "Facultad de Ingeniería en Ciencias de la Computación y Telecomunicaciones", { x: 1.75, y: 0.95, w: 10, h: 0.35, fontSize: 15, color: HEX.tenue });
  txt(s, "Feria Facultativa Ensamblador · Materia: Programación Ensamblador", { x: 1.75, y: 1.3, w: 10, h: 0.32, fontSize: 13, color: HEX.dorado, bold: true });
  txt(s, "DeepAsm 64", { x: 0.6, y: 2.05, w: 7.4, h: 1.0, fontSize: 54, bold: true, color: HEX.marino, fontFace: SERIF, objectName: "a1_fade_titulo" });
  txt(s, "Motor de inteligencia artificial (perceptrón) escrito en ensamblador x86-64 puro (NASM, SSE/SIMD) que muestra el aprendizaje a nivel de bits, registros e IEEE 754",
    { x: 0.6, y: 3.1, w: 7.3, h: 1.1, fontSize: 18, color: HEX.texto, objectName: "a2_float_subtitulo" });
  let cx = 0.6;
  ["RAX", "RCX", "XMM0", "XMM1", "XMM2", "IEEE 754"].forEach((r, k) => {
    cx += chip(s, r, cx, 4.4, { color: k < 2 ? HEX.azul : k < 5 ? HEX.marino : HEX.rojo, nombre: `a3_zoom_chip${k}` }) + 0.16;
  });
  txt(s, [
    { text: "Tutor:  ", options: { bold: true, color: HEX.marino } }, { text: "MSc. Ing. Valentín Guzmán Flores", options: { breakLine: true } },
    { text: "N.º de proyecto:  ", options: { bold: true, color: HEX.marino } }, { text: "123", options: { breakLine: true } },
    { text: "Repositorio:  ", options: { bold: true, color: HEX.marino } }, { text: "github.com/CristopherNaid/DeepAsm64", options: { color: HEX.azul } },
  ], { x: 0.6, y: 5.0, w: 7.3, h: 1.15, fontSize: 15, paraSpaceAfter: 3, objectName: "a4_float_datos" });
  txt(s, "Santa Cruz de la Sierra – Bolivia  ·  2026", { x: 0.6, y: 6.55, w: 7, h: 0.35, fontSize: 14, color: HEX.tenue, objectName: "a4_float_lugar" });
  tarjeta(s, 8.3, 2.05, 4.45, 4.6, "a5_float_equipo", { relleno: HEX.fondo });
  txt(s, "INTEGRANTES · ING. DE SISTEMAS", { x: 8.5, y: 2.2, w: 4.1, h: 0.35, fontSize: 13, bold: true, color: HEX.marino, objectName: "a5_float_eq_t" });
  const integrantes = [
    ["Carballo Lopez Cristopher Naid", "225000695", "SX"], ["Guzmán Colque Ruth Esther", "225001519", "SX"],
    ["Azurduy Zambrana Angel Moisés", "225000466", "MV"], ["Rosa Cruz José María", "225003015", "MV"],
    ["Magne Manzano Víctor Alejandro", "225001845", "SX"],
  ];
  const cab = (t) => ({ text: t, options: { bold: true, color: "FFFFFF", fill: { color: HEX.marino }, align: "center" } });
  s.addTable([[cab("Nombre"), cab("Registro"), cab("Grupo")],
    ...integrantes.map(([a, b, c], i) => [a, b, c].map((t, k) => ({ text: t, options: { fill: { color: i % 2 ? HEX.superficie : HEX.fondo },
      fontFace: k ? MONO : "Calibri", align: k === 2 ? "center" : "left" } })))],
  { x: 8.45, y: 2.7, w: 4.15, colW: [2.4, 1.1, 0.65], fontSize: 11, color: HEX.texto, border: { type: "solid", color: HEX.borde, pt: 0.75 },
    rowH: 0.58, valign: "middle", margin: [0.03, 0.06, 0.03, 0.06], objectName: "a5_float_tabla" });
  notas(s, `Buenos días, señores jurados, docentes y compañeros. Somos el equipo de DeepAsm 64, de la materia Programación Ensamblador de la FICCT, con la tutoría del MSc. Ing. Valentín Guzmán Flores.
  DeepAsm 64 es una neurona artificial, un perceptrón, escrita completamente en ensamblador x86-64 con NASM. No usa Python ni librerías: el aprendizaje ocurre dentro de los registros XMM del procesador, y lo mostramos bit a bit en formato IEEE 754.
  La exposición sigue el orden de nuestra documentación: introducción, marco teórico, desarrollo, aplicación, resultados y conclusiones.`);

  // =============================================================== 2. CONTENIDO
  s = nueva("CONTENIDO", "Portada");
  cabecera(s, "Presentación", "RIP", n, "Contenido de la exposición");
  const agenda = [
    ["I", "Introducción", "Contexto, problema, justificación y objetivos", "libro"],
    ["II", "Marco teórico", "x86-64, XMM/SIMD, IEEE 754, perceptrón y RDTSC", "gorro"],
    ["III", "Desarrollo", "Metodología, módulos, registros, flujo, código y memoria", "codigo"],
    ["IV", "Aplicación", "Arquitectura en la nube, consola, web y prueba de escritorio", "cel"],
    ["V", "Resultados", "Convergencia, error, rendimiento y pruebas", "medidor"],
    ["VI", "Conclusiones", "Conclusiones, recomendaciones y equipo", "meta"],
  ];
  agenda.forEach(([num, t, d, k], i) => {
    const col = i % 3, fila = Math.floor(i / 3), x = 0.6 + col * 4.12, y = 1.8 + fila * 2.45, g = `a${i + 1}_float_ag${i}`;
    tarjeta(s, x, y, 3.85, 2.15, g);
    circulo(s, k, x + 0.3, y + 0.3, 0.75, g, HEX.marino);
    txt(s, num, { x: x + 2.6, y: y + 0.22, w: 1.0, h: 0.75, fontFace: SERIF, fontSize: 32, bold: true, color: HEX.tinte, align: "right", objectName: g + "_n" });
    txt(s, t, { x: x + 0.3, y: y + 1.17, w: 3.3, h: 0.42, fontSize: 20, bold: true, color: HEX.marino, fontFace: SERIF, objectName: g + "_t" });
    txt(s, d, { x: x + 0.3, y: y + 1.58, w: 3.35, h: 0.48, fontSize: 13, color: HEX.tenue, objectName: g + "_d" });
  });
  notas(s, `La exposición tiene seis partes, en el mismo orden de la documentación. En la introducción explicamos el contexto, el problema, por qué vale la pena resolverlo y qué nos propusimos. En el marco teórico repasamos los conceptos que hacen falta: la arquitectura x86-64, los registros XMM y SIMD, el formato IEEE 754, el complemento a 2, el perceptrón y la medición con RDTSC. En el desarrollo mostramos cómo construimos el motor; en la aplicación, cómo se usa; y terminamos con los resultados medidos y las conclusiones.`);

  // =============================================================== I. INTRODUCCIÓN
  s = seccion("I", "Introducción", "Por qué la inteligencia artificial parece una caja negra y qué nos propusimos", ["Contexto", "Problema", "Justificación", "Objetivos"], "libro");
  notas(s, `Empezamos con la introducción: el contexto del proyecto, el problema que identificamos, por qué se justifica y los objetivos que nos planteamos.`);

  // 4. Contexto
  s = nueva("CONTENIDO", "Introducción");
  cabecera(s, "Introducción", "RAX", n, "Contexto y antecedentes");
  const mundo = (x, titulo, items, k, col, g) => {
    tarjeta(s, x, 1.85, 4.1, 3.4, g, { borde: col, grosor: 1.5, relleno: HEX.fondo });
    circulo(s, k, x + 0.3, 2.1, 0.8, g, col);
    txt(s, titulo, { x: x + 1.25, y: 2.15, w: 2.7, h: 0.7, fontSize: 18, bold: true, color: col, fontFace: SERIF, valign: "middle", objectName: g + "_t" });
    txt(s, items.map((t, i) => ({ text: t, options: { bullet: true, breakLine: i < items.length - 1 } })),
      { x: x + 0.3, y: 3.1, w: 3.6, h: 2.0, fontSize: 14, color: HEX.texto, paraSpaceAfter: 6, valign: "top", objectName: g + "_l" });
  };
  mundo(0.6, "IA con Python", ["TensorFlow, PyTorch, Scikit-Learn", "Modelos rápidos de crear", "Ocultan registros, bits e IEEE 754"], "cerebro", HEX.violeta, "a1_float_m1");
  mundo(8.65, "Ensamblador en clase", ["Aritmética, memoria y syscalls", "Ejercicios aislados de laboratorio", "Sin aplicaciones de mayor impacto"], "cpu", HEX.azul, "a2_float_m2");
  linea(s, 4.75, 3.55, 5.35, 3.55, { flecha: true, color: HEX.marino, nombre: "a3_fade_ml1" });
  linea(s, 8.6, 3.55, 8.0, 3.55, { flecha: true, color: HEX.marino, nombre: "a3_fade_ml2" });
  tarjeta(s, 5.4, 2.35, 2.55, 2.4, "a3_zoom_centro", { relleno: HEX.marino, borde: HEX.marino });
  txt(s, [{ text: "DeepAsm 64", options: { bold: true, fontSize: 20, fontFace: SERIF, breakLine: true } }, { text: "une ambos mundos", options: { fontSize: 14 } }],
    { x: 5.4, y: 2.35, w: 2.55, h: 2.4, color: "FFFFFF", align: "center", valign: "middle", objectName: "a3_zoom_centro_t" });
  tarjeta(s, 0.6, 5.55, 12.15, 1.05, "a4_float_ctx", { relleno: HEX.superficie2, borde: HEX.superficie2 });
  txt(s, "Toma un algoritmo fundamental de la IA, el perceptrón, y lo implementa 100 % en ensamblador x86-64 para Linux, mostrando en tiempo real cómo el procesador ajusta los bits de sus registros para «aprender», también desde un celular.",
    { x: 0.85, y: 5.55, w: 11.7, h: 1.05, fontSize: 15, valign: "middle", objectName: "a4_float_ctx_t" });
  notas(s, `Hoy la inteligencia artificial se enseña casi siempre en Python, con librerías como TensorFlow, PyTorch o Scikit-Learn. Permiten crear modelos muy rápido, pero ocultan por completo lo que hace el hardware: los registros, las instrucciones y la forma en que se guardan los números con decimales.
  Por otro lado, en los cursos de ensamblador trabajamos aritmética, memoria y llamadas al sistema, pero casi siempre con ejercicios aislados, sin conectarlos con aplicaciones de mayor impacto.
  DeepAsm 64 une esos dos mundos: toma el algoritmo más básico de la IA, el perceptrón, y lo escribe completamente en ensamblador x86-64, mostrando cómo el procesador cambia los bits de sus registros para aprender. Además se puede usar desde un celular.`);

  // 5. Problema (árbol)
  s = nueva("CONTENIDO", "Introducción");
  cabecera(s, "Introducción", "RBX", n, "Planteamiento del problema");
  tarjeta(s, 3.4, 1.8, 6.55, 0.95, "a1_zoom_prob", { relleno: HEX.rojo, borde: HEX.rojo });
  txt(s, "Falta de visibilidad a bajo nivel del aprendizaje automático", { x: 3.4, y: 1.8, w: 6.55, h: 0.95, fontSize: 18, bold: true, color: "FFFFFF", align: "center", valign: "middle", fontFace: SERIF, objectName: "a1_zoom_prob_t" });
  const causas = [["IA como caja negra", "No se comprende el formato IEEE 754"], ["Ensamblador aislado de la IA", "Ensamblador percibido como obsoleto"], ["Percepción de sobrecarga", "Rendimiento real subestimado"]];
  linea(s, 6.67, 2.75, 6.67, 3.05, { nombre: "a2_fade_tronco" });
  linea(s, 2.25, 3.05, 11.1, 3.05, { nombre: "a2_fade_barra" });
  txt(s, "CAUSAS", { x: 0.6, y: 3.1, w: 1.2, h: 0.3, fontSize: 11, bold: true, color: HEX.marino, objectName: "a2_fade_lc" });
  txt(s, "EFECTOS", { x: 0.6, y: 4.95, w: 1.2, h: 0.3, fontSize: 11, bold: true, color: HEX.dorado, objectName: "a5_fade_le" });
  causas.forEach(([c, e], i) => {
    const x = 0.6 + i * 4.12, cxm = x + 1.92;
    linea(s, cxm, 3.05, cxm, 3.4, { flecha: true, nombre: `a${3 + i}_fade_cl${i}` });
    tarjeta(s, x + 0.2, 3.45, 3.45, 1.0, `a${3 + i}_float_c${i}`, { relleno: HEX.superficie2, borde: HEX.marino });
    txt(s, c, { x: x + 0.2, y: 3.45, w: 3.45, h: 1.0, fontSize: 16, bold: true, color: HEX.marino, align: "center", valign: "middle", objectName: `a${3 + i}_float_c${i}_t` });
    linea(s, cxm, 4.45, cxm, 5.25, { flecha: true, color: HEX.dorado, nombre: `a${6 + i}_fade_el${i}` });
    tarjeta(s, x + 0.2, 5.3, 3.45, 1.0, `a${6 + i}_float_e${i}`, { relleno: "FFF7E6", borde: HEX.amarillo });
    txt(s, e, { x: x + 0.2, y: 5.3, w: 3.45, h: 1.0, fontSize: 15, color: HEX.texto, align: "center", valign: "middle", objectName: `a${6 + i}_float_e${i}_t` });
  });
  notas(s, `Este es el árbol de problemas de nuestra documentación. El problema central es la falta de visibilidad a bajo nivel del aprendizaje automático.
  Tiene tres causas. La primera: la IA se usa como una caja negra; el estudiante ve un número decimal que cambia, pero no cómo lo calculan los registros. Su efecto es que no se comprende el formato IEEE 754. La segunda: el ensamblador se enseña aislado de aplicaciones modernas, y por eso se percibe como un lenguaje obsoleto. La tercera: se cree que la IA siempre necesita infraestructura pesada, y así se subestima lo que puede hacer el código nativo, que ejecuta millones de iteraciones en milisegundos.`);

  // 6. Justificación
  s = nueva("CONTENIDO", "Introducción");
  cabecera(s, "Introducción", "RCX", n, "Justificación");
  const just = [
    ["Técnica", HEX.marino, [["cpu", "Arquitectura de computadoras", "registros generales, XMM y syscalls sin librerías"], ["cerebro", "IA a bajo nivel", "forward pass y gradiente con instrucciones ss"],
      ["binario", "Representación numérica", "IEEE 754 decodificado con shr y and"], ["nube", "Software y nube", "AWS EC2, Vercel y Supabase por capas"]]],
    ["Académica", HEX.rojo, [["ojo", "Aprendizaje visible", "el entrenamiento se ve bit a bit, en vivo"], ["gorro", "Toda la asignatura", "complemento a 2, tipos de datos, MOV, XOR, CMP, saltos"],
      ["medidor", "Rendimiento medible", "ciclos de reloj con RDTSC"], ["cel", "Accesible", "el jurado lo usa desde su celular"]]],
  ];
  just.forEach(([t, col, items], c) => {
    const x = 0.6 + c * 6.2;
    txt(s, `JUSTIFICACIÓN ${t.toUpperCase()}`, { x, y: 1.75, w: 5.9, h: 0.35, fontSize: 13, bold: true, color: col, objectName: `a${1 + c * 5}_fade_jt${c}` });
    items.forEach(([k, a, b], i) => {
      const y = 2.2 + i * 1.12, g = `a${2 + c * 5 + i}_float_j${c}${i}`;
      tarjeta(s, x, y, 5.9, 0.95, g);
      circulo(s, k, x + 0.15, y + 0.12, 0.7, g, col);
      txt(s, a, { x: x + 1.0, y: y + 0.1, w: 4.75, h: 0.38, fontSize: 16, bold: true, color: HEX.texto, objectName: g + "_a" });
      txt(s, b, { x: x + 1.0, y: y + 0.48, w: 4.75, h: 0.38, fontSize: 14, color: HEX.tenue, objectName: g + "_b" });
    });
  });
  notas(s, `El proyecto se justifica desde dos puntos de vista. En lo técnico integra varias áreas de la carrera: arquitectura de computadoras, porque trabajamos directamente con los registros y las llamadas al sistema de Linux; inteligencia artificial a bajo nivel, porque el forward pass y el gradiente se escriben con instrucciones SSE; representación numérica, porque decodificamos IEEE 754 a mano; e ingeniería de software y nube, por la arquitectura por capas.
  En lo académico, el aprendizaje se vuelve visible bit a bit, se aplican todos los temas de la materia, el rendimiento se mide objetivamente con RDTSC, y el jurado puede usar el motor desde su propio celular. Además el costo de desarrollo es nulo: todas las herramientas son libres o tienen planes gratuitos.`);

  // 7. Objetivos
  s = nueva("CONTENIDO", "Introducción");
  cabecera(s, "Introducción", "RDX", n, "Objetivos");
  tarjeta(s, 0.6, 1.8, 4.6, 4.85, "a1_float_og", { relleno: HEX.marino, borde: HEX.marino });
  txt(s, "OBJETIVO GENERAL", { x: 0.9, y: 2.05, w: 4.0, h: 0.4, fontSize: 15, bold: true, color: HEX.amarillo, objectName: "a1_float_og_t" });
  txt(s, "Desarrollar un motor de neurona artificial en ensamblador x86-64 puro que entrene un modelo de regresión lineal, muestre los registros XMM bit a bit (IEEE 754), mida los ciclos de reloj con RDTSC y se use desde una web responsive en la nube.",
    { x: 0.9, y: 2.6, w: 4.05, h: 3.8, fontSize: 17, color: "FFFFFF", valign: "top", fontFace: SERIF, objectName: "a1_float_og_d" });
  const oe = [["Programación SSE nativa", "forward pass y gradiente con instrucciones ss"], ["Decodificador IEEE 754", "signo, exponente y mantisa en color"],
    ["Demostración interactiva", "paso a paso y continuo con el teclado"], ["Métricas con RDTSC", "ciclos de reloj y milisegundos"],
    ["Contenidos de la materia", "complemento a 2, MOV, XOR, CMP y saltos"], ["Plataforma web responsive", "gráficas, registro XMM1 y laboratorio IEEE 754"],
    ["Infraestructura en la nube", "AWS EC2, Vercel y Supabase"]];
  oe.forEach(([t, d], i) => {
    const y = 1.8 + i * 0.7, g = `a${2 + i}_float_oe${i}`;
    tarjeta(s, 5.5, y, 7.25, 0.6, g, { radio: 0.08, sombra: false });
    chip(s, `${i + 1}`, 5.65, y + 0.13, { w: 0.42, h: 0.34, color: HEX.rojo, nombre: g + "_n" });
    txt(s, [{ text: t, options: { bold: true, color: HEX.marino } }, { text: "  ·  " + d, options: { color: HEX.tenue } }], { x: 6.25, y, w: 6.4, h: 0.6, fontSize: 14, valign: "middle", objectName: g + "_t" });
  });
  notas(s, `El objetivo general fue desarrollar un motor de neurona artificial en ensamblador x86-64 puro que entrene un modelo de regresión lineal, que muestre sus registros XMM bit a bit, que mida los ciclos de reloj con RDTSC y que se pueda usar desde una página web en la nube.
  Los siete objetivos específicos son: programar el forward pass y el gradiente con SSE; un decodificador IEEE 754 en color; un modo de demostración interactiva con el teclado; métricas de rendimiento con RDTSC; aplicar los contenidos de la materia; una plataforma web responsive; y la infraestructura en la nube. Al final volveremos a cada uno con su conclusión.`);

  // =============================================================== II. MARCO TEÓRICO
  s = seccion("II", "Marco teórico", "Los conceptos que hacen posible que una neurona aprenda dentro del procesador", ["x86-64", "XMM y SIMD", "IEEE 754", "Complemento a 2", "Perceptrón", "RDTSC"], "gorro");
  notas(s, `Pasamos al marco teórico: los conceptos de arquitectura, representación numérica e inteligencia artificial en los que se basa el proyecto.`);

  // 9. x86-64 registros
  s = nueva("CONTENIDO", "Marco teórico");
  cabecera(s, "Marco teórico", "RSI", n, "Arquitectura x86-64: registros generales");
  txt(s, "UN REGISTRO DE 64 BITS Y SUS PARTES", { x: 0.6, y: 1.75, w: 7, h: 0.32, fontSize: 13, bold: true, color: HEX.marino });
  const partes = [["RAX", 64, 7.2, HEX.marino], ["EAX", 32, 3.6, HEX.azul], ["AX", 16, 2.0, HEX.cian], ["AL", 8, 1.3, HEX.rojo]];
  partes.forEach(([r, b, w, col], i) => {
    const y = 2.2 + i * 0.62, g = `a${1 + i}_wipe_rp${i}`;
    s.addShape("rect", { x: 7.8 - w, y, w, h: 0.48, fill: { color: col }, line: { color: col }, objectName: g });
    txt(s, `${r} · ${b} bits`, { x: 7.8 - w, y, w, h: 0.48, fontSize: 12, bold: true, color: "FFFFFF", align: "center", valign: "middle", fontFace: MONO, objectName: g + "_t" });
  });
  txt(s, "Escribir en EAX pone en cero la mitad alta de RAX.", { x: 0.6, y: 4.75, w: 7.2, h: 0.35, fontSize: 13, color: HEX.tenue, objectName: "a5_fade_rpnota" });
  const regs = ["RAX", "RBX", "RCX", "RDX", "RSI", "RDI", "RBP", "RSP", "R8", "R9", "R10", "R11", "R12", "R13", "R14", "R15"];
  regs.forEach((r, i) => chip(s, r, 0.6 + (i % 8) * 0.9, 5.3 + Math.floor(i / 8) * 0.5, { w: 0.8, color: i < 8 ? HEX.marino : HEX.azul, nombre: `a6_zoom_rg${i}` }));
  tarjeta(s, 8.3, 1.8, 4.45, 4.85, "a7_float_sys", { relleno: HEX.fondo });
  txt(s, "LLAMADAS AL SISTEMA (syscall)", { x: 8.5, y: 1.95, w: 4.1, h: 0.35, fontSize: 13, bold: true, color: HEX.marino, objectName: "a7_float_sys_t" });
  txt(s, "RAX = número · RDI, RSI, RDX, R10, R8, R9 = argumentos", { x: 8.5, y: 2.3, w: 4.1, h: 0.55, fontSize: 12, color: HEX.tenue, objectName: "a7_float_sys_d" });
  const cabT = (t) => ({ text: t, options: { bold: true, color: "FFFFFF", fill: { color: HEX.marino }, align: "center" } });
  s.addTable([[cabT("RAX"), cabT("Llamada"), cabT("Uso en DeepAsm 64")],
    ...[["0", "sys_read", "teclado"], ["1", "sys_write", "pantalla"], ["60", "sys_exit", "terminar"], ["228", "clock_gettime", "tiempo en ns"]].map((f, i) =>
      f.map((t, k) => ({ text: t, options: { fontFace: k < 2 ? MONO : "Calibri", align: k === 0 ? "center" : "left", fill: { color: i % 2 ? HEX.superficie : HEX.fondo } } })))],
  { x: 8.5, y: 3.0, w: 4.05, colW: [0.65, 1.65, 1.75], fontSize: 12, color: HEX.texto, border: { type: "solid", color: HEX.borde, pt: 0.75 }, rowH: 0.5, valign: "middle", objectName: "a8_float_tsys" });
  txt(s, "Sin librería de C: todo se hace con estas cuatro llamadas.", { x: 8.5, y: 5.75, w: 4.1, h: 0.6, fontSize: 13, color: HEX.texto, objectName: "a8_float_tsysn" });
  notas(s, `La arquitectura x86-64 extiende los registros de 32 bits a 64 bits: EAX pasa a RAX, EBX a RBX, y se agregan ocho registros nuevos, de R8 a R15. Como se ve en el gráfico, cada registro tiene partes: RAX de 64 bits contiene a EAX de 32, que contiene a AX de 16, que contiene a AL de 8. Un detalle que usamos: escribir en EAX pone en cero la mitad alta de RAX.
  Estos registros se usan para el control de flujo, el direccionamiento y las llamadas al sistema. En Linux de 64 bits el número de la llamada va en RAX y los argumentos en RDI, RSI, RDX, R10, R8 y R9. DeepAsm 64 usa solo cuatro: read para el teclado, write para la pantalla, exit para terminar y clock_gettime para medir el tiempo. No usamos la librería de C.`);

  // 10. XMM y SIMD
  s = nueva("CONTENIDO", "Marco teórico");
  cabecera(s, "Marco teórico", "XMM0", n, "Registros XMM y SIMD");
  txt(s, "XMM1 · 128 bits = 4 carriles de 32 bits", { x: 0.6, y: 1.75, w: 8, h: 0.35, fontSize: 15, bold: true, color: HEX.marino });
  ["bits 127–96", "bits 95–64", "bits 63–32", "bits 31–0"].forEach((t, k) => {
    const on = k === 3, x = 0.6 + k * 3.04, g = `a${on ? 2 : 1}_wipe_lane${k}`;
    s.addShape("rect", { x, y: 2.2, w: 3.0, h: 0.75, fill: { color: on ? HEX.marino : HEX.superficie }, line: { color: on ? HEX.marino : HEX.borde, width: 1.25 }, objectName: g });
    txt(s, t, { x, y: 2.2, w: 3.0, h: 0.75, fontSize: 15, bold: on, fontFace: MONO, color: on ? "FFFFFF" : HEX.tenue, align: "center", valign: "middle", objectName: g + "_t" });
  });
  txt(s, "carriles no usados en modo escalar", { x: 0.6, y: 3.0, w: 9.0, h: 0.3, fontSize: 12, color: HEX.tenue, align: "center", objectName: "a2_fade_lane_n1" });
  txt(s, "carril escalar «ss»: peso W", { x: 9.72, y: 3.0, w: 3.0, h: 0.3, fontSize: 12, color: HEX.marino, bold: true, align: "center", objectName: "a2_fade_lane_n2" });
  const modo = (x, titulo, d, instr, ej, col, g) => {
    tarjeta(s, x, 3.6, 5.95, 3.0, g, { borde: col, grosor: 1.5, relleno: HEX.fondo });
    txt(s, titulo, { x: x + 0.3, y: 3.75, w: 5.4, h: 0.42, fontSize: 18, bold: true, color: col, fontFace: SERIF, objectName: g + "_t" });
    txt(s, d, { x: x + 0.3, y: 4.2, w: 5.4, h: 0.65, fontSize: 14, color: HEX.tenue, objectName: g + "_d" });
    txt(s, instr, { x: x + 0.3, y: 4.95, w: 5.4, h: 0.4, fontSize: 15, bold: true, fontFace: MONO, color: HEX.texto, objectName: g + "_i" });
    ej.forEach((v, k) => {
      const on = v !== "—";
      s.addShape("rect", { x: x + 0.3 + k * 1.35, y: 5.5, w: 1.28, h: 0.75, fill: { color: on ? HEX.superficie2 : HEX.fondo }, line: { color: on ? col : HEX.borde, width: 1.25 }, objectName: g + `_c${k}` });
      txt(s, v, { x: x + 0.3 + k * 1.35, y: 5.5, w: 1.28, h: 0.75, fontSize: 14, fontFace: MONO, color: on ? HEX.texto : HEX.tenue, align: "center", valign: "middle", objectName: g + `_v${k}` });
    });
  };
  modo(0.6, "Escalar (ss) · usado en DeepAsm 64", "una operación por instrucción, sin la antigua FPU x87", "mulss xmm3, xmm1", ["—", "—", "—", "x0·W"], HEX.marino, "a3_float_esc");
  modo(6.8, "Empaquetado (ps) · trabajo futuro", "hasta cuatro reales de 32 bits por instrucción", "mulps xmm3, xmm1", ["x3·W", "x2·W", "x1·W", "x0·W"], HEX.dorado, "a4_float_emp");
  notas(s, `SSE, Streaming SIMD Extensions, agrega registros de 128 bits, de XMM0 a XMM15. SIMD significa una instrucción, múltiples datos: un registro XMM puede guardar hasta cuatro números reales de 32 bits, uno en cada carril.
  DeepAsm 64 trabaja en modo escalar: usa solo el carril de los 32 bits bajos, donde está, por ejemplo, el peso W. Las instrucciones terminan en ss, de scalar single precision, como mulss, y hacen una operación a la vez. Así evitamos la antigua unidad x87 y cada paso del algoritmo se puede mostrar por separado.
  El modo empaquetado, con instrucciones como mulps, haría cuatro multiplicaciones en una sola instrucción. Lo dejamos como trabajo futuro, para comparar su rendimiento con la versión escalar.`);

  // 11. IEEE 754
  s = nueva("CONTENIDO", "Marco teórico");
  cabecera(s, "Marco teórico", "XMM1", n, "Formato IEEE 754 de 32 bits");
  tarjeta(s, 0.6, 1.75, 12.15, 0.8, "a1_fade_formula", { relleno: HEX.superficie2, borde: HEX.superficie2, sombra: false });
  txt(s, [{ text: "valor = (−1)", options: {} }, { text: "S", options: { superscript: true, color: HEX.signo } }, { text: " × 1.M × 2", options: {} },
    { text: "(E − 127)", options: { superscript: true, color: HEX.expo } }, { text: "        ejemplo:  2.5 = 1.25 × 2¹  →  0x40200000", options: { color: HEX.tenue, fontSize: 16 } }],
  { x: 0.85, y: 1.75, w: 11.7, h: 0.8, fontSize: 22, fontFace: SERIF, valign: "middle", objectName: "a1_fade_formula_t" });
  const bits25 = "01000000001000000000000000000000";
  const ab = 12.1 / 32;
  bits25.split("").forEach((b, k) => {
    const col = k === 0 ? HEX.signo : k < 9 ? HEX.expo : HEX.mant, gr = k === 0 ? 2 : k < 9 ? 3 : 4, x = 0.6 + k * ab;
    s.addShape("rect", { x, y: 2.85, w: ab - 0.04, h: 0.75, fill: { color: b === "1" ? col : HEX.fondo }, line: { color: col, width: 1.25 }, objectName: `a${gr}_zoom_b${k}` });
    s.addText(b, { x, y: 2.85, w: ab - 0.04, h: 0.75, fontFace: MONO, fontSize: 18, bold: true, align: "center", valign: "middle", color: b === "1" ? "FFFFFF" : col, margin: 0, isTextBox: true, objectName: `a${gr}_zoom_bt${k}` });
  });
  txt(s, "bit 31", { x: 0.6, y: 3.62, w: 0.8, h: 0.28, fontSize: 11, color: HEX.tenue });
  txt(s, "bit 0", { x: 11.95, y: 3.62, w: 0.8, h: 0.28, fontSize: 11, color: HEX.tenue, align: "right" });
  [["SIGNO · 1 bit", "S = 0", "positivo", HEX.signo, 2], ["EXPONENTE · 8 bits", "E = 10000000₂ = 128", "128 − 127 = 1  →  2¹", HEX.expo, 3], ["MANTISA · 23 bits", "M = 0100…0₂", "1 + 0.25 = 1.25", HEX.mant, 4]].forEach(([t, b, v, col, gr], i) => {
    const x = 0.6 + i * 4.12, g = `a${gr}_float_cp${i}`;
    tarjeta(s, x, 4.15, 3.85, 1.55, g, { borde: col, grosor: 1.5, relleno: HEX.fondo });
    txt(s, t, { x: x + 0.25, y: 4.27, w: 3.4, h: 0.35, fontSize: 13, bold: true, color: col, objectName: g + "_t" });
    txt(s, b, { x: x + 0.25, y: 4.65, w: 3.4, h: 0.42, fontSize: 17, fontFace: MONO, objectName: g + "_b" });
    txt(s, v, { x: x + 0.25, y: 5.12, w: 3.4, h: 0.42, fontSize: 15, color: HEX.tenue, fontFace: MONO, objectName: g + "_v" });
  });
  txt(s, [{ text: "En memoria (little endian): ", options: { bold: true, color: HEX.marino } }, { text: "00 00 20 40", options: { fontFace: MONO } },
    { text: "  ·  el byte menos significativo va primero.", options: { color: HEX.tenue } }], { x: 0.6, y: 5.95, w: 12.15, h: 0.45, fontSize: 15, objectName: "a5_fade_le" });
  notas(s, `El estándar IEEE 754 define cómo se guardan los números reales. En precisión simple usa 32 bits divididos en tres campos: un bit de signo, ocho de exponente con un sesgo de 127, y veintitrés de mantisa. El valor es menos uno elevado al signo, por uno coma mantisa, por dos elevado al exponente menos 127.
  Por ejemplo, el valor objetivo de nuestro peso, 2.5, es 1.25 por dos a la uno. El signo es 0 porque es positivo. El exponente es 1 más 127, o sea 128, que en binario es 10000000. Y la mantisa es 0.25, que es un solo uno en el segundo bit de la mantisa. En hexadecimal queda 0x40200000.
  En memoria x86 guarda estos cuatro bytes al revés, 00 00 20 40, porque es little endian: el byte menos significativo va en la dirección más baja. Esto lo vamos a ver en la hoja de memoria.`);

  // 12. Complemento a 2
  s = nueva("CONTENIDO", "Marco teórico");
  cabecera(s, "Marco teórico", "RFLAGS", n, "Complemento a 2 frente a signo y magnitud");
  const filasC2 = [
    ["+3 entero (16 bits)", "0000000000000011", "", 16],
    ["−3 en complemento a 2", "1111111111111101", "neg: invertir los bits y sumar 1", 16],
    ["+3.0 en IEEE 754", "01000000010000000000000000000000", "", 32],
    ["−3.0 en IEEE 754", "11000000010000000000000000000000", "solo cambia el bit de signo", 32],
  ];
  filasC2.forEach(([et, bits, nota, nb], i) => {
    const y = 1.85 + i * 1.18, g = `a${1 + i}_wipe_c2${i}`;
    txt(s, et, { x: 0.6, y, w: 3.0, h: 0.5, fontSize: 15, bold: true, color: i < 2 ? HEX.marino : HEX.expo, valign: "middle", objectName: g + "_e" });
    const ancho = nb === 16 ? 0.5 : 0.285;
    bits.split("").forEach((b, k) => {
      let col = i < 2 ? HEX.marino : (k === 0 ? HEX.signo : k < 9 ? HEX.expo : HEX.mant);
      const cambia = (i === 1 && b !== filasC2[0][1][k]) || (i === 3 && k === 0);
      s.addShape("rect", { x: 3.7 + k * ancho, y, w: ancho - 0.03, h: 0.5, fill: { color: cambia ? HEX.amarillo : (b === "1" ? HEX.superficie2 : HEX.fondo) }, line: { color: col, width: 1 }, objectName: g + `_r${k}` });
      txt(s, b, { x: 3.7 + k * ancho, y, w: ancho - 0.03, h: 0.5, fontSize: nb === 16 ? 14 : 11, bold: true, fontFace: MONO, color: col, align: "center", valign: "middle", objectName: g + `_t${k}` });
    });
    if (nota) txt(s, nota, { x: 3.7, y: y + 0.55, w: 9, h: 0.32, fontSize: 13, color: HEX.dorado, bold: true, objectName: g + "_n" });
  });
  txt(s, "DeepAsm 64 muestra las dos representaciones en pantalla: la época en complemento a 2 y los pesos en IEEE 754.", { x: 0.6, y: 6.35, w: 12.15, h: 0.35, fontSize: 14, color: HEX.tenue, objectName: "a5_fade_c2n" });
  notas(s, `El mismo procesador guarda los números negativos de dos formas distintas. Los enteros con signo usan complemento a 2: para obtener menos 3 se invierten todos los bits de 3 y se suma 1. La instrucción neg lo hace directamente. En amarillo se ven los bits que cambian: casi todos.
  En cambio, en IEEE 754 un número negativo solo cambia el bit de signo; el exponente y la mantisa quedan iguales. Esto se llama signo y magnitud.
  DeepAsm 64 muestra las dos representaciones en la consola: el número de época en complemento a 2 de 16 bits, y el peso y el sesgo en IEEE 754. Así se pueden comparar en vivo.`);

  // 13. Perceptrón
  s = nueva("CONTENIDO", "Marco teórico");
  cabecera(s, "Marco teórico", "XMM3", n, "El perceptrón y el descenso de gradiente");
  tarjeta(s, 0.6, 1.8, 7.35, 4.85, "fondo_perc", { relleno: HEX.fondo });
  const nodo = (x, y, d, t, col, g, tam = 22) => {
    s.addShape("ellipse", { x, y, w: d, h: d, fill: { color: HEX.superficie2 }, line: { color: col, width: 2 }, objectName: g });
    txt(s, t, { x, y, w: d, h: d, align: "center", valign: "middle", fontSize: tam, bold: true, fontFace: SERIF, color: col, objectName: g + "_t" });
  };
  nodo(1.0, 2.2, 0.95, "X", HEX.azul, "a1_zoom_px"); nodo(1.0, 4.4, 0.95, "1", HEX.tenue, "a1_zoom_p1");
  nodo(3.85, 3.15, 1.25, "Σ", HEX.rojo, "a2_zoom_psum", 30); nodo(6.45, 3.3, 0.95, "Ŷ", HEX.verde, "a3_zoom_py");
  linea(s, 1.95, 2.68, 3.25, 2.68, { nombre: "a2_fade_l1a" }); linea(s, 3.25, 2.68, 3.85, 3.55, { flecha: true, nombre: "a2_fade_l1b" });
  linea(s, 1.95, 4.88, 3.25, 4.88, { nombre: "a2_fade_l2a" }); linea(s, 3.25, 4.88, 3.85, 4.15, { flecha: true, nombre: "a2_fade_l2b" });
  txt(s, "× W  (XMM1)", { x: 2.05, y: 2.25, w: 1.6, h: 0.35, fontSize: 14, fontFace: MONO, color: HEX.marino, objectName: "a2_fade_pw" });
  txt(s, "× B  (XMM2)", { x: 2.05, y: 4.95, w: 1.6, h: 0.35, fontSize: 14, fontFace: MONO, color: HEX.marino, objectName: "a2_fade_pb" });
  linea(s, 5.1, 3.78, 6.4, 3.78, { flecha: true, nombre: "a3_fade_l3" });
  txt(s, "XMM3", { x: 5.2, y: 3.38, w: 1.1, h: 0.35, fontSize: 14, fontFace: MONO, color: HEX.tenue, align: "center", objectName: "a3_fade_l3t" });
  tarjeta(s, 5.75, 5.2, 2.0, 1.2, "a4_float_perr", { relleno: "FFF7E6", borde: HEX.amarillo, sombra: false });
  txt(s, "Error = Y − Ŷ\n(XMM6)", { x: 5.75, y: 5.2, w: 2.0, h: 1.2, align: "center", valign: "middle", fontSize: 14, fontFace: MONO, objectName: "a4_float_perr_t" });
  linea(s, 6.92, 4.3, 6.92, 5.15, { flecha: true, nombre: "a4_fade_l4" });
  tarjeta(s, 3.2, 5.2, 2.2, 1.2, "a5_float_pup", { relleno: "F3EEFF", borde: HEX.violeta, sombra: false });
  txt(s, "Ajustar W y B\n(gradiente)", { x: 3.2, y: 5.2, w: 2.2, h: 1.2, align: "center", valign: "middle", fontSize: 14, fontFace: MONO, objectName: "a5_float_pup_t" });
  linea(s, 5.7, 5.8, 5.45, 5.8, { flecha: true, nombre: "a5_fade_l5" });
  linea(s, 4.47, 5.15, 4.47, 4.45, { flecha: true, guiones: true, color: HEX.violeta, nombre: "a5_fade_l6" });
  [["Salida", "Ŷ = X·W + B"], ["Error", "Error = Y − Ŷ"], ["Ajuste del peso", "W ← W + α·Error·X"], ["Ajuste del sesgo", "B ← B + α·Error"], ["Calidad por época", "MSE = (1/n) Σ (Y − Ŷ)²"]].forEach(([t, e], i) => {
    const y = 1.8 + i * 0.98, g = `a${6 + i}_float_ec${i}`;
    tarjeta(s, 8.25, y, 4.5, 0.85, g, { radio: 0.08 });
    txt(s, t, { x: 8.45, y: y + 0.06, w: 4.1, h: 0.3, fontSize: 12, color: HEX.tenue, objectName: g + "_t" });
    txt(s, e, { x: 8.45, y: y + 0.36, w: 4.1, h: 0.42, fontSize: 16, bold: true, fontFace: MONO, color: i === 4 ? HEX.rojo : HEX.marino, objectName: g + "_e" });
  });
  notas(s, `El perceptrón es el modelo más simple de neurona artificial: recibe una entrada X, la multiplica por un peso W, le suma un sesgo B y produce una salida predicha. En nuestro motor el peso está en XMM1, el sesgo en XMM2 y la salida en XMM3. Como resolvemos una regresión lineal, la función de activación es la identidad.
  El error es la diferencia entre la salida real y la predicha, y queda en XMM6. Con ese error, el descenso de gradiente ajusta los parámetros: el peso aumenta alfa por error por X y el sesgo aumenta alfa por error, donde alfa es la tasa de aprendizaje.
  La calidad de cada época se mide con el error cuadrático medio, el MSE: el promedio de los errores al cuadrado de los cinco ejemplos.`);

  // 14. RDTSC
  s = nueva("CONTENIDO", "Marco teórico");
  cabecera(s, "Marco teórico", "R12", n, "Medición de rendimiento con RDTSC");
  const pasosR = [["rdtsc", "ciclos_inicio", HEX.marino], ["entrenar_epoca", "bloque medido", HEX.rojo], ["rdtsc", "ciclos_fin", HEX.marino]];
  pasosR.forEach(([a, b, col], i) => {
    const x = 0.6 + i * 4.3, g = `a${1 + i}_float_rd${i}`;
    tarjeta(s, x, 1.9, 3.55, 1.4, g, { borde: col, grosor: 1.5, relleno: HEX.fondo });
    txt(s, a, { x, y: 2.0, w: 3.55, h: 0.6, fontSize: 22, bold: true, fontFace: MONO, color: col, align: "center", valign: "middle", objectName: g + "_a" });
    txt(s, b, { x, y: 2.6, w: 3.55, h: 0.5, fontSize: 15, color: HEX.tenue, align: "center", valign: "middle", objectName: g + "_b" });
    if (i < 2) linea(s, x + 3.6, 2.6, x + 4.25, 2.6, { flecha: true, color: HEX.marino, nombre: `a${2 + i}_fade_rdl${i}` });
  });
  tarjeta(s, 0.6, 3.65, 6.6, 2.95, "a4_float_rdf", { relleno: HEX.superficie2, borde: HEX.superficie2, sombra: false });
  txt(s, "RDTSC (Read Time-Stamp Counter) deja en EDX:EAX los ciclos de reloj desde el encendido del procesador. El tiempo real se mide con clock_gettime.", { x: 0.85, y: 3.8, w: 6.1, h: 1.0, fontSize: 15, objectName: "a4_float_rdf_t" });
  txt(s, [{ text: "t", options: {} }, { text: "ms", options: { subscript: true } }, { text: " = (ciclos", options: {} }, { text: "fin", options: { subscript: true } },
    { text: " − ciclos", options: {} }, { text: "inicio", options: { subscript: true } }, { text: ") / f", options: {} }, { text: "TSC", options: { subscript: true } }, { text: " × 1000", options: {} }],
  { x: 0.85, y: 5.0, w: 6.1, h: 0.8, fontSize: 22, fontFace: SERIF, color: HEX.marino, objectName: "a4_float_rdf_f" });
  [["60 623 796", "ciclos para 1 000 000 de épocas"], ["28.869 ms", "tiempo total medido"], ["12.1", "ciclos por iteración"]].forEach(([v, d], i) => {
    const y = 3.65 + i * 1.0, g = `a${5 + i}_zoom_rdv${i}`;
    tarjeta(s, 7.5, y, 5.25, 0.85, g);
    txt(s, v, { x: 7.7, y, w: 2.5, h: 0.85, fontSize: 24, bold: true, fontFace: MONO, color: [HEX.marino, HEX.rojo, HEX.verde][i], valign: "middle", objectName: g + "_v" });
    txt(s, d, { x: 10.25, y, w: 2.4, h: 0.85, fontSize: 14, color: HEX.tenue, valign: "middle", objectName: g + "_d" });
  });
  notas(s, `Para medir el rendimiento a nivel de hardware usamos la instrucción RDTSC, Read Time-Stamp Counter. Devuelve en EDX y EAX la cantidad de ciclos de reloj desde que se encendió el procesador. Si la leemos antes y después de entrenar, la resta nos da los ciclos que consumió el entrenamiento.
  El tiempo real se mide con la llamada clock_gettime, y las dos magnitudes se relacionan con la frecuencia del contador, según la fórmula.
  Como ejemplo, con un millón de épocas medimos 60 millones 623 mil ciclos y 28.9 milisegundos, es decir, unos 12 ciclos por iteración de aprendizaje.`);

  // 15. Tecnologías web y nube
  s = nueva("CONTENIDO", "Marco teórico");
  cabecera(s, "Marco teórico", "RSP", n, "Tecnologías web y de nube");
  [["next", "Next.js y React", "páginas interactivas; sus API Routes guardan las claves en el servidor"], ["cel", "Diseño responsive", "CSS Grid y @media adaptan la página a celular y computadora"],
   ["node", "Node.js y Express", "servidor puente que ejecuta el binario NASM"], ["servidor", "AWS EC2", "máquina Linux x86-64 real, necesaria para el motor"],
   ["vercel", "Vercel", "publica la web con HTTPS desde GitHub"], ["supabase", "Supabase", "PostgreSQL con seguridad a nivel de filas (RLS)"]].forEach(([k, t, d], i) => {
    const col = i % 3, fila = Math.floor(i / 3), x = 0.6 + col * 4.12, y = 1.85 + fila * 2.4, g = `a${1 + i}_float_tw${i}`;
    tarjeta(s, x, y, 3.85, 2.15, g);
    circulo(s, k, x + 0.3, y + 0.3, 0.8, g, HEX.marino);
    txt(s, t, { x: x + 1.3, y: y + 0.35, w: 2.45, h: 0.7, fontSize: 17, bold: true, color: HEX.marino, valign: "middle", objectName: g + "_t" });
    txt(s, d, { x: x + 0.3, y: y + 1.25, w: 3.3, h: 0.8, fontSize: 14, color: HEX.tenue, objectName: g + "_d" });
  });
  notas(s, `Para que el motor se pueda usar desde un celular usamos estas tecnologías. Next.js y React construyen la página; sus API Routes se ejecutan en el servidor, así que las claves secretas nunca llegan al navegador. El diseño responsive adapta la misma página a celular y computadora.
  Node.js con Express forma el servidor puente que ejecuta el binario de ensamblador. AWS EC2 es necesario porque el motor requiere un procesador x86-64 y llamadas al sistema de Linux reales. Vercel publica la web con HTTPS directamente desde GitHub, y Supabase guarda el historial en PostgreSQL con seguridad a nivel de filas.`);

  // =============================================================== III. DESARROLLO
  s = seccion("III", "Desarrollo", "Cómo construimos el motor: metodología, módulos, registros, flujo, código y memoria", ["Metodología", "Módulos", "Registros", "Flujo", "Código", "Memoria"], "codigo");
  notas(s, `Ahora el desarrollo: cómo construimos el motor paso a paso.`);

  // 17. Metodología
  s = nueva("CONTENIDO", "Desarrollo");
  cabecera(s, "Desarrollo", "RIP", n, "Metodología: fases de construcción");
  const fases = [["Aritmética SSE", "movss, addss, mulss con casos conocidos"], ["Forward y gradiente", "converge a funciones lineales conocidas"], ["Decodificador IEEE 754", "bits contrastados con cálculo independiente"],
    ["Consola y RDTSC", "colores ANSI, paso a paso, ciclos"], ["Modos JSON y bench", "salida para la web y medición"], ["Puente y web", "Node.js, Next.js, celular y computadora"],
    ["Despliegue en la nube", "Supabase, AWS EC2 y Vercel"], ["Ensayo general", "demostración completa cronometrada"]];
  fases.forEach(([t, d], i) => {
    const fila = Math.floor(i / 4), col = fila === 0 ? i : 7 - i, x = 0.6 + col * 3.1, y = 1.95 + fila * 2.35, g = `a${1 + i}_float_fa${i}`;
    tarjeta(s, x, y, 2.75, 1.85, g, { borde: i < 6 ? HEX.marino : HEX.dorado, grosor: 1.25, relleno: HEX.fondo });
    txt(s, `Fase ${i + 1}`, { x: x + 0.2, y: y + 0.15, w: 2.3, h: 0.32, fontSize: 12, bold: true, color: i < 6 ? HEX.rojo : HEX.dorado, objectName: g + "_n" });
    txt(s, t, { x: x + 0.2, y: y + 0.47, w: 2.35, h: 0.6, fontSize: 16, bold: true, color: HEX.marino, valign: "top", objectName: g + "_t" });
    txt(s, d, { x: x + 0.2, y: y + 1.1, w: 2.35, h: 0.65, fontSize: 13, color: HEX.tenue, objectName: g + "_d" });
    if (i < 3) linea(s, x + 2.78, y + 0.92, x + 3.07, y + 0.92, { flecha: true, color: HEX.marino, nombre: `a${2 + i}_fade_fl${i}` });
    if (i === 3) linea(s, x + 1.37, y + 1.88, x + 1.37, y + 2.32, { flecha: true, color: HEX.marino, nombre: `a5_fade_fl3` });
    if (i >= 4 && i < 7) linea(s, x - 0.03, y + 0.92, x - 0.32, y + 0.92, { flecha: true, color: HEX.marino, nombre: `a${2 + i}_fade_fl${i}` });
  });
  txt(s, "Enfoque incremental: cada fase se valida con datos conocidos antes de pasar a la siguiente.", { x: 0.6, y: 6.35, w: 12.15, h: 0.35, fontSize: 14, color: HEX.tenue, objectName: "a9_fade_fanota" });
  notas(s, `Construimos el proyecto en ocho fases, validando cada una antes de pasar a la siguiente. Primero probamos la aritmética SSE con casos numéricos conocidos. Después el forward pass y el gradiente, verificando que el perceptrón converge a funciones lineales conocidas. En la tercera fase contrastamos los bits del decodificador IEEE 754 con un cálculo independiente. Luego integramos la consola con colores, los modos paso a paso y continuo, y el conteo de ciclos.
  En la segunda fila: los modos JSON y de medición, el servidor puente y la página web, el despliegue en la nube y, al final, el ensayo general cronometrado de la demostración.`);

  // 18. Módulos
  s = nueva("CONTENIDO", "Desarrollo");
  cabecera(s, "Desarrollo", "RDI", n, "Arquitectura del motor: cinco módulos");
  tarjeta(s, 4.9, 1.8, 3.55, 1.0, "a1_float_main", { relleno: HEX.marino, borde: HEX.marino });
  txt(s, [{ text: "main.asm", options: { bold: true, fontFace: MONO, breakLine: true } }, { text: "entrada, argumentos y 3 modos", options: {} }], { x: 4.9, y: 1.8, w: 3.55, h: 1.0, align: "center", valign: "middle", fontSize: 15, color: "FFFFFF", objectName: "a1_float_main_t" });
  linea(s, 6.67, 2.8, 6.67, 3.15, { nombre: "a2_fade_mt" }); linea(s, 1.95, 3.15, 11.4, 3.15, { nombre: "a2_fade_mb" });
  [["nucleo.asm", "reiniciar_modelo y entrenar_epoca: forward pass y descenso de gradiente", "cerebro"], ["ieee754.asm", "separa signo, exponente y mantisa con shr y and; los pinta en color", "binario"],
   ["salida.asm", "imprime texto, enteros, decimales y bits sin librería de C", "term"], ["sistema.asm", "llamadas al sistema, RDTSC y clock_gettime", "cpu"]].forEach(([m, d, k], i) => {
    const x = 0.6 + i * 3.1, g = `a${3 + i}_float_mod${i}`;
    linea(s, x + 1.37, 3.15, x + 1.37, 3.5, { flecha: true, nombre: g + "_l" });
    tarjeta(s, x, 3.55, 2.75, 2.5, g, { relleno: HEX.fondo, borde: HEX.marino });
    circulo(s, k, x + 0.98, 3.7, 0.8, g, HEX.marino);
    txt(s, m, { x, y: 4.55, w: 2.75, h: 0.4, align: "center", fontSize: 15, bold: true, fontFace: MONO, color: HEX.rojo, objectName: g + "_t" });
    txt(s, d, { x: x + 0.15, y: 4.95, w: 2.45, h: 1.0, align: "center", fontSize: 13, color: HEX.tenue, objectName: g + "_d" });
  });
  txt(s, [{ text: "Ejecutable ELF64 sin librerías: ", options: { bold: true, color: HEX.marino } }, { text: "código 2 527 B · datos 1 256 B · reservas 200 B · total 3 983 B · ≈ 900 líneas de ensamblador", options: { color: HEX.tenue } }],
    { x: 0.6, y: 6.3, w: 12.15, h: 0.38, fontSize: 14, objectName: "a7_fade_elf" });
  notas(s, `El motor está dividido en cinco módulos que se ensamblan por separado y se enlazan con ld. main.asm es el punto de entrada: lee los argumentos y elige entre el modo consola, el modo JSON que usa la web y el modo de medición.
  nucleo.asm tiene las dos rutinas del aprendizaje: reiniciar_modelo y entrenar_epoca. ieee754.asm separa el signo, el exponente y la mantisa con desplazamientos y máscaras. salida.asm imprime texto, enteros, decimales y bits sin la librería de C. Y sistema.asm reúne las llamadas al sistema y la lectura de RDTSC.
  El ejecutable final ocupa 3 983 bytes en memoria y el código fuente tiene unas 900 líneas de ensamblador.`);

  // 19. Registros
  s = nueva("CONTENIDO", "Desarrollo");
  cabecera(s, "Desarrollo", "XMM2", n, "Asignación de registros");
  txt(s, "PROPÓSITO GENERAL", { x: 0.6, y: 1.75, w: 4.3, h: 0.35, fontSize: 13, bold: true, color: HEX.azul });
  [["RAX", "número de syscall"], ["RCX", "índice i del ejemplo"], ["RSI", "dirección de datos_x"], ["RDI", "argumento de syscall"], ["R12", "contador de épocas"]].forEach(([r, d], i) => {
    const y = 2.2 + i * 0.86, g = `a1_float_rg${i}`;
    tarjeta(s, 0.6, y, 4.3, 0.7, g, { radio: 0.08, sombra: false });
    chip(s, r, 0.75, y + 0.17, { w: 0.85, color: HEX.azul, nombre: g + "_c" });
    txt(s, d, { x: 1.8, y, w: 3.0, h: 0.7, fontSize: 15, valign: "middle", objectName: g + "_d" });
  });
  txt(s, "VECTORIALES SSE (32 bits bajos de cada XMM)", { x: 5.3, y: 1.75, w: 7.4, h: 0.35, fontSize: 13, bold: true, color: HEX.marino });
  [["XMM0", "entrada X"], ["XMM1", "peso W"], ["XMM2", "sesgo B"], ["XMM3", "salida Ŷ"], ["XMM4", "tasa α"], ["XMM5", "salida real Y"], ["XMM6", "error"], ["XMM7", "α·Error, luego ΔW"], ["XMM8", "suma de errores²"], ["XMM9", "error² del ejemplo"]].forEach(([r, d], i) => {
    const col = i < 5 ? 0 : 1, fila = i % 5, x = 5.3 + col * 3.75, y = 2.2 + fila * 0.86, g = `a${2 + fila}_float_rx${i}`, clave = i === 1 || i === 2;
    tarjeta(s, x, y, 3.55, 0.7, g, { radio: 0.08, sombra: false, relleno: clave ? "FDECEE" : HEX.superficie, borde: clave ? HEX.rojo : HEX.borde });
    chip(s, r, x + 0.15, y + 0.17, { w: 0.95, color: clave ? HEX.rojo : HEX.marino, nombre: g + "_c" });
    txt(s, d, { x: x + 1.25, y, w: 2.25, h: 0.7, fontSize: 15, valign: "middle", objectName: g + "_d" });
  });
  txt(s, "En rojo, lo que la neurona aprende: W en XMM1 y B en XMM2.", { x: 5.3, y: 6.35, w: 7.4, h: 0.35, fontSize: 14, color: HEX.tenue, objectName: "a7_fade_rxn" });
  notas(s, `Cada dato del algoritmo tiene un registro fijo. Entre los registros generales, RAX lleva el número de la llamada al sistema, RCX es el índice del ejemplo, RSI guarda la dirección del arreglo de entradas, RDI es el argumento de las llamadas y R12 cuenta las épocas.
  En los registros XMM usamos los 32 bits bajos de cada uno. XMM0 es la entrada, XMM1 el peso y XMM2 el sesgo, en rojo porque es lo que la neurona aprende. XMM3 es la salida, XMM4 la tasa de aprendizaje, XMM5 la salida real, XMM6 el error, XMM7 el incremento, y XMM8 y XMM9 sirven para el error cuadrático medio. Esta asignación fija es la que nos permite mostrar el contenido exacto de cada registro.`);

  // 20. Flujo
  s = nueva("CONTENIDO", "Desarrollo");
  cabecera(s, "Desarrollo", "RIP", n, "Flujo del entrenamiento");
  const cols = [1.6, 4.05, 6.5, 8.95, 11.4];
  const caja = (cxc, y, t, col, g, w = 2.1, h = 0.95, rel = HEX.fondo) => {
    tarjeta(s, cxc - w / 2, y, w, h, g, { relleno: rel, borde: col, grosor: 1.5, sombra: false });
    txt(s, t, { x: cxc - w / 2 + 0.05, y, w: w - 0.1, h, align: "center", valign: "middle", fontSize: 14, objectName: g + "_t" });
  };
  const rombo = (cxc, cy, t, g, w = 2.2, h = 1.25) => {
    s.addShape("diamond", { x: cxc - w / 2, y: cy - h / 2, w, h, fill: { color: "FFF7E6" }, line: { color: HEX.amarillo, width: 1.5 }, objectName: g });
    txt(s, t, { x: cxc - w / 2 + 0.3, y: cy - h / 2 + 0.2, w: w - 0.6, h: h - 0.4, align: "center", valign: "middle", fontSize: 13, objectName: g + "_t" });
  };
  const yA = 2.15, yB = 4.35;
  caja(cols[0], yA, "Inicializar\nW = B = 0 (xorps)", HEX.azul, "a1_float_f0");
  [["Leer X[i]\n[rsi + rcx*4]", HEX.violeta], ["Propagar\nŶ = X·W + B", HEX.rojo], ["Calcular error\nError = Y − Ŷ", HEX.rojo], ["Ajustar W y B\ni ← i + 1", HEX.verde]].forEach(([t, col], i) => {
    linea(s, cols[i] + 1.05, yA + 0.47, cols[i + 1] - 1.05, yA + 0.47, { flecha: true, nombre: `a${2 + i}_fade_fl${i}` });
    caja(cols[i + 1], yA, t, col, `a${2 + i}_float_f${i + 1}`);
  });
  linea(s, cols[4], yA + 0.95, cols[4], yB - 0.03, { flecha: true, nombre: "a6_fade_f5l" });
  rombo(cols[4], yB + 0.6, "¿i < 5?", "a6_zoom_d1");
  linea(s, cols[4] + 1.1, yB + 0.6, 12.78, yB + 0.6, { nombre: "a7_fade_si1" }); linea(s, 12.78, yB + 0.6, 12.78, 1.85, { nombre: "a7_fade_si2" });
  linea(s, 12.78, 1.85, cols[1], 1.85, { nombre: "a7_fade_si3" }); linea(s, cols[1], 1.85, cols[1], yA - 0.03, { flecha: true, nombre: "a7_fade_si4" });
  txt(s, "Sí", { x: 12.3, y: yB + 0.2, w: 0.45, h: 0.3, fontSize: 13, bold: true, color: HEX.verde, objectName: "a7_fade_si_t" });
  linea(s, cols[4] - 1.1, yB + 0.6, cols[3] + 1.15, yB + 0.6, { flecha: true, nombre: "a8_fade_no1" });
  txt(s, "No", { x: cols[4] - 1.55, y: yB + 0.2, w: 0.45, h: 0.3, fontSize: 13, bold: true, color: HEX.rojo, objectName: "a8_fade_no1t" });
  rombo(cols[3], yB + 0.6, "¿MSE < 10⁻⁶ o 2000 épocas?", "a8_zoom_d2", 2.3, 1.45);
  linea(s, cols[3] - 1.15, yB + 0.6, cols[2] + 1.05, yB + 0.6, { flecha: true, nombre: "a9_fade_no2" });
  txt(s, "No", { x: cols[3] - 1.6, y: yB + 0.2, w: 0.45, h: 0.3, fontSize: 13, bold: true, color: HEX.rojo, objectName: "a9_fade_no2t" });
  caja(cols[2], yB + 0.13, "Nueva época\ni ← 0 · RDTSC", HEX.amarillo, "a9_float_f6");
  linea(s, cols[2] - 1.05, yB + 0.6, cols[1], yB + 0.6, { nombre: "a9_fade_ep1" }); linea(s, cols[1], yB + 0.6, cols[1], yA + 0.98, { flecha: true, nombre: "a9_fade_ep2" });
  linea(s, cols[3], yB + 1.33, cols[3], 6.05, { flecha: true, nombre: "a10_fade_finl" });
  txt(s, "Sí", { x: cols[3] + 0.1, y: yB + 1.38, w: 0.45, h: 0.3, fontSize: 13, bold: true, color: HEX.verde, objectName: "a10_fade_fint" });
  s.addShape("roundRect", { x: cols[3] - 0.9, y: 6.08, w: 1.8, h: 0.55, rectRadius: 0.27, fill: { color: HEX.marino }, line: { color: HEX.marino }, objectName: "a10_zoom_fin" });
  txt(s, "Fin", { x: cols[3] - 0.9, y: 6.08, w: 1.8, h: 0.55, align: "center", valign: "middle", fontSize: 14, bold: true, color: "FFFFFF", objectName: "a10_zoom_fin_t" });
  notas(s, `Este es el flujo del entrenamiento. Se inicializan el peso y el sesgo en cero con xorps, porque un XOR de un registro consigo mismo da cero. Se lee el ejemplo i con el direccionamiento rsi más rcx por 4, porque cada real ocupa 4 bytes. Se propaga, se calcula el error y se ajustan el peso y el sesgo; el índice avanza.
  Si quedan ejemplos, se vuelve a leer el siguiente. Cuando se procesan los cinco termina la época, y se revisa si el error ya es menor que diez a la menos seis o si se llegó a 2000 épocas. Esa comparación usa comiss y el salto jb, porque comiss compara reales. Si no se cumple, empieza otra época. Con los valores por defecto el motor termina en la época 261.`);

  // 21. Código
  s = nueva("CONTENIDO", "Desarrollo");
  cabecera(s, "Desarrollo", "RIP", n, "Código NASM: el bucle de aprendizaje");
  tarjeta(s, 0.6, 1.8, 7.75, 4.85, "fondo_codigo", { relleno: "F8FAFC", borde: HEX.borde });
  txt(s, "nucleo.asm · entrenar_epoca", { x: 0.85, y: 1.9, w: 5, h: 0.3, fontSize: 12, color: HEX.tenue, fontFace: MONO });
  const codigo = [[".bucle:", "", ""], ["movss", "xmm0, [rsi + rcx*4]", "X[i]"], ["movss", "xmm3, xmm0", "forward"], ["mulss", "xmm3, xmm1", "X·W"], ["addss", "xmm3, xmm2", "Ŷ = X·W + B"],
    ["movss", "xmm6, xmm5", "error"], ["subss", "xmm6, xmm3", "Y − Ŷ"], ["movss", "xmm7, xmm4", "gradiente"], ["mulss", "xmm7, xmm6", "α·Error"], ["addss", "xmm2, xmm7", "B += α·Error"],
    ["mulss", "xmm7, xmm0", "α·Error·X"], ["addss", "xmm1, xmm7", "W += ΔW"]];
  const colorOp = (o) => o.split(/(\[[^\]]+\]|xmm\d+|r[a-z0-9]+)/).filter(Boolean).map((p) => ({ text: p, options: { color: p.startsWith("[") ? "B45309" : /^(xmm|r)/.test(p) ? HEX.verde : HEX.texto } }));
  codigo.forEach(([m, o, c], i) => {
    const partes = m.endsWith(":") ? [{ text: m, options: { color: HEX.violeta, bold: true } }] :
      [{ text: "    " + m.padEnd(7), options: { color: HEX.marino, bold: true } }, ...colorOp(o.padEnd(21)), { text: "; " + c, options: { color: "6B7280" } }];
    s.addText(partes, { x: 0.85, y: 2.3 + i * 0.355, w: 7.4, h: 0.34, fontFace: MONO, fontSize: 14, margin: 0, isTextBox: true, valign: "middle", objectName: `a${1 + i}_appear_cod${i}` });
  });
  [["Leer el ejemplo", "Base RSI + índice RCX × 4: cada real ocupa 4 bytes.", HEX.violeta, 2, 2.3], ["Forward pass", "XMM3 = X·W + B, con instrucciones ss de 32 bits.", HEX.rojo, 5, 3.72],
   ["Error y gradiente", "B y W se corrigen en los registros: no se lee .bss dentro del bucle.", HEX.verde, 12, 5.14]].forEach(([t, d, col, ord, y]) => {
    const g = `a${ord}_float_ex${ord}`;
    tarjeta(s, 8.65, y, 4.1, 1.3, g, { borde: col, grosor: 1.5, relleno: HEX.fondo });
    txt(s, t, { x: 8.9, y: y + 0.12, w: 3.7, h: 0.38, fontSize: 16, bold: true, color: col, objectName: g + "_t" });
    txt(s, d, { x: 8.9, y: y + 0.5, w: 3.7, h: 0.72, fontSize: 14, color: HEX.tenue, objectName: g + "_d" });
  });
  notas(s, `Este es el bucle de entrenar_epoca, que aparece línea por línea. La primera instrucción carga el ejemplo i en XMM0: la dirección es RSI más RCX por 4. Las tres siguientes hacen el forward pass: copian X a XMM3, lo multiplican por el peso con mulss y le suman el sesgo con addss.
  Después subss calcula el error, y las últimas cinco líneas hacen el descenso de gradiente: alfa por error se suma al sesgo y, multiplicado por X, se suma al peso.
  Dentro del bucle el peso y el sesgo nunca se leen ni se escriben en memoria: se cargan una vez al empezar la época y se guardan al terminar. Por eso cada iteración cuesta tan pocos ciclos.`);

  // 22. Memoria
  s = nueva("CONTENIDO", "Desarrollo");
  cabecera(s, "Desarrollo", "RBP", n, "Prueba de escritorio: cómo trabaja la memoria");
  tarjeta(s, 0.6, 1.8, 8.5, 4.75, "a1_fade_mapa_f", { relleno: HEX.fondo, sombra: false });
  s.addImage({ path: "img/mapa_memoria.png", x: 0.7, y: 1.95, w: 8.3, h: 4.5, objectName: "a1_fade_mapa" });
  [[".data desde 0x403010", "datos_x ocupa 20 bytes (5 × dd); las direcciones avanzan de 4 en 4."], [".bss desde 0x407030", "empieza en cero; al terminar la época guarda W, B y el MSE."],
   ["Little endian", "1.0 = 0x3F800000 se guarda 00 00 80 3F."], ["W final = 0x3F42CB20", "exponente 126 → 2⁻¹; mantisa 1.521824 → W = 0.760912."]].forEach(([t, d], i) => {
    const y = 1.8 + i * 1.2, g = `a${2 + i}_float_mm${i}`;
    tarjeta(s, 9.35, y, 3.4, 1.05, g);
    txt(s, t, { x: 9.5, y: y + 0.08, w: 3.15, h: 0.35, fontSize: 14, bold: true, color: HEX.marino, objectName: g + "_t" });
    txt(s, d, { x: 9.5, y: y + 0.43, w: 3.15, h: 0.6, fontSize: 12, color: HEX.tenue, objectName: g + "_d" });
  });
  notas(s, `Hicimos la prueba de escritorio del propio motor, con una época completa. El mapa muestra la memoria byte por byte. La sección .data empieza en la dirección 0x403010: datos_x tiene cinco reales de cuatro bytes, así que ocupa 20 bytes y las direcciones avanzan de 4 en 4. La sección .bss empieza en 0x407030 y vale cero al cargar el programa; al terminar la época guarda el peso, el sesgo y el error.
  Se ve el orden little endian: el 1.0, que es 3F800000, aparece como 00 00 80 3F. Y abajo se descompone el peso final, 0x3F42CB20: exponente 126, es decir dos a la menos uno, por la mantisa 1.52, da 0.760912, exactamente lo que imprime el motor real.`);

  // 23. Pila
  s = nueva("CONTENIDO", "Desarrollo");
  cabecera(s, "Desarrollo", "RSP", n, "La pila en entrenar_epoca");
  tarjeta(s, 0.6, 1.8, 12.15, 4.05, "a1_fade_pila_f", { relleno: HEX.fondo, sombra: false });
  s.addImage({ path: "img/pila.png", x: 0.85, y: 1.9, w: 11.65, h: 3.85, sizing: { type: "contain", w: 11.65, h: 3.85 }, objectName: "a1_fade_pila" });
  [["call", "guarda la dirección de retorno"], ["push", "resta 8 a RSP y escribe 8 bytes"], ["pop", "lee 8 bytes y suma 8 a RSP (LIFO)"]].forEach(([t, d], i) => {
    const x = 0.6 + i * 4.12, g = `a${2 + i}_float_pi${i}`;
    tarjeta(s, x, 6.0, 3.85, 0.68, g, { radio: 0.08 });
    txt(s, [{ text: t + "  ", options: { bold: true, fontFace: MONO, color: HEX.rojo } }, { text: d, options: { color: HEX.texto } }], { x: x + 0.2, y: 6.0, w: 3.55, h: 0.68, fontSize: 14, valign: "middle", objectName: g + "_t" });
  });
  notas(s, `La rutina entrenar_epoca usa RCX y RSI, así que los guarda en la pila al entrar y los recupera al salir. El diagrama muestra cuatro momentos. Antes de la llamada la pila está libre. call guarda la dirección de retorno y resta 8 a RSP. Después, push rcx y push rsi guardan los dos registros, cada uno en 8 bytes.
  Al salir, los pop se hacen en orden inverso, primero RSI y luego RCX, porque la pila es LIFO: el último que entra es el primero que sale. Si invirtiéramos el orden, los registros quedarían intercambiados. Al final ret saca la dirección de retorno y RSP vuelve exactamente a su valor inicial.`);

  // =============================================================== IV. APLICACIÓN
  s = seccion("IV", "Aplicación", "Cómo se usa DeepAsm 64: en la consola, en la nube y desde el celular", ["Tres capas", "Consola", "Web", "Prueba de escritorio"], "cel");
  notas(s, `Ahora la aplicación: cómo se usa el motor en la consola y desde la web.`);

  // 25. Tres capas
  s = nueva("CONTENIDO", "Aplicación");
  cabecera(s, "Aplicación", "RAX", n, "Arquitectura en tres capas");
  tarjeta(s, 0.6, 1.8, 7.3, 4.85, "a1_fade_capas_f", { relleno: HEX.fondo, sombra: false });
  s.addImage({ path: "img/arquitectura_3capas.png", x: 0.75, y: 1.9, w: 7.0, h: 4.65, sizing: { type: "contain", w: 7.0, h: 4.65 }, objectName: "a1_fade_capas" });
  [["globo", "Presentación", "página Next.js en Vercel: gráficas y registros bit a bit"], ["servidor", "Lógica", "puente Node.js en AWS EC2 que ejecuta ./deepasm64"], ["base", "Datos", "Supabase: historial de entrenamientos y mediciones"]].forEach(([k, t, d], i) => {
    const y = 1.8 + i * 1.65, g = `a${2 + i}_float_cap${i}`;
    tarjeta(s, 8.2, y, 4.55, 1.45, g);
    circulo(s, k, 8.4, y + 0.3, 0.85, g, HEX.marino);
    txt(s, t, { x: 9.45, y: y + 0.15, w: 3.2, h: 0.42, fontSize: 18, bold: true, color: HEX.marino, fontFace: SERIF, objectName: g + "_t" });
    txt(s, d, { x: 9.45, y: y + 0.58, w: 3.2, h: 0.8, fontSize: 13, color: HEX.tenue, objectName: g + "_d" });
  });
  notas(s, `Para que el jurado use el motor desde su celular lo organizamos en tres capas. La capa de presentación es la página en Next.js, publicada en Vercel, que dibuja las gráficas y los registros. La capa de lógica es el servidor puente en Node.js, en una máquina de AWS, que recibe los parámetros, los valida y ejecuta el binario de ensamblador. La capa de datos es Supabase, que guarda el historial.
  Lo importante es que el cálculo siempre se hace en ensamblador: la web solo envía parámetros y dibuja los resultados. Además, la clave que permite escribir en la base de datos solo está en el servidor de AWS, nunca en la página.`);

  // 26. Consola
  s = nueva("CONTENIDO", "Aplicación");
  cabecera(s, "Aplicación", "XMM1", n, "Visualización en la consola");
  tarjeta(s, 0.6, 1.8, 8.3, 4.85, "a1_float_term", { relleno: "F8FAFC", borde: HEX.marino, grosor: 1.25 });
  ["C8102E", "E3A21A", "1E8C3C"].forEach((c, k) => s.addShape("ellipse", { x: 0.85 + k * 0.27, y: 1.98, w: 0.15, h: 0.15, fill: { color: c }, line: { color: c }, objectName: `a1_float_term_p${k}` }));
  txt(s, "./deepasm64  (modo consola, época 2)", { x: 1.75, y: 1.9, w: 6, h: 0.3, fontSize: 12, color: HEX.tenue, fontFace: MONO, objectName: "a1_float_term_tt" });
  const consola = [
    [[" [ EPOCA #2 ]", HEX.dorado]], [["  -> Peso W   (XMM1)        : ", HEX.texto], ["1.292673", HEX.verde]], [["  -> Sesgo B  (XMM2)        : ", HEX.texto], ["0.468757", HEX.verde]],
    [["  -> Error cuadratico medio : ", HEX.texto], ["19.206539154", HEX.verde]], [[" [ REGISTROS XMM - IEEE 754 (32 BITS) ]", HEX.dorado]], [["          S   EXPONENTE   MANTISA", HEX.tenue]],
    [["  XMM1 W: ", HEX.texto], ["[0]", HEX.signo], [" [01111111]", HEX.expo], [" [01001010111011001001100]", HEX.mant]],
    [["  XMM2 B: ", HEX.texto], ["[0]", HEX.signo], [" [01111101]", HEX.expo], [" [11100000000000011101110]", HEX.mant]],
    [[" [ COMPLEMENTO A 2 ]", HEX.dorado]], [["  -epoca en 16 bits: ", HEX.texto], ["1111111111111110", HEX.cian]], [[" [ METRICAS RDTSC ]", HEX.dorado]], [["  -> Ciclos de entrenamiento: ", HEX.texto], ["264", HEX.verde]],
  ];
  consola.forEach((runs, i) => s.addText(runs.map(([t, c]) => ({ text: t, options: { color: c, bold: c !== HEX.texto && c !== HEX.tenue } })), { x: 0.85, y: 2.32 + i * 0.35, w: 7.9, h: 0.33, fontFace: MONO, fontSize: 13, margin: 0, isTextBox: true, valign: "middle", objectName: `a${2 + i}_appear_con${i}` }));
  [["ENTER", "siguiente época"], ["r", "modo continuo"], ["q", "salir"]].forEach(([k, d], i) => {
    const y = 1.8 + i * 0.85, g = `a${14 + i}_float_tecla${i}`;
    chip(s, k, 9.25, y + 0.12, { w: 1.1, h: 0.5, color: HEX.marino, tam: 14, nombre: g + "_k" });
    txt(s, d, { x: 10.5, y, w: 2.2, h: 0.74, fontSize: 15, valign: "middle", objectName: g + "_d" });
  });
  tarjeta(s, 9.2, 4.45, 3.55, 2.2, "a17_float_tcolor", { relleno: HEX.superficie2, borde: HEX.superficie2, sombra: false });
  txt(s, [{ text: "Colores ANSI", options: { bold: true, color: HEX.marino, breakLine: true } }, { text: "signo ", options: { color: HEX.signo, bold: true } }, { text: "· exponente ", options: { color: HEX.expo, bold: true } },
    { text: "· mantisa", options: { color: HEX.mant, bold: true, breakLine: true } }, { text: "separados con shr y and, igual que en la web.", options: { color: HEX.tenue } }],
  { x: 9.4, y: 4.55, w: 3.2, h: 2.0, fontSize: 14, valign: "middle", objectName: "a17_float_tcolor_t" });
  notas(s, `Esta es la salida real de la consola en la época 2. Arriba están el peso, el sesgo y el error en decimal. Debajo, los registros XMM1 y XMM2 descompuestos en IEEE 754: el signo en azul, el exponente en rojo y la mantisa en verde, pintados con secuencias de color ANSI. También se ve el número de época en complemento a 2 de 16 bits, y los ciclos de reloj que tomó la época.
  Con ENTER se avanza una época, con r se pasa al modo continuo hasta que el error baja de la tolerancia, y con q se sale. En la demostración en vivo se ve cómo, cerca del resultado, solo cambian los bits de la mantisa.`);

  // 27. Web
  s = nueva("CONTENIDO", "Aplicación");
  cabecera(s, "Aplicación", "RSI", n, "Aplicación web desde el celular");
  [["movil_entrenar.png", "Entrenar"], ["movil_ieee.png", "Laboratorio IEEE 754"], ["movil_velocidad.png", "Velocidad (RDTSC)"]].forEach(([img, t], i) => {
    const x = 0.6 + i * 2.45, g = `a${1 + i}_float_ph${i}`;
    s.addShape("roundRect", { x, y: 1.8, w: 2.2, h: 4.5, rectRadius: 0.18, fill: { color: HEX.fondo }, line: { color: HEX.borde, width: 1.25 }, shadow: { type: "outer", color: "0B2E5C", opacity: 0.12, blur: 6, offset: 2, angle: 90 }, objectName: g });
    s.addImage({ path: "img/" + img, x: x + 0.1, y: 1.9, w: 2.0, h: 4.3, sizing: { type: "crop", w: 2.0, h: 4.3 }, objectName: g + "_img" });
    txt(s, t, { x, y: 6.35, w: 2.2, h: 0.3, fontSize: 13, color: HEX.tenue, align: "center", objectName: g + "_t" });
  });
  tarjeta(s, 8.2, 1.8, 4.55, 4.85, "a4_zoom_qr", { relleno: HEX.fondo, borde: HEX.marino, grosor: 1.5 });
  txt(s, "Escanea y prueba", { x: 8.2, y: 1.95, w: 4.55, h: 0.45, fontSize: 20, bold: true, color: HEX.marino, fontFace: SERIF, align: "center", objectName: "a4_zoom_qr_t" });
  s.addImage({ path: "img/qr_github.png", x: 9.17, y: 2.5, w: 2.6, h: 2.6, objectName: "a4_zoom_qr_img" });
  txt(s, "github.com/CristopherNaid/DeepAsm64", { x: 8.3, y: 5.2, w: 4.35, h: 0.35, fontSize: 13, color: HEX.azul, align: "center", fontFace: MONO, objectName: "a4_zoom_qr_link", hyperlink: { url: REPO } });
  txt(s, "Código fuente, documentación y guía de instalación", { x: 8.4, y: 5.6, w: 4.15, h: 0.85, fontSize: 13, color: HEX.tenue, align: "center", objectName: "a4_zoom_qr_d" });
  notas(s, `Desde el celular el jurado puede entrenar la neurona: elige la función que debe aprender, la tasa de aprendizaje y las épocas, y ve el registro XMM1 bit a bit y las gráficas. En el laboratorio IEEE 754 puede tocar cualquier bit y ver cómo cambia el número; aquí está pi, guardado como 0x40490FD0. Y en Velocidad mide con RDTSC millones de iteraciones.
  Con este código QR pueden abrir el repositorio del proyecto en GitHub, con todo el código fuente, la documentación y la guía para instalarlo.`);

  // 28. Prueba de escritorio automática
  s = nueva("CONTENIDO", "Aplicación");
  cabecera(s, "Aplicación", "RDX", n, "Prueba de escritorio automática");
  [["movil_prueba.png", "Datos de la carátula"], ["movil_prueba_memoria.png", "Hoja de memoria"], ["movil_prueba_registros.png", "Hoja de registros"]].forEach(([img, t], i) => {
    const x = 0.6 + i * 2.45, g = `a${1 + i}_float_pe${i}`;
    s.addShape("roundRect", { x, y: 1.8, w: 2.2, h: 4.5, rectRadius: 0.18, fill: { color: HEX.fondo }, line: { color: HEX.borde, width: 1.25 }, shadow: { type: "outer", color: "0B2E5C", opacity: 0.12, blur: 6, offset: 2, angle: 90 }, objectName: g });
    s.addImage({ path: "img/" + img, x: x + 0.1, y: 1.9, w: 2.0, h: 4.3, sizing: { type: "crop", w: 2.0, h: 4.3 }, objectName: g + "_img" });
    txt(s, t, { x, y: 6.35, w: 2.2, h: 0.3, fontSize: 13, color: HEX.tenue, align: "center", objectName: g + "_t" });
  });
  [["portapapeles", "Escribe un ejercicio NASM", "o usa el código de la neurona"], ["memoria", "Hoja de memoria", ".data desde 0x403010, .bss desde 0x407030"], ["cpu", "Hoja de registros", "solo los registros usados, incluidos los XMM"], ["libro", "PDF en LaTeX", "carátula, memoria, registros y anexo"]].forEach(([k, t, d], i) => {
    const y = 1.8 + i * 1.22, g = `a${4 + i}_float_pf${i}`;
    tarjeta(s, 8.2, y, 4.55, 1.05, g);
    circulo(s, k, 8.35, y + 0.15, 0.75, g, HEX.marino);
    txt(s, t, { x: 9.25, y: y + 0.12, w: 3.4, h: 0.38, fontSize: 15, bold: true, color: HEX.marino, objectName: g + "_t" });
    txt(s, d, { x: 9.25, y: y + 0.5, w: 3.4, h: 0.45, fontSize: 13, color: HEX.tenue, objectName: g + "_d" });
  });
  notas(s, `La página incluye además una herramienta para estudiar la materia: la prueba de escritorio automática. El estudiante escribe sus datos y un ejercicio en NASM, o usa el propio código de la neurona. La página lo ensambla y lo ejecuta instrucción por instrucción, igual que se haría a mano en el examen.
  Llena la hoja de memoria con las direcciones de .data y .bss, y la hoja de registros solo con los registros que el programa usa, incluidos los XMM con su valor IEEE 754. Al final genera un PDF en LaTeX con la carátula, las dos hojas y un anexo con cada paso.`);

  // 29. Aplicación: el motor SIMD consulta la normativa
  s = nueva("CONTENIDO", "Aplicación");
  cabecera(s, "Aplicación", "XMM0", n, "El motor SIMD consulta el Estatuto y el Reglamento");
  [["Estatuto Orgánico de la UAGRM", "246 artículos · 126 páginas"], ["Reglamento General y de Debates del ICU", "115 artículos · 22 páginas"]].forEach(([t, d], i) => {
    const y = 1.8 + i * 1.25, g = `a${1 + i}_float_doc${i}`;
    tarjeta(s, 0.6, y, 4.6, 1.05, g);
    circulo(s, "libro", 0.75, y + 0.15, 0.75, g, i ? HEX.rojo : HEX.marino);
    txt(s, t, { x: 1.65, y: y + 0.1, w: 3.5, h: 0.5, fontSize: 14, bold: true, color: HEX.marino, objectName: g + "_t" });
    txt(s, d, { x: 1.65, y: y + 0.6, w: 3.5, h: 0.32, fontSize: 13, color: HEX.tenue, objectName: g + "_d" });
  });
  tarjeta(s, 0.6, 4.35, 4.6, 2.3, "a3_float_dat", { relleno: HEX.fondo, borde: HEX.marino, grosor: 1.25 });
  [["474", "pasajes (artículos largos partidos)"], ["2 308", "reales por vector (pesos BM25)"], ["≈ 1 M", "ciclos RDTSC por consulta"]].forEach(([v, d], i) => {
    txt(s, v, { x: 0.8, y: 4.5 + i * 0.7, w: 1.4, h: 0.55, fontSize: 24, bold: true, color: [HEX.marino, HEX.rojo, HEX.verde][i], fontFace: SERIF, objectName: "a3_float_dat_v" + i });
    txt(s, d, { x: 2.25, y: 4.55 + i * 0.7, w: 2.9, h: 0.5, fontSize: 13, color: HEX.texto, valign: "middle", objectName: "a3_float_dat_d" + i });
  });
  const pasos = [["Pregunta", "«¿Quiénes conforman el ICU?»", HEX.marino], ["Vector", "palabras → reales", HEX.azul], ["NASM SIMD", "mulps / addps", HEX.verde], ["Artículos", "ordenados por puntaje", HEX.dorado], ["IA local", "Ollama cita el artículo", HEX.rojo]];
  pasos.forEach(([t, d, col], i) => {
    const x = 5.55 + i * 1.47, g = `a${4 + i}_zoom_paso${i}`;
    s.addShape("roundRect", { x, y: 1.8, w: 1.3, h: 1.25, rectRadius: 0.1, fill: { color: HEX.fondo }, line: { color: col, width: 2 }, objectName: g });
    txt(s, t, { x, y: 1.88, w: 1.3, h: 0.4, fontSize: 13, bold: true, color: col, align: "center", objectName: g + "_t" });
    txt(s, d, { x: x + 0.05, y: 2.3, w: 1.2, h: 0.7, fontSize: 10.5, color: HEX.tenue, align: "center", objectName: g + "_d" });
    if (i < 4) linea(s, x + 1.3, 2.42, x + 1.47, 2.42, { flecha: true, color: HEX.tenue, nombre: g + "_f" });
  });
  s.addShape("roundRect", { x: 5.55, y: 3.35, w: 7.2, h: 3.3, rectRadius: 0.1, fill: { color: "0E1B2E" }, line: { color: "0E1B2E" }, objectName: "a9_wipe_cod" });
  const cod = [[".bloque:", "7CC4FF", ""], ["    movaps  xmm1, [rsi]", "E2E8F0", "; 4 pesos del artículo"], ["    mulps   xmm1, [rdi]", "FFB03B", "; × 4 pesos de la pregunta"],
    ["    addps   xmm0, xmm1", "FFB03B", "; suma en 4 carriles"], ["    add     rsi, 16", "E2E8F0", ""], ["    add     rdi, 16", "E2E8F0", ""], ["    dec     rdx", "E2E8F0", ""], ["    jnz     .bloque", "E2E8F0", "; 577 bloques por pasaje"]];
  cod.forEach(([c, col, com], i) => {
    txt(s, [{ text: c.padEnd(26), options: { color: col, bold: col === "FFB03B" } }, { text: com, options: { color: "6FB38A" } }],
      { x: 5.75, y: 3.5 + i * 0.37, w: 6.9, h: 0.35, fontSize: 14, fontFace: MONO, objectName: `a${10 + i}_appear_cod${i}` });
  });
  notas(s, `Este mismo motor lo aplicamos a algo real de nuestra universidad: buscar en el Estatuto Orgánico y en el Reglamento General y de Debates del ICU. Son 361 artículos que partimos en 474 pasajes. Cada pasaje se convierte en una lista de 2 308 números reales, donde cada posición es una palabra y su peso.
  La pregunta se convierte en otra lista igual, y el motor calcula el producto punto. Aquí usamos las instrucciones empaquetadas: mulps multiplica cuatro reales a la vez y addps los suma en cuatro carriles del registro XMM. Una consulta completa son más de un millón de multiplicaciones y tarda alrededor de un millón de ciclos de reloj.
  Al final, una IA local, Ollama, redacta la respuesta citando el artículo, sin internet.`);

  // 30. Demostración: resultados reales
  s = nueva("CONTENIDO", "Aplicación");
  cabecera(s, "Aplicación", "XMM8", n, "Pregúntale al Estatuto: resultados reales del motor");
  const casos = [
    ["¿Cuánto tiempo tiene un consejero para hacer uso de la palabra?", "Reglamento · Art. 51 (Uso de la Palabra)", "«…no podrán extenderse por un tiempo mayor a los cinco minutos, salvo… proyectos en la etapa en grande… diez minutos.»", HEX.rojo],
    ["¿Cuál es el quórum para sesionar el ICU?", "Estatuto · Art. 27", "«El ICU, para sesionar, requiere reunir un quorum de la mayoría absoluta de sus miembros titulares…»", HEX.marino],
    ["¿Quiénes conforman el ICU?", "Estatuto · Art. 25", "«El ICU está constituido por consejeros, que son elegidos mediante voto universal, directo y secreto…»", HEX.marino],
    ["¿La universidad es gratuita?", "Estatuto · Art. 1", "«…Es gratuita en todos los estudios del pregrado, incluyendo la titulación profesional.»", HEX.marino],
  ];
  casos.forEach(([q, art, cita, col], i) => {
    const y = 1.75 + i * 1.2, g = `a${1 + i}_float_caso${i}`;
    tarjeta(s, 0.6, y, 8.1, 1.05, g, { relleno: HEX.fondo });
    s.addShape("rect", { x: 0.6, y, w: 0.09, h: 1.05, fill: { color: col }, line: { color: col }, objectName: g + "_b" });
    txt(s, q, { x: 0.85, y: y + 0.08, w: 7.7, h: 0.32, fontSize: 13.5, bold: true, color: HEX.texto, objectName: g + "_q" });
    txt(s, "→ " + art, { x: 0.85, y: y + 0.4, w: 7.7, h: 0.28, fontSize: 12.5, bold: true, color: col, objectName: g + "_a" });
    txt(s, cita, { x: 0.85, y: y + 0.67, w: 7.7, h: 0.32, fontSize: 11.5, italic: true, color: HEX.tenue, objectName: g + "_c" });
  });
  tarjeta(s, 9.0, 1.75, 3.75, 2.35, "a5_zoom_ia", { relleno: HEX.fondo, borde: HEX.verde, grosor: 1.5 });
  circulo(s, "cerebro", 9.15, 1.9, 0.7, "a5_zoom_ia", HEX.verde);
  txt(s, "IA local (Ollama)", { x: 9.95, y: 1.98, w: 2.7, h: 0.5, fontSize: 16, bold: true, color: HEX.verde, objectName: "a5_zoom_ia_t" });
  txt(s, "qwen2.5:3b en la laptop, sin internet. Responde solo con los artículos encontrados y los cita: (Reglamento, Art. 51).", { x: 9.15, y: 2.7, w: 3.45, h: 1.3, fontSize: 12.5, color: HEX.texto, objectName: "a5_zoom_ia_d" });
  tarjeta(s, 9.0, 4.3, 3.75, 2.35, "a6_zoom_mon", { relleno: HEX.fondo, borde: HEX.marino, grosor: 1.5 });
  circulo(s, "medidor", 9.15, 4.45, 0.7, "a6_zoom_mon", HEX.marino);
  txt(s, "Monitor", { x: 9.95, y: 4.53, w: 2.7, h: 0.5, fontSize: 16, bold: true, color: HEX.marino, objectName: "a6_zoom_mon_t" });
  txt(s, "Consultas, ciclos RDTSC promedio, artículos más consultados y últimas preguntas (web y Supabase).", { x: 9.15, y: 5.25, w: 3.45, h: 1.3, fontSize: 12.5, color: HEX.texto, objectName: "a6_zoom_mon_d" });
  notas(s, `Estos son resultados reales del motor. Si preguntamos cuánto tiempo tiene un consejero para hablar, el primer resultado es el artículo 51 del Reglamento: cinco minutos, y hasta diez en la etapa en grande. Para el quórum del ICU, el artículo 27 del Estatuto: mayoría absoluta de los miembros titulares.
  La IA local redacta la respuesta solo con estos artículos y siempre los cita, así no inventa normas. Y el monitor muestra cuántas consultas hubo y qué artículos se consultan más. Ahora se lo mostramos en vivo.`);

  // =============================================================== V. RESULTADOS
  s = seccion("V", "Resultados", "Salida real del binario: Y = 2.5X + 1.0, α = 0.01, W = B = 0 al inicio", ["Convergencia", "Error", "Rendimiento", "Pruebas"], "medidor");
  notas(s, `Pasamos a los resultados. Todos salen de ejecutar el binario real con la función objetivo Y igual a 2.5 X más 1, tasa de aprendizaje 0.01 y parámetros iniciales en cero.`);

  const ejes = {
    catAxisLabelColor: HEX.tenue, valAxisLabelColor: HEX.tenue, catAxisLabelFontFace: "+mn-lt", valAxisLabelFontFace: "+mn-lt", catAxisLabelFontSize: 11, valAxisLabelFontSize: 11,
    valGridLine: { color: "E5E9F0", size: 0.75 }, catGridLine: { style: "none" }, catAxisLineColor: HEX.borde, valAxisLineColor: HEX.borde,
    titleColor: HEX.marino, titleFontFace: "+mn-lt", titleFontSize: 14, showTitle: true, legendColor: HEX.texto, legendFontFace: "+mn-lt", legendFontSize: 12,
    catAxisTitleColor: HEX.tenue, valAxisTitleColor: HEX.tenue, catAxisTitleFontSize: 11, valAxisTitleFontSize: 11, showCatAxisTitle: true, showValAxisTitle: true,
  };
  // 30. Convergencia
  s = nueva("CONTENIDO", "Resultados");
  cabecera(s, "Resultados", "XMM8", n, "Convergencia y error");
  tarjeta(s, 0.6, 1.8, 6.0, 4.3, "a1_wipe_g1f", { relleno: HEX.fondo });
  s.addChart(pres.charts.SCATTER, [{ name: "Época", values: [0, 1, 2, 3, 5, 10, 20, 40, 60, 80, 100, 150, 200, 300, 400] },
    { name: "Peso W (XMM1)", values: [0, 0.761, 1.293, 1.664, 2.105, 2.455, 2.520, 2.516, 2.512, 2.509, 2.506, 2.503, 2.501, 2.500, 2.500] },
    { name: "Sesgo B (XMM2)", values: [0, 0.276, 0.469, 0.604, 0.766, 0.899, 0.934, 0.952, 0.964, 0.974, 0.981, 0.991, 0.996, 0.999, 1.000] }],
  { x: 0.75, y: 1.9, w: 5.7, h: 4.1, ...ejes, title: "W y B por época", chartColors: [HEX.marino, HEX.rojo], lineSize: 2.5, lineDataSymbol: "circle", lineDataSymbolSize: 6,
    showLegend: true, legendPos: "b", catAxisTitle: "Época", valAxisTitle: "Valor", valAxisMinVal: 0, valAxisMaxVal: 3, catAxisMinVal: 0, catAxisMaxVal: 400, objectName: "a1_wipe_g1" });
  tarjeta(s, 6.75, 1.8, 6.0, 4.3, "a2_wipe_g2f", { relleno: HEX.fondo });
  s.addChart(pres.charts.SCATTER, [{ name: "Época", values: [1, 2, 3, 5, 10, 20, 40, 60, 80, 100, 150, 200, 300, 400] },
    { name: "MSE", values: [39.3, 19.2, 9.39, 2.25, 0.0653, 0.00156, 0.000809, 0.000441, 0.000241, 0.000131, 2.89e-5, 6.35e-6, 3.06e-7, 1.5e-8] }],
  { x: 6.9, y: 1.9, w: 5.7, h: 4.1, ...ejes, title: "Error cuadrático medio (escala logarítmica)", chartColors: [HEX.dorado], lineSize: 2.5, lineDataSymbol: "circle", lineDataSymbolSize: 6,
    showLegend: false, valAxisLogScaleBase: 10, catAxisTitle: "Época", valAxisTitle: "MSE", catAxisMinVal: 0, catAxisMaxVal: 400, objectName: "a2_wipe_g2" });
  txt(s, [{ text: "Época 400: ", options: { bold: true, color: HEX.marino } }, { text: "W = 2.500069 (solo 3 bits de mantisa distintos al objetivo) · el MSE baja de 39.3 a 1.5×10⁻⁸: más de nueve órdenes de magnitud.", options: { color: HEX.tenue } }],
    { x: 0.6, y: 6.25, w: 12.15, h: 0.45, fontSize: 14, objectName: "a3_fade_convn" });
  notas(s, `A la izquierda, el peso y el sesgo por época. Empiezan en cero; en unas diez épocas el peso ya está cerca de 2.5, incluso se pasa un poco, y luego se acomoda. El sesgo tarda más en llegar a 1. En la época 400 el peso vale 2.500069: solo difieren tres bits de la mantisa respecto del valor exacto.
  A la derecha, el error cuadrático medio en escala logarítmica: baja de 39.3 en la primera época a 1.5 por diez a la menos ocho en la 400, más de nueve órdenes de magnitud. Al principio cae muy rápido y después baja de forma constante.`);

  // 31. Rendimiento
  s = nueva("CONTENIDO", "Resultados");
  cabecera(s, "Resultados", "R12", n, "Rendimiento medido con RDTSC");
  tarjeta(s, 0.6, 1.8, 6.6, 4.85, "a1_wipe_g3f", { relleno: HEX.fondo });
  s.addChart(pres.charts.BAR, [{ name: "Ciclos por iteración", labels: ["10 000", "100 000", "1 000 000"], values: [16.6, 12.2, 12.1] }], {
    x: 0.75, y: 1.9, w: 6.3, h: 4.65, barDir: "col", ...ejes, title: "Ciclos de reloj por iteración", chartColors: [HEX.marino], showLegend: false, showValue: true,
    dataLabelPosition: "outEnd", dataLabelColor: HEX.texto, dataLabelFontSize: 14, dataLabelFontFace: "+mn-lt", dataLabelFormatCode: "0.0",
    catAxisTitle: "Épocas ejecutadas", valAxisTitle: "Ciclos", valAxisMinVal: 0, valAxisMaxVal: 20, barGapWidthPct: 70, objectName: "a1_wipe_g3" });
  [["12.1", "ciclos por iteración con 1 000 000 de épocas", HEX.marino], ["28.9 ms", "para 5 000 000 de iteraciones", HEX.rojo], ["> 170 M", "iteraciones de aprendizaje por segundo", HEX.verde], ["3 983 B", "de memoria, sin librerías", HEX.dorado]].forEach(([v, d, col], i) => {
    const y = 1.8 + i * 1.24, g = `a${2 + i}_zoom_rs${i}`;
    tarjeta(s, 7.5, y, 5.25, 1.08, g);
    txt(s, v, { x: 7.7, y, w: 2.15, h: 1.08, fontSize: 28, bold: true, fontFace: SERIF, color: col, valign: "middle", objectName: g + "_v" });
    txt(s, d, { x: 9.9, y, w: 2.7, h: 1.08, fontSize: 14, color: HEX.tenue, valign: "middle", objectName: g + "_d" });
  });
  notas(s, `Medimos la velocidad con RDTSC, promediando tres ejecuciones de cada tamaño en un servidor Intel Xeon de 2.1 gigahercios. Con 10 000 épocas cada iteración cuesta 16.6 ciclos, porque en ejecuciones cortas pesan la carga del programa y la caché. A partir de 100 000 épocas se estabiliza en unos 12 ciclos.
  Con un millón de épocas, cinco millones de iteraciones, el entrenamiento tarda 28.9 milisegundos: más de 170 millones de iteraciones por segundo, con un programa que ocupa menos de 4 kilobytes. Estas cifras pueden cambiar en el servidor de AWS según su procesador.`);

  // 32. Pruebas
  s = nueva("CONTENIDO", "Resultados");
  cabecera(s, "Resultados", "RFLAGS", n, "Pruebas funcionales");
  const pruebas = [["Modo consola, paso a paso y continuo", "Converge y termina", "Correcto (261 épocas)", true], ["Modo JSON con Y = 2.5X + 1.0", "W → 2.5, B → 1.0", "Correcto", true],
    ["Parámetros fuera de rango (99999)", "Se limitan a ±10", "Correcto", true], ["Bits IEEE 754 frente a cálculo independiente", "Coinciden", "Correcto", true],
    ["Puente con clave incorrecta", "Respuesta 401", "Correcto", true], ["Recorrido web → puente → motor", "Gráficas y registros", "Correcto (local)", true],
    ["Página en celular (390 px) y computadora (1366 px)", "Diseño adaptado", "Correcto", true], ["Escritura y lectura en Supabase", "Historial visible", "Pendiente de despliegue", false],
    ["Ejecución en AWS EC2 y Vercel", "Página pública", "Pendiente de despliegue", false]];
  const cabP = (t) => ({ text: t, options: { bold: true, color: "FFFFFF", fill: { color: HEX.marino } } });
  s.addTable([[cabP("Prueba"), cabP("Resultado esperado"), cabP("Estado")], ...pruebas.map(([a, b, c, ok], i) => [
    { text: a, options: { fill: { color: i % 2 ? HEX.superficie : HEX.fondo } } }, { text: b, options: { fill: { color: i % 2 ? HEX.superficie : HEX.fondo }, color: HEX.tenue } },
    { text: (ok ? "✔  " : "◷  ") + c, options: { bold: true, color: ok ? HEX.verde : HEX.dorado, fill: { color: i % 2 ? HEX.superficie : HEX.fondo } } }])],
  { x: 0.6, y: 1.8, w: 9.0, colW: [4.4, 2.3, 2.3], fontSize: 13, color: HEX.texto, border: { type: "solid", color: HEX.borde, pt: 0.75 }, rowH: 0.47, valign: "middle", margin: [0.03, 0.1, 0.03, 0.1], objectName: "a1_wipe_tpruebas" });
  [["7", "de 9 correctas", HEX.verde], ["2", "pendientes del despliegue", HEX.dorado]].forEach(([v, d, col], i) => {
    const y = 1.8 + i * 2.45, g = `a${2 + i}_zoom_pr${i}`;
    tarjeta(s, 9.9, y, 2.85, 2.25, g);
    txt(s, v, { x: 9.9, y: y + 0.15, w: 2.85, h: 1.3, fontSize: 64, bold: true, fontFace: SERIF, color: col, align: "center", valign: "middle", objectName: g + "_v" });
    txt(s, d, { x: 10.0, y: y + 1.45, w: 2.65, h: 0.6, fontSize: 15, color: HEX.tenue, align: "center", objectName: g + "_d" });
  });
  notas(s, `Hicimos nueve pruebas funcionales. Siete son correctas: el modo consola converge y termina en 261 épocas; el modo JSON llega a 2.5 y 1.0; los parámetros fuera de rango se limitan a más o menos 10; los bits IEEE 754 coinciden con un cálculo independiente; el puente rechaza una clave incorrecta; el recorrido completo funciona en local; y la página se adapta a celular y computadora.
  Las dos pendientes dependen del despliegue en la nube: la escritura en Supabase y la ejecución en AWS y Vercel.`);

  // =============================================================== VI. CONCLUSIONES
  s = seccion("VI", "Conclusiones", "Qué logramos frente a cada objetivo y qué sigue", ["Conclusiones", "Recomendaciones", "Equipo"], "meta");
  notas(s, `Para terminar, las conclusiones, las recomendaciones y el equipo.`);

  // 34. Conclusiones
  s = nueva("CONTENIDO", "Conclusiones");
  cabecera(s, "Conclusiones", "RAX", n, "Conclusiones");
  [["SSE nativa", "El forward pass y el gradiente en ensamblador convergen: en la época 400, W = 2.500069 y B = 1.000.", true],
   ["IEEE 754", "Los bits en color muestran que el exponente se fija primero y el ajuste fino ocurre en la mantisa.", true],
   ["Demostración", "Paso a paso o continuo con el teclado; en continuo termina en 261 épocas.", true],
   ["RDTSC", "Unos 12 ciclos por iteración: más de 170 millones de iteraciones por segundo.", true],
   ["Contenidos", "Complemento a 2, punto flotante, tipos de datos, reservas, MOV, XOR, CMP y saltos tienen una función real.", true],
   ["Web responsive", "Funciona en celular (390 px) y computadora (1366 px); probada en local.", true],
   ["Aplicación", "Con mulps y addps consulta el Estatuto y el Reglamento de Debates en ~1 M de ciclos; la IA local cita el artículo.", true],
   ["Nube", "Arquitectura AWS, Vercel y Supabase lista y documentada; falta el despliegue.", false]].forEach(([t, d, ok], i) => {
    const y = 1.72 + i * 0.64, g = `a${1 + i}_float_cc${i}`;
    tarjeta(s, 0.6, y, 12.15, 0.56, g, { radio: 0.08, sombra: false, relleno: ok ? HEX.superficie : "FFF7E6", borde: ok ? HEX.borde : HEX.amarillo });
    s.addImage({ data: ok ? ic.check : ic.reloj, x: 0.75, y: y + 0.11, w: 0.38, h: 0.38, objectName: g + "_i" });
    chip(s, `${i + 1}`, 1.25, y + 0.13, { w: 0.42, h: 0.34, color: ok ? HEX.marino : HEX.dorado, nombre: g + "_n" });
    txt(s, [{ text: t + "  ", options: { bold: true, color: ok ? HEX.marino : HEX.dorado } }, { text: d }], { x: 1.85, y, w: 10.8, h: 0.56, fontSize: 14, valign: "middle", objectName: g + "_t" });
  });
  notas(s, `Una conclusión por cada objetivo específico, en el mismo orden. Uno: el forward pass y el gradiente en ensamblador funcionan y convergen. Dos: el decodificador IEEE 754 convierte la caja negra en algo observable; se ve que el exponente se fija primero y el ajuste fino ocurre en la mantisa. Tres: la demostración interactiva funciona en los dos modos. Cuatro: medimos unos 12 ciclos por iteración. Cinco: todos los contenidos de la materia tienen una función real en el motor. Seis: la web funciona en celular y computadora. Y siete, el único pendiente: la infraestructura en la nube está diseñada y documentada, pero falta completar el despliegue.`);

  // 35. Recomendaciones
  s = nueva("CONTENIDO", "Conclusiones");
  cabecera(s, "Conclusiones", "RIP+1", n, "Recomendaciones y trabajo futuro");
  linea(s, 1.0, 2.65, 12.35, 2.65, { color: HEX.borde, grosor: 2, nombre: "a1_wipe_fut_eje" });
  [["nube", "Completar el despliegue", "AWS, Supabase y Vercel, con un ensayo completo con celulares.", HEX.azul], ["red", "Red multicapa", "Varias neuronas, manteniendo la vista bit a bit por capa.", HEX.violeta],
   ["rayo", "Embeddings y AVX", "Vectores semánticos para la consulta normativa y AVX (8 reales por instrucción).", HEX.dorado], ["sigma", "Activaciones no lineales", "Sigmoide y ReLU, también en ensamblador puro.", HEX.verde],
   ["medidor", "Comparar con Python", "Tiempo del motor frente a una versión en Python, en la web.", HEX.rojo]].forEach(([k, t, d, col], i) => {
    const x = 0.6 + i * 2.48, g = `a${2 + i}_float_fu${i}`;
    circulo(s, k, x + 0.62, 2.1, 1.1, g, col);
    tarjeta(s, x, 3.5, 2.3, 2.45, g + "_card");
    txt(s, t, { x: x + 0.15, y: 3.65, w: 2.0, h: 0.7, fontSize: 16, bold: true, color: col, valign: "top", objectName: g + "_t" });
    txt(s, d, { x: x + 0.15, y: 4.4, w: 2.0, h: 1.45, fontSize: 14, color: HEX.tenue, valign: "top", objectName: g + "_d" });
  });
  txt(s, "Detener la instancia de AWS cuando no se use, para evitar costos.", { x: 0.6, y: 6.2, w: 12.15, h: 0.35, fontSize: 14, color: HEX.tenue, objectName: "a7_fade_futn" });
  notas(s, `Recomendamos, primero, completar el despliegue en la nube y ensayar con celulares antes de la feria. Como trabajo futuro: extender el motor a una red multicapa sencilla, usar instrucciones empaquetadas o AVX para procesar varios ejemplos con una sola instrucción, implementar funciones de activación no lineales como sigmoide y ReLU, y agregar en la web una comparación de tiempo con una versión en Python. También recomendamos detener la instancia de AWS cuando no se use.`);

  // 36. Equipo
  s = nueva("CONTENIDO", "Conclusiones");
  cabecera(s, "Conclusiones", "R15", n, "Equipo y roles");
  [["Carballo Lopez Cristopher Naid", "225000695 · SX", "Líder · full-stack, AWS y Vercel", "rama"], ["Guzmán Colque Ruth Esther", "225001519 · SX", "Documentación LaTeX y exposición", "libro"],
   ["Azurduy Zambrana Angel Moisés", "225000466 · MV", "Logística y Git/GitHub", "github"], ["Rosa Cruz José María", "225003015 · MV", "Documentación y desarrollo con IA", "cerebro"],
   ["Magne Manzano Víctor Alejandro", "225001845 · SX", "Logística y desarrollo", "llave"]].forEach(([nom, reg, rol, k], i) => {
    const fila = i < 3 ? 0 : 1, col = i < 3 ? i : i - 3, x = fila === 0 ? 0.6 + col * 4.12 : 2.66 + col * 4.12, y = 1.8 + fila * 2.0, g = `a${1 + i}_float_eq${i}`;
    tarjeta(s, x, y, 3.85, 1.75, g);
    circulo(s, k, x + 0.25, y + 0.25, 0.75, g, HEX.marino);
    txt(s, reg, { x: x + 1.15, y: y + 0.25, w: 2.5, h: 0.75, fontSize: 14, fontFace: MONO, color: HEX.rojo, bold: true, valign: "middle", objectName: g + "_r" });
    txt(s, nom, { x: x + 0.25, y: y + 1.05, w: 3.45, h: 0.32, fontSize: 15, bold: true, color: HEX.marino, objectName: g + "_n" });
    txt(s, rol, { x: x + 0.25, y: y + 1.37, w: 3.45, h: 0.3, fontSize: 13, color: HEX.tenue, objectName: g + "_rol" });
  });
  tarjeta(s, 0.6, 5.85, 12.15, 0.8, "a6_float_tutor", { relleno: HEX.marino, borde: HEX.marino });
  txt(s, [{ text: "Tutor:  ", options: { bold: true, color: HEX.amarillo } }, { text: "MSc. Ing. Valentín Guzmán Flores", options: { color: "FFFFFF" } }, { text: "     ·     Ing. de Sistemas · FICCT – UAGRM", options: { color: "D5DBE5" } }],
    { x: 0.85, y: 5.85, w: 11.7, h: 0.8, fontSize: 16, valign: "middle", objectName: "a6_float_tutor_t" });
  notas(s, `Este es nuestro equipo, todos de Ingeniería de Sistemas. Cristopher Carballo es el líder, hizo el desarrollo full-stack y el despliegue en AWS y Vercel. Ruth Esther Guzmán hizo la documentación en LaTeX y la exposición. Angel Azurduy se ocupa de la logística y del control de versiones en GitHub. José María Rosa trabajó en la documentación y el desarrollo con apoyo de inteligencia artificial. Y Víctor Magne apoya en la logística y el desarrollo. Agradecemos a nuestro tutor, el MSc. Ing. Valentín Guzmán Flores.`);

  // 37. Gracias
  s = nueva("PORTADA", "Conclusiones");
  s.addImage({ path: "img/escudo-ficct.png", x: 1.0, y: 2.2, w: 1.6, h: 2.08, objectName: "a1_zoom_escudo" });
  txt(s, "¡Gracias!", { x: 3.1, y: 2.1, w: 6.0, h: 1.2, fontSize: 60, bold: true, color: HEX.marino, fontFace: SERIF, objectName: "a2_zoom_gracias" });
  txt(s, "¿Preguntas?", { x: 3.1, y: 3.3, w: 6.0, h: 0.75, fontSize: 30, color: HEX.rojo, fontFace: SERIF, objectName: "a3_float_preg" });
  let fx = 3.1;
  ["mov rax, 60", "xor rdi, rdi", "syscall"].forEach((t, k) => { fx += chip(s, t, fx, 4.4, { color: k === 2 ? HEX.rojo : HEX.marino, tam: 14, h: 0.45, nombre: `a4_zoom_fin${k}` }) + 0.25; });
  tarjeta(s, 9.3, 1.75, 3.45, 3.9, "a5_zoom_qrf", { relleno: HEX.fondo, borde: HEX.marino, grosor: 1.5 });
  s.addImage({ path: "img/qr_github.png", x: 9.8, y: 1.95, w: 2.45, h: 2.45, objectName: "a5_zoom_qr" });
  txt(s, "Repositorio en GitHub", { x: 9.3, y: 4.5, w: 3.45, h: 0.4, fontSize: 14, bold: true, color: HEX.marino, align: "center", objectName: "a5_zoom_qrt" });
  txt(s, "github.com/CristopherNaid/DeepAsm64", { x: 9.3, y: 4.9, w: 3.45, h: 0.4, fontSize: 10, color: HEX.azul, align: "center", fontFace: MONO, objectName: "a5_zoom_qrl", hyperlink: { url: REPO } });
  txt(s, "DeepAsm 64  ·  Programación Ensamblador  ·  FICCT – UAGRM  ·  Santa Cruz de la Sierra, 2026", { x: 0.6, y: 6.3, w: 12.15, h: 0.4, fontSize: 14, color: HEX.tenue, align: "center", objectName: "a6_fade_pie" });
  notas(s, `Con esto terminamos. Las tres instrucciones son, literalmente, cómo termina nuestro programa: 60 en RAX, que es sys_exit, cero en RDI como código de salida, y syscall. Muchas gracias por su atención. Pueden escanear el código QR para ver el repositorio, y con gusto respondemos sus preguntas.`);

  await pres.writeFile({ fileName: "DeepAsm64_Presentacion.pptx" });
  await applyTheme("DeepAsm64_Presentacion.pptx", THEME);
  fs.writeFileSync("secciones.txt", secciones.join(","));
  console.log("diapositivas:", n, "secciones:", secciones.join(","));
})();
