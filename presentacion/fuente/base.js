// Tema claro y formal de la presentación DeepAsm 64 (exposición de día)
const pptxgen = require("pptxgenjs");
const React = require("react");
const ReactDOMServer = require("react-dom/server");
const sharp = require("sharp");

const THEME = {
  name: "DeepAsm 64 Institucional",
  headFontFace: "Cambria",
  bodyFontFace: "Calibri",
  colors: {
    dk1: "1F2937", lt1: "FFFFFF", dk2: "0B2E5C", lt2: "F4F6FA",
    accent1: "0B2E5C", accent2: "C8102E", accent3: "E3A21A", accent4: "1E8C3C",
    accent5: "1E5AC8", accent6: "6D28D9", hlink: "1E5AC8", folHlink: "6D28D9",
  },
};
const HEX = {
  fondo: "FFFFFF", superficie: "F4F6FA", superficie2: "EAF0F8", borde: "D5DBE5",
  texto: "1F2937", tenue: "5B6577", marino: "0B2E5C", azul: "1D4F8F", rojo: "C8102E",
  dorado: "B7791F", amarillo: "E3A21A", verde: "1E8C3C", violeta: "6D28D9", cian: "0E7490",
  signo: "1E5AC8", expo: "C82828", mant: "1E8C3C", tinte: "E8EEF7",
};
const MONO = "Courier New";
const SERIF = "Cambria";

function crear() {
  const pres = new pptxgen();
  pres.layout = "LAYOUT_WIDE";
  pres.author = "Equipo DeepAsm 64 - FICCT UAGRM";
  pres.title = "DeepAsm 64 - Feria Facultativa Ensamblador";
  pres.subject = "Programación Ensamblador";
  pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
  const C = pres.SchemeColor;
  const pie = [
    { text: { text: "DeepAsm 64  ·  Programación Ensamblador  ·  FICCT – UAGRM", options: {
      x: 0.6, y: 7.02, w: 8.5, h: 0.28, fontSize: 10, color: HEX.tenue, fontFace: "Calibri", margin: 0 } } },
    { image: { path: "img/escudo-ficct.png", x: 12.36, y: 6.86, w: 0.37, h: 0.48 } },
  ];
  const numero = { x: 11.35, y: 7.0, w: 0.85, h: 0.3, fontSize: 10, color: HEX.tenue, fontFace: "Calibri", align: "right" };
  pres.defineSlideMaster({ title: "PORTADA", background: { color: HEX.fondo }, objects: [] });
  pres.defineSlideMaster({
    title: "SECCION", background: { color: HEX.fondo },
    objects: [
      { placeholder: { options: { name: "title", type: "title", x: 0.9, y: 2.75, w: 8.6, h: 1.1, fontSize: 44, bold: true,
        color: C.accent1, fontFace: SERIF, valign: "middle", align: "left", margin: 0 }, text: "" } },
      { placeholder: { options: { name: "body", type: "body", x: 0.9, y: 3.95, w: 8.2, h: 0.9, fontSize: 20,
        color: HEX.tenue, valign: "top", align: "left", margin: 0 }, text: "" } },
      ...pie,
    ],
    slideNumber: numero,
  });
  pres.defineSlideMaster({
    title: "CONTENIDO", background: { color: HEX.fondo },
    objects: [
      { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 0.78, w: 12.1, h: 0.72, fontSize: 32, bold: true,
        color: C.accent1, fontFace: SERIF, valign: "middle", align: "left", margin: 0 }, text: "" } },
      ...pie,
    ],
    slideNumber: numero,
  });
  return { pres, C };
}

async function icono(Componente, color, tam = 256) {
  const svg = ReactDOMServer.renderToStaticMarkup(React.createElement(Componente, { color: "#" + color, size: tam }));
  const png = await sharp(Buffer.from(svg)).resize(tam, tam).png().toBuffer();
  return "image/png;base64," + png.toString("base64");
}

// motivo: chip de registro (borde de color, fondo claro, texto monoespaciado)
function chip(slide, texto, x, y, opc = {}) {
  const w = opc.w || Math.max(0.9, 0.12 * texto.length + 0.36);
  const h = opc.h || 0.34;
  const col = opc.color || HEX.marino;
  slide.addShape("roundRect", { x, y, w, h, rectRadius: 0.08, fill: { color: opc.relleno || HEX.fondo },
    line: { color: col, width: 1.25 }, objectName: opc.nombre ? opc.nombre + "_marco" : undefined });
  slide.addText(texto, { x, y, w, h, fontFace: MONO, fontSize: opc.tam || 12, bold: true, color: col, align: "center",
    valign: "middle", margin: 0, isTextBox: true, objectName: opc.nombre });
  return w;
}

function cabecera(slide, seccion, registro, n, titulo) {
  const w = chip(slide, `${registro} · 0x${n.toString(16).toUpperCase().padStart(2, "0")}`, 0.6, 0.34, { tam: 11 });
  slide.addText(seccion.toUpperCase(), { x: 0.6 + w + 0.2, y: 0.34, w: 6, h: 0.34, fontSize: 11, bold: true, color: HEX.dorado,
    fontFace: "Calibri", charSpacing: 2, valign: "middle", margin: 0, isTextBox: true });
  slide.addText(titulo, { placeholder: "title" });
}

function tarjeta(slide, x, y, w, h, nombre, opc = {}) {
  slide.addShape("roundRect", { x, y, w, h, rectRadius: opc.radio ?? 0.1, fill: { color: opc.relleno || HEX.superficie },
    line: { color: opc.borde || HEX.borde, width: opc.grosor || 1 },
    shadow: opc.sombra === false ? undefined : { type: "outer", color: "0B2E5C", opacity: 0.1, blur: 6, offset: 2, angle: 90 },
    objectName: nombre });
}

function linea(slide, x1, y1, x2, y2, opc = {}) {
  const x = Math.min(x1, x2), y = Math.min(y1, y2);
  slide.addShape("line", { x, y, w: Math.abs(x2 - x1), h: Math.abs(y2 - y1), flipH: x2 < x1, flipV: y2 < y1,
    line: { color: opc.color || HEX.tenue, width: opc.grosor || 1.75, dashType: opc.guiones ? "dash" : "solid",
      endArrowType: opc.flecha ? "triangle" : undefined }, objectName: opc.nombre });
}

module.exports = { crear, icono, chip, cabecera, tarjeta, linea, THEME, HEX, MONO, SERIF };
