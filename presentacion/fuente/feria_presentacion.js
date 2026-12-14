// DeepAsm 64 - Proyecto N. 123 - Presentacion para la Feria (22 diapositivas)
// Genera DeepAsm64_Feria_Proyecto123.pptx. Las animaciones se agregan despues con animar.py
// (nombre de objeto a<N>_<efecto>_<id>).
const pptxgen = require("pptxgenjs");
const React = require("react");
const RDS = require("react-dom/server");
const sharp = require("sharp");
const fa = require("react-icons/fa");
const path = require("path");
const { applyTheme } = require(process.env.SKILL + "/scripts/apply_theme.js");

const IMG = (n) => path.join(__dirname, "img", n);
const NAVY = "0B2E5C", RED = "C8102E", GOLD = "E3A21A", GREEN = "1E8C3C", INK = "1B2430", MUTED = "5B6675", TINT = "EEF2F8";
const THEME = {
  name: "DeepAsm 64",
  headFontFace: "Cambria",
  bodyFontFace: "Calibri",
  colors: { dk1: INK, lt1: "FFFFFF", dk2: NAVY, lt2: TINT, accent1: NAVY, accent2: RED, accent3: GOLD, accent4: GREEN,
            accent5: "2F6DB5", accent6: "7A8699", hlink: "2F6DB5", folHlink: "6B4FA0" },
};
const MONO = "Consolas";

async function icono(Comp, color, px = 256) {
  const svg = RDS.renderToStaticMarkup(React.createElement(Comp, { size: px, color: "#" + color }));
  const buf = await sharp(Buffer.from(svg)).png().toBuffer();
  return "image/png;base64," + buf.toString("base64");
}

// datos de entrenamiento: simulacion float32 del mismo algoritmo de nucleo.asm (alfa 0.01, Y = 2.5X + 1)
function entrenar(epocas) {
  const f = Math.fround; let W = 0, B = 0; const a = f(0.01); const r = [];
  for (let e = 1; e <= epocas; e++) {
    let s = 0;
    for (let x = 0; x < 5; x++) {
      const yr = f(f(2.5 * x) + 1), yp = f(f(x * W) + B), err = f(yr - yp);
      s = f(s + f(err * err));
      let d = f(a * err); B = f(B + d); d = f(d * x); W = f(W + d);
    }
    r.push({ e, W, B, mse: f(s / 5) });
  }
  return r;
}

(async () => {
  const pres = new pptxgen();
  pres.layout = "LAYOUT_16x9"; // 10 x 5.625
  pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
  pres.title = "DeepAsm 64 - Proyecto N. 123 - Consulta normativa con motor NASM";
  pres.author = "Equipo DeepAsm 64";
  pres.company = "FICCT - UAGRM";
  const C = pres.SchemeColor;

  // ---------- layouts ----------
  pres.defineSlideMaster({
    title: "CONTENIDO",
    background: { color: "FFFFFF" },
    objects: [
      { text: { text: "DeepAsm 64  ·  Proyecto N.º 123  ·  INF-221 FICCT – UAGRM",
          options: { x: 0.5, y: 5.28, w: 6.5, h: 0.25, fontSize: 9, color: MUTED, margin: 0 } } },
      { image: { x: 9.08, y: 5.17, w: 0.42, h: 0.42, path: IMG("logo_deepasm64.png") } },
      // franja institucional como en la portada: UAGRM, FICCT e Instituto de Investigación FICCT
      { rect: { x: 0, y: 0, w: 10, h: 0.42, fill: { color: "FFFFFF" } } },
      { image: { x: 0.3, y: 0.06, w: 0.6, h: 0.3, path: IMG("logo_uagrm.png") } },
      { image: { x: 0.98, y: 0.04, w: 0.262, h: 0.34, path: IMG("escudo_hd.png") } },
      { text: { text: "Universidad Autónoma Gabriel René Moreno  ·  FICCT", options: { x: 1.36, y: 0.07, w: 5.2, h: 0.28, fontSize: 9, bold: true, color: NAVY, margin: 0, valign: "middle" } } },
      { image: { x: 8.78, y: 0.045, w: 0.86, h: 0.86 * 316 / 800, path: IMG("logo_iicct.png") } },
      { line: { x: 0, y: 0.42, w: 10, h: 0, line: { color: RED, width: 1.5 } } },
      { placeholder: { options: { name: "title", type: "title", x: 0.5, y: 0.46, w: 9, h: 0.62, fontSize: 27, bold: true,
          color: NAVY, fontFace: "Cambria", valign: "middle", margin: 0 }, text: "Título" } },
    ],
    slideNumber: { x: 8.45, y: 5.28, w: 0.5, h: 0.25, fontSize: 9, color: MUTED, align: "right" },
  });
  pres.defineSlideMaster({ title: "OSCURO", background: { color: NAVY }, objects: [] });

  const sombra = () => ({ type: "outer", color: "0B2E5C", opacity: 0.18, blur: 6, offset: 2, angle: 90 });
  const tarjeta = (s, name, x, y, w, h, fill = "FFFFFF") =>
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { objectName: name, x, y, w, h, rectRadius: 0.08, fill: { color: fill },
      line: { color: "D5DCE8", width: 0.75 }, shadow: sombra() });

  const ic = {
    chip: await icono(fa.FaMicrochip, "FFFFFF"), ojo: await icono(fa.FaEye, "FFFFFF"),
    vel: await icono(fa.FaTachometerAlt, "FFFFFF"), movil: await icono(fa.FaMobileAlt, "FFFFFF"),
    ok: await icono(fa.FaCheckCircle, GREEN), caja: await icono(fa.FaCube, "FFFFFF"),
    lupa: await icono(fa.FaSearch, "FFFFFF"), libro: await icono(fa.FaBook, "FFFFFF"),
    mazo: await icono(fa.FaGavel, "FFFFFF"), robot: await icono(fa.FaRobot, "FFFFFF"),
    play: await icono(fa.FaPlayCircle, "FFFFFF"), server: await icono(fa.FaServer, "FFFFFF"),
    pdf: await icono(fa.FaFilePdf, "FFFFFF"), cortar: await icono(fa.FaCut, "FFFFFF"), memoria: await icono(fa.FaMemory, "FFFFFF"),
    check: await icono(fa.FaCheck, "FFFFFF"), web: await icono(fa.FaGlobe, "FFFFFF"),
    mic: await icono(fa.FaMicrophone, "FFFFFF"), parlante: await icono(fa.FaVolumeUp, "FFFFFF"),
    usuario: await icono(fa.FaUserLock, "FFFFFF"), nube: await icono(fa.FaCloud, "FFFFFF"), db: await icono(fa.FaDatabase, "FFFFFF"),
  };
  // ecuaciones escritas en LaTeX (pdflatex + amsmath) y exportadas a PNG transparente de 600 ppp
  const EQR = {"eq_w": 5.6947, "eq_bm25": 4.7221, "eq_mse": 3.1065, "eq_punto": 2.1486, "eq_b": 4.6641, "eq_tiempo": 3.9265, "eq_ieee": 5.8113, "eq_forward": 4.1974, "eq_idf": 4.6579, "eq_meta": 4.4427, "eq_25": 6.7107, "eq_error": 3.1447};
  const ecuacion = (sl, obj, n, x, y, h) => sl.addImage({ objectName: obj, path: IMG(n + ".png"), x, y, h, w: h * EQR[n], altText: "Ecuacion " + n });
  const circulo = (s, name, x, y, d, color, data) => {
    s.addShape(pres.shapes.OVAL, { objectName: name + "c", x, y, w: d, h: d, fill: { color } });
    s.addImage({ objectName: name + "i", data, x: x + d * 0.24, y: y + d * 0.24, w: d * 0.52, h: d * 0.52 });
  };

  // ================= 1. PORTADA =================
  pres.addSection({ title: "Portada" });
  let s = pres.addSlide({ masterName: "OSCURO", sectionTitle: "Portada" });
  s.addImage({ path: IMG("da64_circuito.jpg"), x: 0, y: 0, w: 10, h: 5.625, sizing: { type: "cover", w: 10, h: 5.625 } });
  s.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: 10, h: 5.625, fill: { color: NAVY, transparency: 10 }, line: { type: "none" } });
  // franja institucional blanca con los logos
  s.addShape(pres.shapes.RECTANGLE, { objectName: "a1_fade_franja", x: 0, y: 0, w: 10, h: 0.95, fill: { color: "FFFFFF" }, line: { type: "none" } });
  s.addImage({ objectName: "a1_fade_lgu", path: IMG("logo_uagrm.png"), x: 0.35, y: 0.14, w: 1.34, h: 0.67 });
  s.addImage({ objectName: "a1_fade_lgf", path: IMG("escudo_hd.png"), x: 1.9, y: 0.08, w: 0.61, h: 0.79 });
  s.addText([
    { text: "UNIVERSIDAD AUTÓNOMA GABRIEL RENÉ MORENO", options: { bold: true, color: NAVY, breakLine: true } },
    { text: "Facultad de Ingeniería en Ciencias de la Computación y Telecomunicaciones", options: { color: INK, fontSize: 10 } },
  ], { objectName: "a1_fade_inst", isTextBox: true, x: 2.65, y: 0.17, w: 4.6, h: 0.62, fontSize: 12, margin: 0, valign: "middle" });
  s.addImage({ objectName: "a1_fade_lgi", path: IMG("logo_iicct.png"), x: 7.5, y: 0.16, w: 2.15, h: 0.85 * 2.15 / 2.53 });
  // logo + titulo
  s.addShape(pres.shapes.OVAL, { objectName: "a2_zoom_logofondo", x: 0.4, y: 1.15, w: 2.1, h: 2.1, fill: { color: "FFFFFF" }, line: { color: GOLD, width: 3 } });
  s.addImage({ objectName: "a2_zoom_logo", path: IMG("logo_deepasm64.png"), x: 0.46, y: 1.21, w: 1.98, h: 1.98 });
  s.addText("DeepAsm 64", { objectName: "a3_float_titulo", isTextBox: true, x: 2.75, y: 1.08, w: 4.4, h: 0.75, fontFace: "Cambria", fontSize: 44, bold: true, color: "FFFFFF", margin: 0 });
  s.addText("Consulta inteligente del Estatuto Orgánico de la UAGRM y del Reglamento del ICU con un motor de IA en ensamblador x86-64 SIMD",
    { objectName: "a4_fade_subtitulo", isTextBox: true, x: 2.75, y: 1.85, w: 4.45, h: 0.8, fontSize: 13, color: "E6ECF5", margin: 0, valign: "top" });
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { objectName: "a5_zoom_n123", x: 2.75, y: 2.72, w: 2.75, h: 0.55, rectRadius: 0.08, fill: { color: RED }, line: { type: "none" } });
  s.addText("PROYECTO N.º 123", { objectName: "a5_zoom_n123t", isTextBox: true, x: 2.75, y: 2.72, w: 2.75, h: 0.55, fontFace: "Cambria", fontSize: 20, bold: true, color: "FFFFFF", align: "center", valign: "middle", margin: 0 });
  s.addText([
    { text: "Programación Ensamblador (INF-221)", options: { breakLine: true } },
    { text: "Tutor: MSc. Ing. Valentín Guzmán Flores", options: { bold: true } },
  ], { objectName: "a6_fade_materia", isTextBox: true, x: 0.4, y: 3.45, w: 3.6, h: 0.55, fontSize: 12, color: "FFFFFF", margin: 0 });
  s.addText("Feria Facultativa FICCT 2-2026 · Santa Cruz de la Sierra – Bolivia", { objectName: "a6_fade_lugar", isTextBox: true, x: 0.4, y: 4.05, w: 3.6, h: 0.5, fontSize: 10, color: "9FB3D1", margin: 0 });
  // integrantes, grande
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { objectName: "a7_float_eqfondo", x: 7.35, y: 1.12, w: 2.4, h: 4.25, rectRadius: 0.08, fill: { color: "FFFFFF", transparency: 8 }, line: { color: GOLD, width: 1.5 } });
  s.addText("INTEGRANTES", { objectName: "a7_float_eqtit", isTextBox: true, x: 7.5, y: 1.2, w: 2.1, h: 0.35, fontSize: 12, bold: true, color: RED, charSpacing: 2, margin: 0 });
  const integrantes = [["Carballo Lopez", "Cristopher Naid"], ["Azurduy Zambrana", "Angel Moisés"], ["Guzmán Colque", "Ruth Esther"], ["Magne Manzano", "Víctor Alejandro"], ["Rosa Cruz", "José María"]];
  integrantes.forEach(([ap, no], i) => {
    s.addText([{ text: ap, options: { bold: true, color: NAVY, breakLine: true } }, { text: no, options: { color: INK } }],
      { objectName: `a${8 + i}_float_int${i}`, isTextBox: true, x: 7.5, y: 1.6 + i * 0.74, w: 2.15, h: 0.68, fontSize: 14, margin: 0, valign: "middle" });
  });
  s.addNotes("Buenos días, jurados, docentes y compañeros. Somos el equipo del Proyecto N.º 123, DeepAsm 64, de Programación Ensamblador, con la tutoría del MSc. Ing. Valentín Guzmán Flores. Nuestra aplicación responde preguntas sobre el Estatuto Orgánico de la UAGRM y el Reglamento General y de Debates del ICU, con un motor de búsqueda e inteligencia artificial escrito en ensamblador x86-64 con instrucciones SIMD.");

  // ================= 2. EL PROBLEMA =================
  pres.addSection({ title: "Introducción" });
  s = pres.addSlide({ masterName: "CONTENIDO", sectionTitle: "Introducción" });
  s.addText("El problema: encontrar el artículo correcto", { placeholder: "title" });
  s.addImage({ objectName: "a1_fade_lib", path: IMG("da64_biblioteca.jpg"), x: 0.5, y: 1.25, w: 3.6, h: 3.75, sizing: { type: "cover", w: 3.6, h: 3.75 } });
  s.addShape(pres.shapes.RECTANGLE, { x: 0.5, y: 4.2, w: 3.6, h: 0.8, fill: { color: NAVY, transparency: 15 }, line: { type: "none" } });
  s.addText("Estatuto: 126 páginas · Reglamento: 22 páginas", { isTextBox: true, x: 0.62, y: 4.2, w: 3.4, h: 0.8, fontSize: 12, bold: true, color: "FFFFFF", margin: 0, valign: "middle" });
  tarjeta(s, "a2_float_card1", 4.5, 1.25, 5.0, 1.7);
  circulo(s, "a2_float_card1ic", 4.75, 1.45, 0.62, MUTED, ic.libro);
  s.addText("Hoy", { objectName: "a2_float_card1t", isTextBox: true, x: 5.55, y: 1.42, w: 3.8, h: 0.35, fontSize: 16, bold: true, color: INK, margin: 0 });
  s.addText("Para saber el quórum del ICU o cuánto tiempo puede hablar un consejero hay que leer 148 páginas y 361 artículos.", { objectName: "a2_float_card1d", isTextBox: true, x: 5.55, y: 1.8, w: 3.8, h: 1.0, fontSize: 13, color: MUTED, margin: 0, valign: "top" });
  tarjeta(s, "a3_float_card2", 4.5, 3.2, 5.0, 1.8);
  circulo(s, "a3_float_card2ic", 4.75, 3.42, 0.62, RED, ic.lupa);
  s.addText("Con DeepAsm 64", { objectName: "a3_float_card2t", isTextBox: true, x: 5.55, y: 3.38, w: 3.8, h: 0.35, fontSize: 16, bold: true, color: RED, margin: 0 });
  s.addText("Escribes la pregunta y el motor en ensamblador te devuelve el artículo exacto en milisegundos, desde el celular.", { objectName: "a3_float_card2d", isTextBox: true, x: 5.55, y: 3.76, w: 3.8, h: 1.05, fontSize: 13, color: INK, margin: 0, valign: "top" });
  s.addNotes("El Estatuto Orgánico tiene 246 artículos en 126 páginas y el Reglamento General y de Debates del ICU 115 artículos en 22 páginas. Encontrar una respuesta concreta, como el quórum del ICU, obliga a leer mucho. DeepAsm 64 resuelve eso: escribes la pregunta y el motor, escrito en ensamblador, devuelve el artículo exacto.");

  // ================= 3. OBJETIVO =================
  s = pres.addSlide({ masterName: "CONTENIDO", sectionTitle: "Introducción" });
  s.addText("Objetivo del proyecto", { placeholder: "title" });
  const objs = [
    [ic.lupa, RED, "Consulta normativa", "Aplicación principal: responde sobre el Estatuto y el Reglamento del ICU."],
    [ic.chip, NAVY, "Motor NASM SIMD", "Producto punto con movaps, mulps y addps: 4 reales por instrucción."],
    [ic.movil, GREEN, "Web y celular", "La web corre el motor real en la nube; se usa desde el teléfono."],
    [ic.ojo, GOLD, "Base: la neurona", "Perceptrón Y = 2.5·X + 1 que muestra el aprendizaje en IEEE 754."],
  ];
  objs.forEach(([data, col, t, d], i) => {
    const x = 0.5 + i * 2.32;
    tarjeta(s, `a${i + 1}_float_obj${i}`, x, 1.3, 2.1, 2.75, i === 0 ? "FFF5F6" : "FFFFFF");
    circulo(s, `a${i + 1}_float_obj${i}ic`, x + 0.65, 1.5, 0.8, col, data);
    s.addText(t, { objectName: `a${i + 1}_float_obj${i}t`, isTextBox: true, x: x + 0.12, y: 2.45, w: 1.86, h: 0.4, fontSize: 15, bold: true, color: i === 0 ? RED : INK, align: "center", margin: 0 });
    s.addText(d, { objectName: `a${i + 1}_float_obj${i}d`, isTextBox: true, x: x + 0.12, y: 2.88, w: 1.86, h: 1.05, fontSize: 12, color: MUTED, align: "center", valign: "top", margin: 0 });
  });
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { objectName: "a5_zoom_formula", x: 1.2, y: 4.3, w: 7.6, h: 0.65, rectRadius: 0.1, fill: { color: TINT }, line: { type: "none" } });
  s.addText([
    { text: "Objetivo general: ", options: { bold: true, color: NAVY } },
    { text: "una aplicación de consulta normativa cuyo motor de IA está escrito en ensamblador x86-64", options: { color: INK } },
  ], { objectName: "a5_zoom_formulat", isTextBox: true, x: 1.3, y: 4.3, w: 7.4, h: 0.65, fontSize: 14, align: "center", valign: "middle", margin: 0 });
  s.addNotes("El objetivo general es una aplicación de consulta normativa cuyo motor está escrito en ensamblador. La pieza principal es la consulta del Estatuto y del Reglamento. Para lograrla construimos un motor NASM con instrucciones SIMD, una web que lo ejecuta en la nube, y como base teórica una neurona que muestra el aprendizaje bit a bit.");

  // ================= 4. REGISTROS =================
  pres.addSection({ title: "Marco teórico" });
  s = pres.addSlide({ masterName: "CONTENIDO", sectionTitle: "Marco teórico" });
  s.addText("Los registros: donde vive la neurona", { placeholder: "title" });
  // anidado RAX
  const anid = [["RAX · 64 bits", 0.5, 4.3, NAVY], ["EAX · 32", 1.6, 3.2, "2F6DB5"], ["AX · 16", 2.7, 2.1, GOLD], ["AL · 8", 3.45, 1.35, RED]];
  anid.forEach(([t, x, w, c], i) => {
    s.addShape(pres.shapes.RECTANGLE, { objectName: `a${i + 1}_wipe_rax${i}`, x, y: 1.35 + i * 0.12, w, h: 1.35 - i * 0.24, fill: { color: c, transparency: i === 0 ? 0 : 0 }, line: { color: "FFFFFF", width: 1.5 } });
    s.addText(t, { objectName: `a${i + 1}_wipe_rax${i}t`, isTextBox: true, x: x + 0.08, y: 1.38 + i * 0.12, w: 1.3, h: 0.3, fontSize: 11, bold: true, color: "FFFFFF", margin: 0 });
  });
  // XMM
  s.addText("XMM0 … XMM15 · 128 bits (SSE)", { objectName: "a5_fade_xmmt", isTextBox: true, x: 0.5, y: 2.95, w: 4.3, h: 0.3, fontSize: 13, bold: true, color: NAVY, margin: 0 });
  ["127–96", "95–64", "63–32", "31–0"].forEach((t, i) => {
    s.addShape(pres.shapes.RECTANGLE, { objectName: `a5_fade_xmm${i}`, x: 0.5 + i * 1.075, y: 3.3, w: 1.075, h: 0.55, fill: { color: i === 3 ? RED : TINT }, line: { color: "9FB3D1", width: 1 } });
    s.addText(t, { objectName: `a5_fade_xmm${i}t`, isTextBox: true, x: 0.5 + i * 1.075, y: 3.3, w: 1.075, h: 0.55, fontFace: MONO, fontSize: 11, color: i === 3 ? "FFFFFF" : MUTED, align: "center", valign: "middle", margin: 0 });
  });
  s.addText("Las instrucciones …ss (movss, mulss, addss) usan solo el carril 31–0: un real de 32 bits.", { objectName: "a5_fade_xmmn", isTextBox: true, x: 0.5, y: 3.95, w: 4.3, h: 0.7, fontSize: 12, color: MUTED, margin: 0 });
  const regs = [["XMM0", "X (entrada)"], ["XMM1", "W (peso)"], ["XMM2", "B (sesgo)"], ["XMM3", "Ŷ (predicción)"], ["XMM4", "α (tasa)"], ["XMM6", "Error"]];
  const filas = [[{ text: "Registro", options: { bold: true, color: "FFFFFF", fill: { color: NAVY } } }, { text: "Guarda", options: { bold: true, color: "FFFFFF", fill: { color: NAVY } } }]]
    .concat(regs.map(([r, g], i) => [{ text: r, options: { fontFace: MONO, bold: true, color: RED, fill: { color: i % 2 ? "FFFFFF" : TINT } } }, { text: g, options: { color: INK, fill: { color: i % 2 ? "FFFFFF" : TINT } } }]));
  s.addTable(filas, { objectName: "a6_wipe_tabla", x: 5.3, y: 1.35, w: 4.2, colW: [1.4, 2.8], rowH: 0.42, fontSize: 13, border: { type: "solid", color: "D5DCE8", pt: 0.75 }, valign: "middle", margin: [0.04, 0.1, 0.04, 0.1] });
  s.addImage({ objectName: "a7_fade_die", path: IMG("da64_die.jpg"), x: 5.3, y: 4.42, w: 4.2, h: 0.65, sizing: { type: "cover", w: 4.2, h: 0.65 } });
  s.addShape(pres.shapes.RECTANGLE, { objectName: "a7_fade_dieb", x: 5.3, y: 4.74, w: 4.2, h: 0.33, fill: { color: NAVY, transparency: 20 }, line: { type: "none" } });
  s.addText("Die de un procesador: allí viven los registros", { isTextBox: true, objectName: "a7_fade_diet", x: 5.38, y: 4.75, w: 4.0, h: 0.28, fontSize: 10, bold: true, color: "FFFFFF", margin: 0 });
  s.addNotes("x86-64 tiene registros generales de 64 bits como RAX; sus mitades bajas se llaman EAX, AX y AL. Para los reales usamos los registros XMM de 128 bits; las instrucciones escalares como mulss trabajan solo en el carril de los bits 31 a 0. Cada dato de la neurona tiene un registro fijo: XMM0 la entrada, XMM1 el peso, XMM2 el sesgo, XMM3 la predicción, XMM4 la tasa y XMM6 el error.");

  // ================= 5. IEEE 754 =================
  s = pres.addSlide({ masterName: "CONTENIDO", sectionTitle: "Marco teórico" });
  s.addText("IEEE 754: así se guarda el 2.5", { placeholder: "title" });
  s.addText("2.5  =  0x40200000", { objectName: "a1_zoom_hex", isTextBox: true, x: 0.5, y: 1.2, w: 9, h: 0.6, fontFace: MONO, fontSize: 28, bold: true, color: NAVY, align: "center", margin: 0 });
  const bits = "01000000001000000000000000000000";
  const bw = 0.27, bx0 = 0.68;
  for (let i = 0; i < 32; i++) {
    const col = i === 0 ? "2F6DB5" : i < 9 ? RED : GREEN;
    const grupo = i === 0 ? 2 : i < 9 ? 3 : 4;
    s.addShape(pres.shapes.RECTANGLE, { objectName: `a${grupo}_fade_b${i}`, x: bx0 + i * bw, y: 2.05, w: bw - 0.02, h: 0.5, fill: { color: col }, line: { type: "none" } });
    s.addText(bits[i], { objectName: `a${grupo}_fade_b${i}t`, isTextBox: true, x: bx0 + i * bw, y: 2.05, w: bw - 0.02, h: 0.5, fontFace: MONO, fontSize: 14, bold: true, color: "FFFFFF", align: "center", valign: "middle", margin: 0 });
  }
  const leyenda = [[2, "Signo · 1 bit", "0 → positivo", "2F6DB5", 0.5], [3, "Exponente · 8 bits", "128 − 127 = 1  →  2¹", RED, 3.5], [4, "Mantisa · 23 bits", "1.01₂ = 1.25", GREEN, 6.5]];
  leyenda.forEach(([g, t, d, c, x]) => {
    tarjeta(s, `a${g}_float_ley${g}`, x, 2.85, 3.0 - 0.2, 1.05);
    s.addText(t, { objectName: `a${g}_float_ley${g}t`, isTextBox: true, x: x + 0.15, y: 2.95, w: 2.5, h: 0.35, fontSize: 14, bold: true, color: c, margin: 0 });
    s.addText(d, { objectName: `a${g}_float_ley${g}d`, isTextBox: true, x: x + 0.15, y: 3.35, w: 2.5, h: 0.4, fontFace: MONO, fontSize: 13, color: INK, margin: 0 });
  });
  ecuacion(s, "a5_zoom_eqieee", "eq_ieee", 0.7, 4.08, 0.42);
  ecuacion(s, "a5_zoom_eq25", "eq_25", 5.0, 4.08, 0.42);
  s.addText("En memoria (little endian):  00 00 20 40", { objectName: "a6_fade_mem", isTextBox: true, x: 0.5, y: 4.62, w: 9, h: 0.35, fontFace: MONO, fontSize: 14, color: RED, align: "center", margin: 0 });
  s.addNotes("Así se guarda 2.5 en 32 bits: 0x40200000. El primer bit, en azul, es el signo: cero, positivo. Los ocho siguientes, en rojo, son el exponente: 128 menos el sesgo 127 da 1, o sea dos a la uno. Los 23 bits verdes son la mantisa: 1.25. 1.25 por 2 es 2.5. En memoria x86 guarda los bytes al revés, 00 00 20 40, porque es little endian.");

  // ================= 6. PERCEPTRÓN =================
  s = pres.addSlide({ masterName: "CONTENIDO", sectionTitle: "Marco teórico" });
  s.addText("Base: el perceptrón y el gradiente", { placeholder: "title" });
  const nodo = (name, x, y, t, c) => {
    s.addShape(pres.shapes.OVAL, { objectName: name, x, y, w: 0.95, h: 0.95, fill: { color: c }, line: { type: "none" } });
    s.addText(t, { objectName: name + "t", isTextBox: true, x, y, w: 0.95, h: 0.95, fontFace: "Cambria", fontSize: 20, bold: true, color: "FFFFFF", align: "center", valign: "middle", margin: 0 });
  };
  nodo("a1_zoom_nx", 0.6, 1.55, "X", "2F6DB5");
  s.addShape(pres.shapes.LINE, { objectName: "a2_wipe_l1", x: 1.55, y: 2.02, w: 1.15, h: 0, line: { color: NAVY, width: 2.5, endArrowType: "triangle" } });
  s.addText("× W", { objectName: "a2_wipe_l1t", isTextBox: true, x: 1.6, y: 1.62, w: 1.0, h: 0.35, fontFace: MONO, fontSize: 14, bold: true, color: NAVY, align: "center", margin: 0 });
  nodo("a3_zoom_ns", 2.75, 1.55, "Σ", NAVY);
  s.addText("+ B", { objectName: "a3_zoom_nb", isTextBox: true, x: 2.75, y: 2.55, w: 0.95, h: 0.35, fontFace: MONO, fontSize: 14, bold: true, color: GOLD, align: "center", margin: 0 });
  s.addShape(pres.shapes.LINE, { objectName: "a4_wipe_l2", x: 3.7, y: 2.02, w: 1.0, h: 0, line: { color: NAVY, width: 2.5, endArrowType: "triangle" } });
  nodo("a4_wipe_ny", 4.75, 1.55, "Ŷ", GREEN);
  s.addShape(pres.shapes.LINE, { objectName: "a5_wipe_l3", x: 1.07, y: 3.25, w: 4.15, h: 0, line: { color: RED, width: 2, dashType: "dash", beginArrowType: "triangle" } });
  s.addText("error = Y − Ŷ  ajusta W y B", { objectName: "a5_wipe_l3t", isTextBox: true, x: 1.0, y: 3.32, w: 4.3, h: 0.35, fontSize: 13, color: RED, bold: true, align: "center", margin: 0 });
  s.addShape(pres.shapes.LINE, { objectName: "a5_wipe_l4", x: 5.22, y: 2.5, w: 0, h: 0.75, line: { color: RED, width: 2, dashType: "dash" } });
  s.addShape(pres.shapes.LINE, { objectName: "a5_wipe_l5", x: 1.07, y: 2.5, w: 0, h: 0.75, line: { color: RED, width: 2, dashType: "dash", beginArrowType: "triangle" } });
  const fx = [["eq_forward", "mulss · addss"], ["eq_error", "subss"], ["eq_b", "mulss · addss"], ["eq_w", "mulss · addss"]];
  fx.forEach(([f, ins], i) => {
    tarjeta(s, `a${6 + i}_float_fx${i}`, 6.15, 1.3 + i * 0.9, 3.35, 0.75, "FFFFFF");
    ecuacion(s, `a${6 + i}_float_fx${i}t`, f, 6.3, 1.36 + i * 0.9, 0.34);
    s.addText(ins, { objectName: `a${6 + i}_float_fx${i}i`, isTextBox: true, x: 6.3, y: 1.73 + i * 0.9, w: 3.1, h: 0.28, fontFace: MONO, fontSize: 12, color: RED, margin: 0 });
  });
  s.addText("Error de cada época:", { objectName: "a10_fade_msel", isTextBox: true, x: 0.6, y: 3.85, w: 2.2, h: 0.35, fontSize: 13, bold: true, color: NAVY, margin: 0 });
  ecuacion(s, "a10_fade_mse", "eq_mse", 0.6, 4.2, 0.75);
  s.addText("con n = 5 ejemplos por época", { objectName: "a10_fade_msen", isTextBox: true, x: 3.3, y: 4.45, w: 2.6, h: 0.3, fontSize: 12, color: MUTED, margin: 0 });
  s.addNotes("El perceptrón multiplica la entrada por el peso y le suma el sesgo: esa es la predicción. Se compara con el valor real y el error vuelve hacia atrás para corregir el peso y el sesgo. A la derecha está cada fórmula con la instrucción SSE que la hace: mulss multiplica, addss suma y subss resta.");

  // ================= 7. BUCLE NASM =================
  pres.addSection({ title: "Desarrollo del motor" });
  s = pres.addSlide({ masterName: "CONTENIDO", sectionTitle: "Desarrollo del motor" });
  s.addText("El bucle de entrenamiento en NASM", { placeholder: "title" });
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.5, y: 1.2, w: 5.6, h: 3.85, rectRadius: 0.08, fill: { color: "0F1B2D" }, line: { type: "none" } });
  s.addText("nucleo.asm · entrenar_epoca", { isTextBox: true, x: 0.7, y: 1.28, w: 5, h: 0.3, fontFace: MONO, fontSize: 10, color: "7F93B3", margin: 0 });
  const code = [
    ["movss", "xmm0, [rsi + rcx*4]", "; X[i]"], ["movss", "xmm3, xmm0", ""], ["mulss", "xmm3, xmm1", "; X·W"], ["addss", "xmm3, xmm2", "; + B = Ŷ"],
    ["movss", "xmm6, xmm5", ""], ["subss", "xmm6, xmm3", "; Error"], ["movss", "xmm7, xmm4", ""], ["mulss", "xmm7, xmm6", "; α·Error"],
    ["addss", "xmm2, xmm7", "; B += …"], ["mulss", "xmm7, xmm0", "; ·X"], ["addss", "xmm1, xmm7", "; W += …"],
    ["inc", "rcx", ""], ["cmp", "rcx, N_DATOS", ""], ["jl", ".bucle", "; siguiente X"],
  ];
  code.forEach(([op, ar, cm], i) => {
    s.addText([
      { text: op.padEnd(7, " "), options: { color: GOLD, bold: true } },
      { text: ar.padEnd(22, " "), options: { color: "E6ECF5" } },
      { text: cm, options: { color: "6FCF8E" } },
    ], { objectName: `a${i + 1}_appear_c${i}`, isTextBox: true, x: 0.75, y: 1.62 + i * 0.245, w: 5.3, h: 0.245, fontFace: MONO, fontSize: 11, margin: 0, valign: "middle" });
  });
  const bloques = [["Forward pass", "4 instrucciones: Ŷ = X·W + B", NAVY], ["Error", "subss: Y − Ŷ", RED], ["Gradiente", "W y B se corrigen en los registros", GREEN], ["Control", "inc · cmp · jl recorre los 5 ejemplos", GOLD]];
  bloques.forEach(([t, d, c], i) => {
    tarjeta(s, `a${15 + i}_float_bl${i}`, 6.4, 1.2 + i * 0.98, 3.1, 0.85);
    s.addShape(pres.shapes.OVAL, { objectName: `a${15 + i}_float_bl${i}o`, x: 6.55, y: 1.42 + i * 0.98, w: 0.4, h: 0.4, fill: { color: c } });
    s.addText(t, { objectName: `a${15 + i}_float_bl${i}t`, isTextBox: true, x: 7.1, y: 1.25 + i * 0.98, w: 2.3, h: 0.35, fontSize: 14, bold: true, color: INK, margin: 0 });
    s.addText(d, { objectName: `a${15 + i}_float_bl${i}d`, isTextBox: true, x: 7.1, y: 1.6 + i * 0.98, w: 2.3, h: 0.4, fontSize: 11, color: MUTED, margin: 0 });
  });
  s.addNotes("Este es el bucle real de nucleo.asm, que aparece línea por línea. Se carga el ejemplo con direccionamiento rsi más rcx por 4. Cuatro instrucciones hacen el forward pass, subss calcula el error y cuatro más corrigen el sesgo y el peso. inc, cmp y jl recorren los cinco ejemplos. El peso y el sesgo no salen de los registros durante la época: por eso cada iteración cuesta tan pocos ciclos.");

  // ================= 8. ENTRENAMIENTO =================
  s = pres.addSlide({ masterName: "CONTENIDO", sectionTitle: "Desarrollo del motor" });
  s.addText("Entrenamiento: W llega a 2.500069", { placeholder: "title" });
  const hist = entrenar(400);
  const marcas = [1, 2, 3, 5, 8, 10, 15, 20, 30, 50, 75, 100, 150, 200, 250, 300, 350, 400];
  const etiquetas = marcas.map(String);
  s.addChart(pres.charts.LINE, [
    { name: "Peso W", labels: etiquetas, values: marcas.map((e) => +hist[e - 1].W.toFixed(4)) },
    { name: "Sesgo B", labels: etiquetas, values: marcas.map((e) => +hist[e - 1].B.toFixed(4)) },
  ], { objectName: "a1_wipe_gW", x: 0.5, y: 1.2, w: 4.6, h: 3.4, chartColors: [NAVY, GOLD], lineSize: 2.5, lineDataSymbol: "circle", lineDataSymbolSize: 5,
    showTitle: true, title: "W y B por época", titleFontSize: 13, titleColor: INK, titleFontFace: "+mn-lt",
    showLegend: true, legendPos: "b", legendFontSize: 11, legendFontFace: "+mn-lt",
    catAxisLabelColor: MUTED, valAxisLabelColor: MUTED, catAxisLabelFontSize: 9, valAxisLabelFontSize: 10, catAxisLabelFontFace: "+mn-lt", valAxisLabelFontFace: "+mn-lt",
    valGridLine: { color: "E1E6EE", size: 0.5 }, catGridLine: { style: "none" }, valAxisMinVal: 0, valAxisMaxVal: 3,
    showCatAxisTitle: true, catAxisTitle: "época", catAxisTitleFontSize: 10, catAxisTitleColor: MUTED });
  s.addChart(pres.charts.LINE, [
    { name: "MSE", labels: etiquetas, values: marcas.map((e) => hist[e - 1].mse) },
  ], { objectName: "a2_wipe_gM", x: 5.2, y: 1.2, w: 4.3, h: 3.4, chartColors: [RED], lineSize: 2.5, lineDataSymbol: "circle", lineDataSymbolSize: 5,
    showTitle: true, title: "Error cuadrático medio (escala log)", titleFontSize: 13, titleColor: INK, titleFontFace: "+mn-lt", showLegend: false,
    valAxisLogScaleBase: 10, valAxisMinVal: 1e-8, valAxisMaxVal: 100, valAxisLabelFormatCode: "0.E+00",
    catAxisLabelColor: MUTED, valAxisLabelColor: MUTED, catAxisLabelFontSize: 9, valAxisLabelFontSize: 10, catAxisLabelFontFace: "+mn-lt", valAxisLabelFontFace: "+mn-lt",
    valGridLine: { color: "E1E6EE", size: 0.5 }, catGridLine: { style: "none" },
    showCatAxisTitle: true, catAxisTitle: "época", catAxisTitleFontSize: 10, catAxisTitleColor: MUTED });
  s.addText([
    { text: "W: 0 → 2.500069", options: { bold: true, color: NAVY } }, { text: "   ·   B → 1.000   ·   ", options: { color: INK } },
    { text: "MSE: 39.3 → 1.5×10⁻⁸", options: { bold: true, color: RED } }, { text: "  (más de 9 órdenes de magnitud)", options: { color: MUTED } },
  ], { objectName: "a3_fade_resumen", isTextBox: true, x: 0.5, y: 4.7, w: 9, h: 0.4, fontSize: 13, align: "center", margin: 0 });
  s.addNotes("A la izquierda, el peso y el sesgo por época: empiezan en cero; en unas diez épocas el peso ya está cerca de 2.5 y luego se acomoda. En la época 400 el peso vale 2.500069. A la derecha, el error cuadrático medio en escala logarítmica: baja de 39.3 en la primera época a 1.5 por diez a la menos ocho en la 400.");

  // ================= 9. PRUEBA DE ESCRITORIO =================
  s = pres.addSlide({ masterName: "CONTENIDO", sectionTitle: "Desarrollo del motor" });
  s.addText("Prueba de escritorio: registros y memoria", { placeholder: "title" });
  s.addImage({ objectName: "a1_fade_pe", path: IMG("escritorio_prueba_registros.png"), x: 0.5, y: 1.15, w: 1.6, h: 3.95, sizing: { type: "contain", w: 1.6, h: 3.95 } });
  s.addShape(pres.shapes.RECTANGLE, { x: 0.5, y: 1.15, w: 1.6, h: 3.95, fill: { type: "none" }, line: { color: "D5DCE8", width: 1 } });
  const pe = [
    ["Mapa de memoria", ".data empieza en 0x403010: datos_x son 5 reales de 4 bytes (20 bytes)."],
    ["Little endian", "1.0 = 3F800000 se guarda como 00 00 80 3F."],
    ["Peso tras la época 1", "0x3F42CB20 → exponente 126 (2⁻¹) × mantisa 1.521824 = 0.760912"],
    ["Cambios en rojo", "Cada fila muestra qué registro XMM cambió en esa instrucción."],
  ];
  pe.forEach(([t, d], i) => {
    tarjeta(s, `a${2 + i}_float_pe${i}`, 2.6, 1.2 + i * 0.98, 6.9, 0.85, i % 2 ? "FFFFFF" : TINT);
    s.addText(t, { objectName: `a${2 + i}_float_pe${i}t`, isTextBox: true, x: 2.8, y: 1.25 + i * 0.98, w: 6.5, h: 0.33, fontSize: 14, bold: true, color: NAVY, margin: 0 });
    s.addText(d, { objectName: `a${2 + i}_float_pe${i}d`, isTextBox: true, x: 2.8, y: 1.58 + i * 0.98, w: 6.5, h: 0.4, fontSize: 12, color: INK, margin: 0, fontFace: i === 2 ? MONO : undefined });
  });
  s.addNotes("Hicimos la prueba de escritorio de una época completa. La hoja de registros muestra cada instrucción y en rojo lo que cambió. En memoria se ve el orden little endian: 1.0, que es 3F800000, aparece como 00 00 80 3F. Y el peso al final de la primera época, 0x3F42CB20, se descompone en exponente 126 por mantisa 1.52: 0.760912, lo mismo que imprime el motor real.");

  // ================= 10. APLICACIÓN PRINCIPAL =================
  pres.addSection({ title: "Aplicación" });
  s = pres.addSlide({ masterName: "CONTENIDO", sectionTitle: "Aplicación" });
  s.addText("La aplicación: consulta de la normativa", { placeholder: "title" });
  s.addImage({ objectName: "a1_fade_uagrm", path: IMG("da64_uagrm.jpg"), x: 0.5, y: 1.2, w: 3.3, h: 3.9, sizing: { type: "cover", w: 3.3, h: 3.9 } });
  s.addShape(pres.shapes.RECTANGLE, { x: 0.5, y: 4.35, w: 3.3, h: 0.75, fill: { color: NAVY, transparency: 15 }, line: { type: "none" } });
  s.addText("UAGRM · Santa Cruz de la Sierra", { isTextBox: true, x: 0.62, y: 4.35, w: 3.1, h: 0.75, fontSize: 12, color: "FFFFFF", bold: true, margin: 0, valign: "middle" });
  const docs = [[ic.libro, NAVY, "Estatuto Orgánico de la UAGRM", "246 artículos · 126 páginas"], [ic.mazo, RED, "Reglamento General y de Debates del ICU", "115 artículos · 22 páginas"]];
  docs.forEach(([d, c, t, n], i) => {
    tarjeta(s, `a${2 + i}_float_dc${i}`, 4.1, 1.2 + i * 0.95, 5.4, 0.8);
    circulo(s, `a${2 + i}_float_dc${i}i`, 4.25, 1.3 + i * 0.95, 0.6, c, d);
    s.addText([{ text: t, options: { bold: true, color: INK, breakLine: true } }, { text: n, options: { color: MUTED } }],
      { objectName: `a${2 + i}_float_dc${i}t`, isTextBox: true, x: 5.0, y: 1.24 + i * 0.95, w: 4.4, h: 0.72, fontSize: 13, margin: 0, valign: "middle" });
  });
  s.addText([
    { text: "Pregunta en lenguaje natural  →  artículo exacto", options: { bold: true, color: NAVY, fontSize: 18, breakLine: true } },
    { text: "Se escribe o se dicta la pregunta. La web responde en dos partes: la IA (Google Gemini) redacta citando el artículo y el motor NASM muestra los artículos con su puntaje y sus ciclos de reloj.", options: { color: INK } },
  ], { objectName: "a4_zoom_app", isTextBox: true, x: 4.1, y: 3.2, w: 5.4, h: 1.6, fontSize: 13, margin: 0, valign: "top", paraSpaceAfter: 6 });
  s.addNotes("Esta es la aplicación principal. Une el Estatuto Orgánico, con 246 artículos, y el Reglamento General y de Debates del ICU, con 115. El usuario escribe una pregunta normal y la aplicación devuelve el artículo exacto, con su capítulo y sección. La pregunta se puede escribir o dictar. La respuesta llega en dos partes: lo que redacta la IA en la nube, Google Gemini, y la evidencia que encontró el motor en ensamblador.");

  // ================= 11. CÓMO SE ENTRENÓ =================
  s = pres.addSlide({ masterName: "CONTENIDO", sectionTitle: "Aplicación" });
  s.addText("Cómo se entrenó el motor para responder bien", { placeholder: "title" });
  const pasos = [
    [ic.pdf, NAVY, "1. Extracción", "parsear.py lee los PDF oficiales y separa 361 artículos (246 + 115)."],
    [ic.cortar, "2F6DB5", "2. Pasajes", "Los artículos largos se parten en 474 pasajes que se solapan."],
    [ic.libro, GOLD, "3. Vocabulario BM25", "2 308 palabras normalizadas (sin tildes, con su raíz); las raras pesan más."],
    [ic.memoria, RED, "4. Índice IEEE 754", "indexar.mjs guarda 474 vectores × 2 308 reales de 32 bits en indice.bin."],
    [ic.check, GREEN, "5. Evaluación", "eval.mjs: 14 preguntas de prueba; la correcta sale en el top 3 en 12."],
  ];
  pasos.forEach(([d, c, t, txt], i) => {
    const x = 0.5 + i * 1.82;
    tarjeta(s, `a${1 + i}_float_ps${i}`, x, 1.3, 1.66, 2.9);
    circulo(s, `a${1 + i}_float_ps${i}i`, x + 0.5, 1.45, 0.7, c, d);
    s.addText(t, { objectName: `a${1 + i}_float_ps${i}t`, isTextBox: true, x: x + 0.1, y: 2.25, w: 1.5, h: 0.5, fontSize: 13, bold: true, color: INK, align: "center", valign: "middle", margin: 0 });
    s.addText(txt, { objectName: `a${1 + i}_float_ps${i}d`, isTextBox: true, x: x + 0.1, y: 2.78, w: 1.5, h: 1.35, fontSize: 11, color: MUTED, align: "center", valign: "top", margin: 0 });
    if (i < 4) s.addShape(pres.shapes.CHEVRON, { objectName: `a${1 + i}_float_ps${i}f`, x: x + 1.68, y: 2.6, w: 0.12, h: 0.2, fill: { color: "9FB3D1" }, line: { type: "none" } });
  });
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { objectName: "a6_zoom_cons", x: 0.5, y: 4.4, w: 9.0, h: 0.62, rectRadius: 0.08, fill: { color: NAVY }, line: { type: "none" } });
  s.addText([
    { text: "Al preguntar: ", options: { bold: true, color: GOLD } },
    { text: "la pregunta se vuelve otro vector y el motor NASM calcula 474 productos punto con SIMD y elige los mejores con ", options: { color: "FFFFFF" } },
    { text: "comiss", options: { fontFace: MONO, bold: true, color: GOLD } },
  ], { objectName: "a6_zoom_const", isTextBox: true, x: 0.65, y: 4.4, w: 8.7, h: 0.62, fontSize: 13, valign: "middle", margin: 0 });
  s.addNotes("Así preparamos, o entrenamos, el motor para que responda bien. Primero extrajimos los 361 artículos de los PDF oficiales. Los partimos en 474 pasajes que se solapan. Armamos un vocabulario de 2 308 palabras normalizadas con pesos BM25, donde las palabras más raras pesan más. Cada pasaje se guardó como un vector de reales IEEE 754 en el archivo indice.bin. Y lo evaluamos con 14 preguntas: en 12 la respuesta correcta sale entre las tres primeras. Al preguntar, la pregunta se convierte en vector y el motor NASM la compara con los 474 pasajes.");

  // ================= FÓRMULAS DE LA BÚSQUEDA =================
  s = pres.addSlide({ masterName: "CONTENIDO", sectionTitle: "Aplicación" });
  s.addText("Las fórmulas que usa el motor", { placeholder: "title" });
  s.addImage({ objectName: "a1_fade_bin", path: IMG("da64_binario.jpg"), x: 0.5, y: 1.2, w: 2.2, h: 3.9, sizing: { type: "cover", w: 2.2, h: 3.9 } });
  const fbloq = [
    ["Peso BM25 de cada palabra t en el pasaje p", "eq_bm25", 0.62, "k₁ = 1.2 · b = 0.6 · |p| = largo del pasaje"],
    ["Rareza de la palabra (N = 474 pasajes)", "eq_idf", 0.5, "nₜ = pasajes que contienen la palabra"],
    ["Puntaje de la pregunta q contra el pasaje p", "eq_punto", 0.62, "lo calcula consulta.asm con mulps y addps"],
  ];
  fbloq.forEach(([t, n, h, nota], i) => {
    const y = 1.2 + i * 1.32;
    tarjeta(s, `a${2 + i}_float_fb${i}`, 2.95, y, 6.55, 1.2);
    s.addText(t, { objectName: `a${2 + i}_float_fb${i}t`, isTextBox: true, x: 3.1, y: y + 0.05, w: 6.3, h: 0.3, fontSize: 12, bold: true, color: NAVY, margin: 0 });
    ecuacion(s, `a${2 + i}_float_fb${i}e`, n, 3.15, y + 0.38, h);
    s.addText(nota, { objectName: `a${2 + i}_float_fb${i}n`, isTextBox: true, x: 3.1 + h * EQR[n] + 0.3, y: y + 0.45, w: Math.max(1.2, 6.2 - h * EQR[n] - 0.3), h: 0.6, fontSize: 10.5, color: MUTED, margin: 0, valign: "middle" });
  });
  s.addNotes("Estas son las fórmulas del motor de búsqueda. Cada palabra de cada pasaje recibe un peso BM25: depende de cuántas veces aparece, del largo del pasaje y de qué tan rara es la palabra. La rareza se mide con el IDF sobre los 474 pasajes. Y el puntaje de un pasaje es el producto punto entre el vector de la pregunta y el del pasaje: una suma de 2 308 productos que el motor hace de cuatro en cuatro con mulps y addps.");

  // ================= 12. EL MOTOR SIMD =================
  s = pres.addSlide({ masterName: "CONTENIDO", sectionTitle: "Aplicación" });
  s.addText("El motor SIMD: 4 reales por instrucción", { placeholder: "title" });
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.5, y: 1.2, w: 4.6, h: 2.7, rectRadius: 0.08, fill: { color: "0F1B2D" }, line: { type: "none" } });
  s.addText("consulta.asm · producto punto", { isTextBox: true, x: 0.7, y: 1.28, w: 4, h: 0.3, fontFace: MONO, fontSize: 10, color: "7F93B3", margin: 0 });
  const cod2 = [["movaps", "xmm1, [rsi + rcx*4]", "; 4 del pasaje"], ["movaps", "xmm2, [rdi + rcx*4]", "; 4 de la pregunta"], ["mulps", "xmm1, xmm2", "; 4 productos"], ["addps", "xmm0, xmm1", "; 4 sumas"], ["add", "rcx, 4", ""], ["movhlps", "xmm1, xmm0", "; suma"], ["shufps", "…", "; horizontal"], ["comiss", "xmm0, xmm7", "; ¿entra al top?"]];
  cod2.forEach(([op, ar, cm], i) => {
    s.addText([{ text: op.padEnd(8, " "), options: { color: GOLD, bold: true } }, { text: ar.padEnd(20, " "), options: { color: "E6ECF5" } }, { text: cm, options: { color: "6FCF8E" } }],
      { objectName: `a${1 + i}_appear_q${i}`, isTextBox: true, x: 0.7, y: 1.62 + i * 0.28, w: 4.35, h: 0.28, fontFace: MONO, fontSize: 10.5, margin: 0, valign: "middle" });
  });
  // carriles
  s.addText("Registro XMM de 128 bits = 4 reales de 32 bits", { objectName: "a9_fade_lt", isTextBox: true, x: 5.4, y: 1.2, w: 4.1, h: 0.3, fontSize: 13, bold: true, color: NAVY, margin: 0 });
  const fila = (y, et, col, n) => {
    s.addText(et, { objectName: `a${n}_wipe_l${y}`, isTextBox: true, x: 5.4, y, w: 0.65, h: 0.42, fontFace: MONO, fontSize: 11, bold: true, color: col, valign: "middle", margin: 0 });
    for (let k = 0; k < 4; k++) s.addShape(pres.shapes.RECTANGLE, { objectName: `a${n}_wipe_l${y}_${k}`, x: 6.1 + k * 0.85, y, w: 0.8, h: 0.42, fill: { color: col, transparency: 15 }, line: { color: "FFFFFF", width: 1 } });
  };
  fila(1.6, "pasaje", NAVY, 10); fila(2.1, "× preg.", "2F6DB5", 11); fila(2.6, "= suma", GREEN, 12);
  s.addText("Un mulps hace en 1 instrucción lo que mulss hace en 4.", { objectName: "a12_wipe_ln", isTextBox: true, x: 5.4, y: 3.1, w: 4.1, h: 0.6, fontSize: 12, color: MUTED, margin: 0 });
  const nums = [["474 × 2 308", "multiplicaciones por consulta (> 1 millón)", NAVY], ["≈ 1 M ciclos", "por consulta, medidos con RDTSC", RED], ["Mismo resultado", "que el cálculo en JavaScript", GREEN]];
  nums.forEach(([v, d, c], i) => {
    tarjeta(s, `a${13 + i}_zoom_nm${i}`, 0.5 + i * 3.05, 4.1, 2.9, 0.95);
    s.addText([{ text: v, options: { bold: true, color: c, fontSize: 18, breakLine: true } }, { text: d, options: { color: INK, fontSize: 11 } }],
      { objectName: `a${13 + i}_zoom_nm${i}t`, isTextBox: true, x: 0.65 + i * 3.05, y: 4.12, w: 2.65, h: 0.9, margin: 0, valign: "middle" });
  });
  s.addNotes("Este es el corazón de la aplicación. movaps carga cuatro reales del pasaje y cuatro de la pregunta; mulps los multiplica de a cuatro y addps los acumula en los cuatro carriles del registro XMM. Al final, movhlps y shufps hacen la suma horizontal, y comiss decide si el pasaje entra al top. Son más de un millón de multiplicaciones por consulta, en alrededor de un millón de ciclos de reloj, y el resultado es el mismo que el cálculo en JavaScript.");

  // ================= 13. DEMOSTRACIÓN =================
  s = pres.addSlide({ masterName: "CONTENIDO", sectionTitle: "Aplicación" });
  s.addText("Demostración: pregúntale al Estatuto", { placeholder: "title" });
  s.addImage({ objectName: "a1_fade_shot", path: IMG("web_resp_crop.jpg"), x: 4.55, y: 1.15, w: 4.95, h: 4.95 * 290 / 635, shadow: sombra() });
  s.addImage({ objectName: "a2_fade_shot2", path: IMG("web_motor_crop.jpg"), x: 5.4, y: 3.55, w: 3.25, h: 3.25 * 200 / 450, shadow: sombra() });
  const qa = [["¿Quiénes conforman el ICU?", "Estatuto · Art. 25"], ["¿Cuál es el quórum del ICU?", "Estatuto · Art. 27"], ["¿Cuánto tiempo tiene un consejero para hacer uso de la palabra?", "Reglamento · Art. 51"], ["¿La universidad es gratuita?", "Estatuto · Art. 1"]];
  qa.forEach(([q, a], i) => {
    tarjeta(s, `a${3 + i}_float_qa${i}`, 0.5, 1.15 + i * 0.86, 3.85, 0.74, i % 2 ? "FFFFFF" : TINT);
    s.addText(q, { objectName: `a${3 + i}_float_qa${i}q`, isTextBox: true, x: 0.65, y: 1.17 + i * 0.86, w: 3.6, h: 0.42, fontSize: 11.5, color: INK, margin: 0, valign: "middle" });
    s.addText("→ " + a, { objectName: `a${3 + i}_float_qa${i}a`, isTextBox: true, x: 0.65, y: 1.57 + i * 0.86, w: 3.6, h: 0.28, fontSize: 12, bold: true, color: RED, margin: 0 });
  });
  s.addText([{ text: "En vivo: ", options: { bold: true, color: NAVY } }, { text: "deepasm64.vercel.app", options: { bold: true, color: RED, hyperlink: { url: "https://deepasm64.vercel.app" } } }],
    { objectName: "a7_zoom_link", isTextBox: true, x: 0.5, y: 4.67, w: 3.85, h: 0.35, fontSize: 14, margin: 0 });
  s.addNotes("Ahora la demostración en vivo en deepasm64.vercel.app. Preguntamos ¿quiénes conforman el ICU? y el motor NASM, que corre en la nube, devuelve el artículo 25 del Estatuto, con su capítulo y sección. Abajo se ven los ciclos de reloj que tomó la consulta: alrededor de un millón. Para el uso de la palabra encuentra el artículo 51 del Reglamento.");

  // ================= DEMOSTRACIÓN 2 =================
  s = pres.addSlide({ masterName: "CONTENIDO", sectionTitle: "Aplicación" });
  s.addText("Demostración: pregúntale al Reglamento", { placeholder: "title" });
  s.addImage({ objectName: "a1_fade_mazo", path: IMG("da64_mazo.jpg"), x: 0.5, y: 1.15, w: 3.0, h: 2.2, sizing: { type: "cover", w: 3.0, h: 2.2 } });
  tarjeta(s, "a2_float_preg", 0.5, 3.5, 3.0, 1.55, TINT);
  s.addText([
    { text: "Pregunta", options: { bold: true, color: NAVY, breakLine: true } },
    { text: "¿Cuánto tiempo tiene un consejero para hacer uso de la palabra?", options: { color: INK, breakLine: true } },
    { text: "→ Reglamento · Art. 51", options: { bold: true, color: RED } },
  ], { objectName: "a2_float_pregt", isTextBox: true, x: 0.65, y: 3.55, w: 2.75, h: 1.45, fontSize: 12, margin: 0, valign: "middle" });
  s.addImage({ objectName: "a3_fade_regl", path: IMG("web_regl_crop.jpg"), x: 3.75, y: 1.15, w: 5.75, h: 5.75 * 380 / 635, shadow: sombra() });
  s.addText([{ text: "5 minutos", options: { bold: true, color: RED } }, { text: " por intervención (10 en la etapa en grande) · ", options: { color: INK } }, { text: "≈ 1,17 M ciclos", options: { bold: true, color: NAVY } }],
    { objectName: "a4_zoom_res", isTextBox: true, x: 3.75, y: 4.72, w: 5.75, h: 0.35, fontSize: 13, margin: 0, align: "center" });
  s.addNotes("Segunda pregunta: ¿cuánto tiempo tiene un consejero para hacer uso de la palabra? El motor encuentra el artículo 51 del Reglamento General y de Debates, Uso de la Palabra: cinco minutos por intervención, diez en la etapa en grande. La consulta tomó alrededor de 1,17 millones de ciclos de reloj en el motor NASM en la nube.");

  // ================= UNA PREGUNTA, DOS RESPUESTAS =================
  s = pres.addSlide({ masterName: "CONTENIDO", sectionTitle: "Aplicación" });
  s.addText("Una pregunta, dos respuestas", { placeholder: "title" });
  s.addShape(pres.shapes.RECTANGLE, { objectName: "a1_fade_capm", x: 0.45, y: 1.15, w: 6.0, h: 6.0 * 804 / 1400 + 0.1, fill: { color: TINT }, line: { color: "D5DCE8", width: 0.75 }, shadow: sombra() });
  s.addImage({ objectName: "a1_fade_cap", path: IMG("web2_carriles.jpg"), x: 0.5, y: 1.2, w: 5.9, h: 5.9 * 804 / 1400, altText: "Captura de la web: respuesta de la IA y respuesta del motor entrenado" });
  s.addText("Pregunta real: «¿Cuánto tiempo tiene un consejero para hacer uso de la palabra?»", { isTextBox: true, x: 0.5, y: 4.75, w: 5.9, h: 0.35, fontSize: 10, italic: true, color: MUTED, margin: 0 });
  const dos = [
    [ic.robot, RED, "Respuesta de la IA", "Gemini redacta en 6 líneas usando solo los artículos del motor. Cada cita es un botón que abre el artículo."],
    [ic.chip, GOLD, "Motor entrenado (NASM)", "474 productos punto con SIMD: ranking BM25 con puntaje, texto oficial y ciclos RDTSC."],
    [ic.mic, NAVY, "Con voz", "Se dicta la pregunta con el micrófono y se escucha la respuesta de la IA."],
  ];
  dos.forEach(([d, c, t, txt], i) => {
    const y = 1.2 + i * 1.3;
    tarjeta(s, `a${2 + i}_float_dr${i}`, 6.65, y, 2.85, 1.15);
    circulo(s, `a${2 + i}_float_dr${i}i`, 6.75, y + 0.1, 0.45, c, d);
    s.addText(t, { objectName: `a${2 + i}_float_dr${i}t`, isTextBox: true, x: 7.3, y: y + 0.08, w: 2.1, h: 0.45, fontSize: 12.5, bold: true, color: INK, margin: 0, valign: "middle" });
    s.addText(txt, { objectName: `a${2 + i}_float_dr${i}x`, isTextBox: true, x: 6.78, y: y + 0.55, w: 2.62, h: 0.56, fontSize: 9.5, color: MUTED, margin: 0, valign: "top" });
  });
  s.addNotes("Esta es la consulta en vivo. A la izquierda, la respuesta de la IA: Google Gemini redacta en pocas líneas usando solo los artículos que encontró el motor, y cada cita es un botón que abre ese artículo. A la derecha, la respuesta del motor entrenado: el binario en ensamblador hizo 474 productos punto con SIMD y muestra el ranking, el puntaje BM25, el texto oficial y los ciclos de reloj. Así se ve qué dijo la IA y en qué se basó. La pregunta se puede dictar y la respuesta se puede escuchar.");

  // ================= VOZ E HISTORIAL =================
  s = pres.addSlide({ masterName: "CONTENIDO", sectionTitle: "Aplicación" });
  s.addText("Voz e historial con cuenta", { placeholder: "title" });
  [["web2_movil_consulta.jpg", "Consulta por voz"], ["web2_movil_historial.jpg", "Mi historial"]].forEach(([f, t], i) => {
    const x = 0.65 + i * 2.25, w = 1.75, h = 3.55;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { objectName: `a${i + 1}_float_vh${i}m`, x: x - 0.09, y: 1.12, w: w + 0.18, h: h + 0.18, rectRadius: 0.18, fill: { color: "1B2430" }, line: { type: "none" }, shadow: sombra() });
    s.addImage({ objectName: `a${i + 1}_float_vh${i}`, path: IMG(f), x, y: 1.21, w, h, sizing: { type: "crop", x: 0, y: 0, w, h: w * 1298 / 600 > h ? h : w * 1298 / 600 } });
    s.addText(t, { objectName: `a${i + 1}_float_vh${i}t`, isTextBox: true, x: x - 0.2, y: 4.92, w: w + 0.4, h: 0.3, fontSize: 12, bold: true, color: NAVY, align: "center", margin: 0 });
  });
  const vh = [
    [ic.mic, RED, "Dictar", "Reconocimiento de voz del navegador en español; al terminar de hablar, consulta sola."],
    [ic.parlante, NAVY, "Escuchar", "La respuesta de la IA y cada artículo se leen en voz alta."],
    [ic.usuario, GREEN, "Cuenta con correo y contraseña", "Supabase Auth guarda cada consulta y entrenamiento; con RLS cada usuario solo ve lo suyo."],
  ];
  vh.forEach(([d, c, t, txt], i) => {
    const y = 1.2 + i * 1.3;
    tarjeta(s, `a${3 + i}_float_vx${i}`, 5.2, y, 4.3, 1.12);
    circulo(s, `a${3 + i}_float_vx${i}i`, 5.35, y + 0.26, 0.6, c, d);
    s.addText([{ text: t, options: { bold: true, color: INK, breakLine: true } }, { text: txt, options: { color: MUTED, fontSize: 11 } }],
      { objectName: `a${3 + i}_float_vx${i}t`, isTextBox: true, x: 6.1, y: y + 0.06, w: 3.3, h: 1.0, fontSize: 13, margin: 0, valign: "middle" });
  });
  s.addNotes("Desde el celular se toca el micrófono y se dicta la pregunta; al terminar de hablar, la web consulta sola. Con el botón Escuchar, la respuesta de la IA, o cualquier artículo, se lee en voz alta. Y si el usuario crea su cuenta con correo y contraseña, cada consulta y cada entrenamiento quedan en su historial en Supabase. Las reglas de seguridad a nivel de filas hacen que cada usuario vea solo lo suyo. Sin cuenta, el historial queda en el mismo celular.");

  // ================= 14. ARQUITECTURA =================
  s = pres.addSlide({ masterName: "CONTENIDO", sectionTitle: "Aplicación" });
  s.addText("Arquitectura en la nube", { placeholder: "title" });
  s.addImage({ objectName: "a1_fade_dc", path: IMG("da64_datacenter.jpg"), x: 0.5, y: 1.2, w: 2.5, h: 3.9, sizing: { type: "cover", w: 2.5, h: 3.9 } });
  const cajas = [
    [ic.movil, "2F6DB5", "Celular o computadora", "Se escribe o se dicta la pregunta."],
    [ic.web, NAVY, "Web Next.js en Vercel", "Interfaz, voz y vectorización BM25 de la pregunta."],
    [ic.chip, RED, "Motor NASM en la nube", "Binarios ELF64 (consulta y deepasm64); mide ciclos con RDTSC."],
    [ic.robot, GOLD, "IA Google Gemini", "Redacta la respuesta solo con los artículos del motor y los cita."],
    [ic.db, GREEN, "Supabase", "Cuentas con correo y contraseña e historial protegido con RLS."],
  ];
  cajas.forEach(([d, c, t, txt], i) => {
    const y = 1.15 + i * 0.79;
    tarjeta(s, `a${2 + i}_float_ar${i}`, 3.3, y, 6.2, 0.68);
    circulo(s, `a${2 + i}_float_ar${i}i`, 3.43, y + 0.09, 0.5, c, d);
    s.addText([{ text: t, options: { bold: true, color: INK, breakLine: true } }, { text: txt, options: { color: MUTED, fontSize: 10.5 } }],
      { objectName: `a${2 + i}_float_ar${i}t`, isTextBox: true, x: 4.08, y: y + 0.03, w: 5.32, h: 0.62, fontSize: 12.5, margin: 0, valign: "middle" });
  });
  s.addNotes("La arquitectura es simple. Desde el celular se abre la web hecha en Next.js y publicada en Vercel. La web vectoriza la pregunta y llama al motor NASM, que se ejecuta en la nube como binario ELF de Linux x86-64 y mide sus ciclos con RDTSC. Con esos artículos, Google Gemini redacta la respuesta y los cita. Supabase guarda las cuentas y el historial de cada usuario. El código está en GitHub y cada cambio se publica solo.");

  // ================= 11. WEB EN EL CELULAR =================
  s = pres.addSlide({ masterName: "CONTENIDO", sectionTitle: "Aplicación" });
  s.addText("La web en el celular", { placeholder: "title" });
  const tels = [["movil_entrenar.png", "Entrenar"], ["movil_ieee.png", "Laboratorio IEEE 754"], ["movil_velocidad.png", "Velocidad (RDTSC)"]];
  tels.forEach(([f, t], i) => {
    const x = 0.6 + i * 2.25, w = 1.75, h = 1.75 * 1688 / 780;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { objectName: `a${i + 1}_float_tel${i}m`, x: x - 0.09, y: 1.12, w: w + 0.18, h: Math.min(h, 3.55) + 0.18, rectRadius: 0.18, fill: { color: "1B2430" }, line: { type: "none" }, shadow: sombra() });
    s.addImage({ objectName: `a${i + 1}_float_tel${i}`, path: IMG(f), x, y: 1.21, w, h: Math.min(h, 3.55), sizing: { type: "crop", x: 0, y: 0, w, h: Math.min(h, 3.55) } });
    s.addText(t, { objectName: `a${i + 1}_float_tel${i}t`, isTextBox: true, x: x - 0.2, y: 4.92, w: w + 0.4, h: 0.3, fontSize: 12, bold: true, color: NAVY, align: "center", margin: 0 });
  });
  tarjeta(s, "a4_zoom_qr", 7.45, 1.3, 2.05, 2.75);
  s.addImage({ objectName: "a4_zoom_qri", path: IMG("qr_github.png"), x: 7.65, y: 1.45, w: 1.65, h: 1.65 });
  s.addText("Escanea: código en GitHub", { objectName: "a4_zoom_qrt", isTextBox: true, x: 7.55, y: 3.2, w: 1.85, h: 0.7, fontSize: 12, color: INK, align: "center", margin: 0 });
  s.addNotes("Desde el celular el jurado puede entrenar la neurona: elige la función, la tasa de aprendizaje y las épocas, y ve el registro XMM1 bit a bit. En el laboratorio IEEE 754 puede tocar cualquier bit y ver cómo cambia el número. Y en Velocidad mide con RDTSC millones de iteraciones. El QR lleva al código en GitHub.");

  // ================= RESULTADOS =================
  pres.addSection({ title: "Resultados" });
  s = pres.addSlide({ masterName: "CONTENIDO", sectionTitle: "Resultados" });
  s.addText("Resultados", { placeholder: "title" });
  const stats = [["361", "artículos consultables (474 pasajes)", RED], ["12 de 14", "pruebas con la respuesta en el top 3", NAVY], ["≈ 1 M", "ciclos de reloj por consulta (RDTSC)", GREEN], ["2.500069", "peso W de la neurona en la época 400", GOLD]];
  stats.forEach(([v, d, c], i) => {
    const x = 0.5 + (i % 2) * 4.6, y = 1.25 + Math.floor(i / 2) * 1.9;
    tarjeta(s, `a${i + 1}_zoom_st${i}`, x, y, 4.4, 1.7);
    s.addText(v, { objectName: `a${i + 1}_zoom_st${i}v`, isTextBox: true, x: x + 0.3, y: y + 0.15, w: 3.8, h: 0.95, fontFace: "Cambria", fontSize: 44, bold: true, color: c, margin: 0, valign: "middle" });
    s.addText(d, { objectName: `a${i + 1}_zoom_st${i}d`, isTextBox: true, x: x + 0.3, y: y + 1.1, w: 3.8, h: 0.45, fontSize: 14, color: INK, margin: 0 });
  });
  s.addNotes("Resultados: la aplicación consulta 361 artículos partidos en 474 pasajes. Con 14 preguntas de prueba, en 12 la respuesta correcta aparece entre las tres primeras. Cada consulta cuesta alrededor de un millón de ciclos de reloj. Y la neurona base llega a un peso de 2.500069 en la época 400, con unos 12 ciclos por iteración.");

  // ================= CONCLUSIONES =================
  pres.addSection({ title: "Conclusiones" });
  s = pres.addSlide({ masterName: "CONTENIDO", sectionTitle: "Conclusiones" });
  s.addText("Conclusiones", { placeholder: "title" });
  s.addImage({ objectName: "a1_fade_oblea", path: IMG("da64_oblea.jpg"), x: 6.6, y: 1.2, w: 2.9, h: 3.9, sizing: { type: "cover", w: 2.9, h: 3.9 } });
  const concl = [
    "La aplicación responde sobre el Estatuto y el Reglamento del ICU con el artículo exacto.",
    "El motor en ensamblador con mulps y addps compara 474 pasajes en ~1 M de ciclos.",
    "La preparación BM25 + índice IEEE 754 logra la respuesta en el top 3 en 12 de 14 pruebas.",
    "La web ejecuta el motor NASM real en la nube, responde con IA y por voz desde el celular.",
    "La neurona base hace visible el aprendizaje: W = 2.500069 en la época 400.",
  ];
  concl.forEach((t, i) => {
    s.addImage({ objectName: `a${2 + i}_float_ck${i}`, data: ic.ok, x: 0.55, y: 1.3 + i * 0.77, w: 0.38, h: 0.38 });
    s.addText(t, { objectName: `a${2 + i}_float_ck${i}t`, isTextBox: true, x: 1.1, y: 1.22 + i * 0.77, w: 5.3, h: 0.62, fontSize: 14, color: INK, margin: 0, valign: "middle" });
  });
  s.addNotes("Concluimos que la aplicación responde sobre el Estatuto y el Reglamento con el artículo exacto; que el motor en ensamblador con instrucciones SIMD es rápido; que la preparación BM25 da buenos resultados; que la web ejecuta el motor real en la nube, responde con IA citando el artículo y se usa por voz; y que la neurona base vuelve visible el aprendizaje.");

  // ================= GRACIAS =================
  s = pres.addSlide({ masterName: "OSCURO", sectionTitle: "Conclusiones" });
  s.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: 10, h: 0.8, fill: { color: "FFFFFF" }, line: { type: "none" } });
  s.addImage({ path: IMG("logo_uagrm.png"), x: 0.4, y: 0.12, w: 1.12, h: 0.56 });
  s.addImage({ path: IMG("escudo_hd.png"), x: 1.7, y: 0.07, w: 0.51, h: 0.66 });
  s.addImage({ path: IMG("logo_iicct.png"), x: 7.75, y: 0.13, w: 1.85, h: 1.85 * 1184 / 3000 });
  s.addText("¡Gracias! ¿Preguntas?", { objectName: "a1_float_gracias", isTextBox: true, x: 0.5, y: 0.95, w: 6.2, h: 0.75, fontFace: "Cambria", fontSize: 34, bold: true, color: "FFFFFF", margin: 0 });
  const equipo = [["Carballo Lopez Cristopher Naid", "Líder · full-stack"], ["Azurduy Zambrana Angel Moisés", "Logística · Git"], ["Guzmán Colque Ruth Esther", "Documentación · exposición"], ["Magne Manzano Víctor Alejandro", "Logística · desarrollo"], ["Rosa Cruz José María", "Documentación · IA"]];
  equipo.forEach(([n, r], i) => {
    s.addText([{ text: n, options: { bold: true, color: "FFFFFF", breakLine: true } }, { text: r, options: { color: GOLD, fontSize: 12 } }],
      { objectName: `a${2 + i}_float_eq${i}`, isTextBox: true, x: 0.5, y: 1.8 + i * 0.6, w: 5.6, h: 0.56, fontSize: 16, margin: 0, valign: "middle" });
  });
  s.addShape(pres.shapes.OVAL, { objectName: "a7_zoom_logof", x: 7.15, y: 1.0, w: 1.9, h: 1.9, fill: { color: "FFFFFF" }, line: { color: GOLD, width: 3 } });
  s.addImage({ objectName: "a7_zoom_logo", path: IMG("logo_deepasm64.png"), x: 7.2, y: 1.05, w: 1.8, h: 1.8 });
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { objectName: "a8_zoom_qrf", x: 7.4, y: 3.0, w: 1.4, h: 1.4, rectRadius: 0.06, fill: { color: "FFFFFF" }, line: { type: "none" } });
  s.addImage({ objectName: "a8_zoom_qr", path: IMG("qr_github.png"), x: 7.46, y: 3.06, w: 1.28, h: 1.28 });
  s.addText("PROYECTO N.º 123", { objectName: "a8_zoom_n", isTextBox: true, x: 6.65, y: 4.5, w: 2.9, h: 0.38, fontFace: "Cambria", fontSize: 18, bold: true, color: "FFFFFF", align: "center", fill: { color: RED }, margin: 0, valign: "middle" });
  s.addText("Tutor: MSc. Ing. Valentín Guzmán Flores  ·  deepasm64.vercel.app  ·  github.com/CristopherNaid/DeepAsm64", { isTextBox: true, x: 0.5, y: 4.85, w: 6.0, h: 0.28, fontSize: 9, color: "CADCFC", margin: 0 });
  s.addText("Imágenes: Wikimedia Commons — Ingo Dierking (CC BY-SA 4.0), BalticServers.com (CC BY-SA 3.0), vozachudo2004 (CC BY-SA 3.0), Micheal Kaluba (CC BY-SA 4.0), Radiotrefoil (CC BY-SA 4.0), Martijn Boer (dominio público), Cncplayer (CC BY-SA 3.0), Chris Potter (CC BY 2.0). Detalle en imagenes_web/FUENTES.txt",
    { isTextBox: true, x: 0.5, y: 5.13, w: 9.0, h: 0.38, fontSize: 7.5, color: "9FB3D1", margin: 0 });
  s.addNotes("Muchas gracias por su atención. Somos Cristopher, Angel, Ruth, Víctor y José. La aplicación está en deepasm64.vercel.app y el código en GitHub, en el QR. Quedamos atentos a sus preguntas.");
  const out = process.argv[2] || "DeepAsm64_Feria_Proyecto123.pptx";
  await pres.writeFile({ fileName: out });
  await applyTheme(out, THEME);
  console.log("ok", out);
})();
