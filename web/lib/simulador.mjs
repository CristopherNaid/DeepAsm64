// =====================================================================
// DeepAsm 64 :: Simulador de x86-64 para la prueba de escritorio
// Ejecuta un subconjunto de NASM (sintaxis Intel) instrucción por instrucción
// y registra la memoria (.data y .bss) y cada valor que toman los registros.
// Lo usan la página web (vista previa) y el servidor puente (PDF en LaTeX).
// =====================================================================

export const DIR_DATA = 0x403010;
export const DIR_BSS = 0x407030;
export const REGISTROS_HOJA = ["RAX", "RBX", "RCX", "RDX", "R8", "R9", "R10", "R11", "R12", "R13", "R14", "R15"];
// orden de las columnas en la hoja: primero los de la hoja modelo, luego los demás si se usan
export const ORDEN_REGISTROS = ["RAX", "RBX", "RCX", "RDX", "RSI", "RDI", "RBP", "RSP", "R8", "R9", "R10", "R11", "R12", "R13", "R14", "R15",
  ...Array.from({ length: 16 }, (_, i) => `XMM${i}`)];

// ---------- números reales de 32 bits (IEEE 754) ----------
const VISTA = new DataView(new ArrayBuffer(8));
export function realDeBits(bits32) { VISTA.setUint32(0, Number(BigInt.asUintN(32, BigInt(bits32)))); return VISTA.getFloat32(0); }
export function bitsDeReal(valor) { VISTA.setFloat32(0, valor); return BigInt(VISTA.getUint32(0)); }
export function textoReal(valor) {
  if (!Number.isFinite(valor)) return String(valor);
  if (valor === 0) return Object.is(valor, -0) ? "-0" : "0";
  const t = Math.abs(valor) >= 1e6 || Math.abs(valor) < 1e-4 ? valor.toExponential(4) : String(Number(valor.toPrecision(7)));
  return t;
}
const MAX_PASOS = 20000;
const PILA_INICIAL = 0x7ffffffde000n;

const M64 = (1n << 64n) - 1n;
const mascara = (bits) => (1n << BigInt(bits)) - 1n;

// ---------- tabla de registros: nombre -> {base, bits, desplazamiento} ----------
const REG = {};
(() => {
  const clasicos = [
    ["rax", "eax", "ax", "al", "ah"], ["rbx", "ebx", "bx", "bl", "bh"],
    ["rcx", "ecx", "cx", "cl", "ch"], ["rdx", "edx", "dx", "dl", "dh"],
  ];
  for (const [r64, r32, r16, r8, r8h] of clasicos) {
    const base = r64.toUpperCase();
    REG[r64] = { base, bits: 64, desp: 0 };
    REG[r32] = { base, bits: 32, desp: 0 };
    REG[r16] = { base, bits: 16, desp: 0 };
    REG[r8] = { base, bits: 8, desp: 0 };
    REG[r8h] = { base, bits: 8, desp: 8 };
  }
  for (const [r64, r32, r16, r8] of [["rsi", "esi", "si", "sil"], ["rdi", "edi", "di", "dil"],
    ["rbp", "ebp", "bp", "bpl"], ["rsp", "esp", "sp", "spl"]]) {
    const base = r64.toUpperCase();
    REG[r64] = { base, bits: 64, desp: 0 };
    REG[r32] = { base, bits: 32, desp: 0 };
    REG[r16] = { base, bits: 16, desp: 0 };
    REG[r8] = { base, bits: 8, desp: 0 };
  }
  for (let i = 8; i <= 15; i++) {
    const base = `R${i}`;
    REG[`r${i}`] = { base, bits: 64, desp: 0 };
    REG[`r${i}d`] = { base, bits: 32, desp: 0 };
    REG[`r${i}w`] = { base, bits: 16, desp: 0 };
    REG[`r${i}b`] = { base, bits: 8, desp: 0 };
  }
})();

const TAMANOS = { byte: 8, word: 16, dword: 32, qword: 64 };
const DIRECTIVAS_DATO = { db: 1, dw: 2, dd: 4, dq: 8 };
const DIRECTIVAS_RES = { resb: 1, resw: 2, resd: 4, resq: 8 };

export class ErrorEnsamblador extends Error {
  constructor(mensaje, linea) {
    super(linea ? `Línea ${linea}: ${mensaje}` : mensaje);
    this.linea = linea;
  }
}

export const hex = (valor, digitos) => BigInt.asUintN(digitos * 4, BigInt(valor)).toString(16).toUpperCase().padStart(digitos, "0");

// ---------- utilidades de texto ----------
function quitarComentario(linea) {
  let comilla = null;
  for (let i = 0; i < linea.length; i++) {
    const c = linea[i];
    if (comilla) { if (c === comilla) comilla = null; continue; }
    if (c === "'" || c === '"' || c === "`") comilla = c;
    else if (c === ";") return linea.slice(0, i);
  }
  return linea;
}

function separarComas(texto) {
  const partes = [];
  let actual = "", comilla = null, corchetes = 0;
  for (const c of texto) {
    if (comilla) { actual += c; if (c === comilla) comilla = null; continue; }
    if (c === "'" || c === '"' || c === "`") { comilla = c; actual += c; continue; }
    if (c === "[") corchetes++;
    if (c === "]") corchetes--;
    if (c === "," && corchetes === 0) { partes.push(actual.trim()); actual = ""; continue; }
    actual += c;
  }
  if (actual.trim()) partes.push(actual.trim());
  return partes;
}

// ---------- números ----------
function leerNumero(texto) {
  let t = texto.trim().toLowerCase().replace(/_/g, "");
  let signo = 1n;
  if (t.startsWith("-")) { signo = -1n; t = t.slice(1).trim(); }
  else if (t.startsWith("+")) t = t.slice(1).trim();
  if (/^'.'$/.test(t) || /^".?"$/.test(t)) return signo * BigInt(texto.trim().replace(/^[-+]/, "").charCodeAt(1));
  if (/^0x[0-9a-f]+$/.test(t)) return signo * BigInt(t);
  if (/^[0-9][0-9a-f]*h$/.test(t)) return signo * BigInt("0x" + t.slice(0, -1));
  if (/^0b[01]+$/.test(t)) return signo * BigInt(t);
  if (/^[01]+b$/.test(t)) return signo * BigInt("0b" + t.slice(0, -1));
  if (/^0o[0-7]+$/.test(t)) return signo * BigInt(t);
  if (/^[0-7]+[qo]$/.test(t)) return signo * BigInt("0o" + t.slice(0, -1));
  if (/^[0-9]+d?$/.test(t)) return signo * BigInt(t.replace(/d$/, ""));
  return null;
}

function bitsFlotante(texto, bytes) {
  const n = Number(texto);
  const vista = new DataView(new ArrayBuffer(8));
  if (bytes === 4) { vista.setFloat32(0, n); return BigInt(vista.getUint32(0)); }
  vista.setFloat64(0, n);
  return vista.getBigUint64(0);
}

// =====================================================================
// ENSAMBLADO: lee .data, .bss y .text
// =====================================================================
export function ensamblar(codigo, opciones = {}) {
  const dirData = opciones.dirData ?? DIR_DATA;
  const dirBss = opciones.dirBss ?? DIR_BSS;
  const lineas = codigo.replace(/\r/g, "").split("\n");
  const simbolos = {};          // nombre -> {dir, tam, seccion}
  const constantes = {};        // equ
  const datos = [];             // {dir, byte, variable, inicio}
  const reservas = [];          // {dir, variable, inicio}
  const instrucciones = [];
  const etiquetas = {};
  const avisos = [];
  let seccion = "text";
  let pData = dirData, pBss = dirBss;
  let ultimaEtiqueta = null;

  const evaluarExpr = (texto, nLinea) => {
    const limpio = texto.trim();
    if (limpio.includes("$")) {
      const m = limpio.match(/^\$\s*-\s*([A-Za-z_.][\w.]*)$/);
      if (m && simbolos[m[1]]) return BigInt(pData - simbolos[m[1]].dir);
      throw new ErrorEnsamblador(`no se entiende la expresión «${texto}»`, nLinea);
    }
    const n = leerNumero(limpio);
    if (n !== null) return n;
    if (constantes[limpio] !== undefined) return constantes[limpio];
    const partes = limpio.split(/([+\-*])/).map((p) => p.trim()).filter(Boolean);
    if (partes.length > 1) {
      let acc = evaluarExpr(partes[0], nLinea);
      for (let i = 1; i < partes.length; i += 2) {
        const v = evaluarExpr(partes[i + 1], nLinea);
        acc = partes[i] === "+" ? acc + v : partes[i] === "-" ? acc - v : acc * v;
      }
      return acc;
    }
    throw new ErrorEnsamblador(`valor desconocido «${texto}»`, nLinea);
  };

  lineas.forEach((original, idx) => {
    const nLinea = idx + 1;
    let linea = quitarComentario(original).trim();
    if (!linea) return;
    const sec = linea.match(/^(section|segment)\s+\.?(\w+)/i);
    if (sec) { seccion = sec[2].toLowerCase(); return; }
    if (/^(global|extern|bits|default|cpu|org)\b/i.test(linea)) return;

    // equ
    const equ = linea.match(/^([A-Za-z_.][\w.]*)\s*:?\s+equ\s+(.+)$/i);
    if (equ) { constantes[equ[1]] = evaluarExpr(equ[2], nLinea); return; }

    if (seccion === "data" || seccion === "rodata") {
      const m = linea.match(/^(?:([A-Za-z_.][\w.]*)\s*:?\s+)?(?:times\s+(\S+)\s+)?(db|dw|dd|dq)\s+(.+)$/i);
      if (!m) throw new ErrorEnsamblador(`declaración de dato no válida: «${linea}»`, nLinea);
      const [, nombre, veces, directiva, resto] = m;
      const bytes = DIRECTIVAS_DATO[directiva.toLowerCase()];
      if (nombre) { simbolos[nombre] = { dir: pData, tam: bytes, seccion: "data" }; ultimaEtiqueta = nombre; }
      const repetir = veces ? Number(evaluarExpr(veces, nLinea)) : 1;
      let primero = true;
      for (let r = 0; r < repetir; r++) {
        for (const elemento of separarComas(resto)) {
          const valores = [];
          const cadena = elemento.match(/^(['"`])(.*)\1$/);
          if (cadena && (cadena[2].length !== 1 || bytes === 1)) {
            for (const ch of cadena[2]) valores.push(BigInt(ch.charCodeAt(0)));
            if (bytes > 1) while (valores.length % bytes) valores.push(0n);
            for (const v of valores) {
              datos.push({ dir: pData, byte: Number(v & 0xffn), variable: primero && nombre ? nombre : "", linea: nLinea });
              pData += 1; primero = false;
            }
            continue;
          }
          let valor;
          if (/^[-+]?\d*\.\d+(e[-+]?\d+)?$/i.test(elemento) && bytes >= 4) valor = bitsFlotante(elemento, bytes);
          else if (simbolos[elemento]) valor = BigInt(simbolos[elemento].dir);
          else {
            valor = evaluarExpr(elemento, nLinea);
            const limite = 1n << BigInt(bytes * 8);
            if (valor >= limite || valor < -(limite >> 1n)) {
              avisos.push(`Línea ${nLinea}: «${elemento}» no cabe en ${bytes} byte(s); se guardan solo los ${bytes * 8} bits bajos (NASM da una advertencia).`);
            }
          }
          valor = BigInt.asUintN(bytes * 8, valor);
          for (let b = 0; b < bytes; b++) {
            datos.push({ dir: pData, byte: Number((valor >> BigInt(8 * b)) & 0xffn), variable: primero && nombre ? nombre : "", linea: nLinea });
            pData += 1; primero = false;
          }
        }
      }
      return;
    }

    if (seccion === "bss") {
      const m = linea.match(/^([A-Za-z_.][\w.]*)\s*:?\s+(resb|resw|resd|resq)\s+(.+)$/i);
      if (!m) throw new ErrorEnsamblador(`reserva no válida: «${linea}»`, nLinea);
      const tam = DIRECTIVAS_RES[m[2].toLowerCase()];
      const cantidad = Number(evaluarExpr(m[3], nLinea));
      simbolos[m[1]] = { dir: pBss, tam, seccion: "bss" };
      for (let i = 0; i < tam * cantidad; i++) {
        reservas.push({ dir: pBss, variable: i === 0 ? m[1] : "", linea: nLinea });
        pBss += 1;
      }
      return;
    }

    // ---------- sección .text ----------
    let resto = linea;
    const et = resto.match(/^([A-Za-z_.][\w.]*):\s*(.*)$/);
    if (et) {
      etiquetas[et[1]] = instrucciones.length;
      resto = et[2].trim();
      if (!resto) return;
    }
    const partes = resto.match(/^(\w+)\s*(.*)$/);
    if (!partes) throw new ErrorEnsamblador(`instrucción no válida: «${resto}»`, nLinea);
    instrucciones.push({ op: partes[1].toLowerCase(), args: separarComas(partes[2]), texto: resto.replace(/\s+/g, " "), linea: nLinea });
  });

  if (!instrucciones.length) throw new ErrorEnsamblador("no hay instrucciones en la sección .text");
  return { simbolos, constantes, datos, reservas, instrucciones, etiquetas, dirData, dirBss, codigo, avisos };
}

// =====================================================================
// EJECUCIÓN
// =====================================================================
export function ejecutar(codigo, opciones = {}) {
  const prog = ensamblar(codigo, opciones);
  const { simbolos, constantes, instrucciones, etiquetas } = prog;
  const memoria = new Map();
  const escritas = new Set();
  for (const d of prog.datos) memoria.set(d.dir, d.byte);
  for (const r of prog.reservas) memoria.set(r.dir, 0);

  const regs = {};
  for (const r of ["RAX", "RBX", "RCX", "RDX", "RSI", "RDI", "RBP", "RSP", "R8", "R9", "R10", "R11", "R12", "R13", "R14", "R15"]) regs[r] = 0n;
  regs.RSP = PILA_INICIAL;
  const flags = { ZF: 0, SF: 0, CF: 0, OF: 0 };
  const xmm = Array(16).fill(0n);          // 128 bits cada uno
  const M32 = 0xffffffffn, M128 = (1n << 128n) - 1n;
  const traza = Object.fromEntries(ORDEN_REGISTROS.map((r) => [r, []]));
  const pasos = [];
  const avisos = new Set(prog.avisos);
  const pila = [];

  // ---------- operandos ----------
  const esRegistro = (t) => REG[t.toLowerCase()] !== undefined;
  const parseMemoria = (texto, linea) => {
    let t = texto.trim().toLowerCase();
    let bits = null;
    const pref = t.match(/^(byte|word|dword|qword)\s*(ptr\s*)?/);
    if (pref) { bits = TAMANOS[pref[1]]; t = t.slice(pref[0].length).trim(); }
    const m = texto.trim().match(/\[(.*)\]/);
    if (!m) return null;
    const expr = m[1].replace(/\brel\b/i, "").trim();
    let dir = 0n, simbolo = null;
    const terminos = expr.replace(/\s+/g, "").replace(/-/g, "+-").split("+").filter(Boolean);
    for (let term of terminos) {
      let signo = 1n;
      if (term.startsWith("-")) { signo = -1n; term = term.slice(1); }
      const esc = term.match(/^(\w+)\*(\d+)$/) || term.match(/^(\d+)\*(\w+)$/);
      if (esc) {
        const [regT, escala] = esRegistro(esc[1]) ? [esc[1], esc[2]] : [esc[2], esc[1]];
        dir += signo * leerRegistro(regT) * BigInt(escala);
      } else if (esRegistro(term)) dir += signo * leerRegistro(term);
      else if (simbolos[texto.match(new RegExp(term, "i"))?.[0] ?? term] || simbolos[term]) {
        const nombre = Object.keys(simbolos).find((k) => k.toLowerCase() === term.toLowerCase());
        dir += signo * BigInt(simbolos[nombre].dir); simbolo = simbolo ?? nombre;
      } else {
        const nombreConst = Object.keys(constantes).find((k) => k.toLowerCase() === term.toLowerCase());
        if (nombreConst) dir += signo * constantes[nombreConst];
        else {
          const n = leerNumero(term);
          if (n === null) throw new ErrorEnsamblador(`no se reconoce «${term}» dentro de la dirección`, linea);
          dir += signo * n;
        }
      }
    }
    return { tipo: "mem", dir: Number(BigInt.asUintN(64, dir)), bits, simbolo };
  };

  const operando = (texto, linea) => {
    const t = texto.trim();
    const sinPref = t.replace(/^(byte|word|dword|qword)\s*(ptr\s*)?/i, "").trim();
    if (t.includes("[")) return parseMemoria(t, linea);
    const rx = sinPref.match(/^xmm(\d{1,2})$/i);
    if (rx && Number(rx[1]) < 16) return { tipo: "xmm", n: Number(rx[1]) };
    if (esRegistro(sinPref)) return { tipo: "reg", ...REG[sinPref.toLowerCase()], nombre: sinPref.toLowerCase() };
    const nombreSim = Object.keys(simbolos).find((k) => k === sinPref);
    if (nombreSim) return { tipo: "imm", valor: BigInt(simbolos[nombreSim].dir) };
    if (constantes[sinPref] !== undefined) return { tipo: "imm", valor: constantes[sinPref] };
    if (/^[-+]?\d*\.\d+$/.test(sinPref)) return { tipo: "imm", valor: bitsFlotante(sinPref, 8) };
    const n = leerNumero(sinPref);
    if (n !== null) return { tipo: "imm", valor: n };
    throw new ErrorEnsamblador(`operando no reconocido «${texto}»`, linea);
  };

  function leerRegistro(nombre) {
    const r = REG[nombre.toLowerCase()];
    return (regs[r.base] >> BigInt(r.desp)) & mascara(r.bits);
  }

  const leerMem = (dir, bits) => {
    let v = 0n;
    for (let b = 0; b < bits / 8; b++) {
      if (!memoria.has(dir + b)) avisos.add(`Se leyó la dirección 0x${hex(dir + b, 16)}, que no está en .data ni en .bss.`);
      v |= BigInt(memoria.get(dir + b) ?? 0) << BigInt(8 * b);
    }
    return v;
  };
  const escribirMem = (dir, bits, valor) => {
    for (let b = 0; b < bits / 8; b++) {
      memoria.set(dir + b, Number((valor >> BigInt(8 * b)) & 0xffn));
      escritas.add(dir + b);
    }
  };

  const tamDe = (op, otro, linea) => {
    if (op.tipo === "reg") return op.bits;
    if (op.tipo === "mem" && op.bits) return op.bits;
    if (otro?.tipo === "reg") return otro.bits;
    if (op.tipo === "mem" && op.simbolo) return simbolos[op.simbolo].tam * 8;
    if (op.tipo === "mem") throw new ErrorEnsamblador("indica el tamaño (byte, word, dword o qword) del operando de memoria", linea);
    return 64;
  };

  const leer = (op, bits) => {
    if (op.tipo === "imm") return BigInt.asUintN(bits, op.valor);
    if (op.tipo === "reg") return leerRegistro(op.nombre);
    return leerMem(op.dir, bits);
  };

  const cambiados = new Set();
  const escribir = (op, bits, valor, linea) => {
    valor = BigInt.asUintN(bits, valor);
    if (op.tipo === "imm") throw new ErrorEnsamblador("no se puede escribir en un valor inmediato", linea);
    if (op.tipo === "mem") { escribirMem(op.dir, bits, valor); return; }
    const r = REG[op.nombre];
    if (r.bits === 32) regs[r.base] = valor;                       // escribir 32 bits pone en cero la parte alta
    else if (r.bits === 64) regs[r.base] = valor;
    else {
      const m = mascara(r.bits) << BigInt(r.desp);
      regs[r.base] = (regs[r.base] & ~m & M64) | (valor << BigInt(r.desp));
    }
    cambiados.add(r.base);
  };

  const signo = (v, bits) => BigInt.asIntN(bits, v);
  const banderasLogicas = (res, bits) => {
    flags.ZF = res === 0n ? 1 : 0;
    flags.SF = Number((res >> BigInt(bits - 1)) & 1n);
    flags.CF = 0; flags.OF = 0;
  };
  const sumar = (a, b, bits, restar = false) => {
    const bb = restar ? BigInt.asUintN(bits, -b) : b;
    const crudo = a + (restar ? BigInt.asUintN(bits, (~b) & mascara(bits)) + 1n : b);
    const res = BigInt.asUintN(bits, restar ? a - b : a + b);
    flags.ZF = res === 0n ? 1 : 0;
    flags.SF = Number((res >> BigInt(bits - 1)) & 1n);
    flags.CF = restar ? (a < b ? 1 : 0) : (a + b > mascara(bits) ? 1 : 0);
    const sa = signo(a, bits), sb = signo(restar ? -signo(b, bits) : b, bits), sr = signo(res, bits);
    flags.OF = restar
      ? ((sa < 0n) !== (signo(b, bits) < 0n) && (sr < 0n) !== (sa < 0n) ? 1 : 0)
      : ((sa < 0n) === (sb < 0n) && (sr < 0n) !== (sa < 0n) ? 1 : 0);
    void bb; void crudo;
    return res;
  };

  const condiciones = {
    je: () => flags.ZF === 1, jz: () => flags.ZF === 1,
    jne: () => flags.ZF === 0, jnz: () => flags.ZF === 0,
    jg: () => flags.ZF === 0 && flags.SF === flags.OF, jnle: () => flags.ZF === 0 && flags.SF === flags.OF,
    jge: () => flags.SF === flags.OF, jnl: () => flags.SF === flags.OF,
    jl: () => flags.SF !== flags.OF, jnge: () => flags.SF !== flags.OF,
    jle: () => flags.ZF === 1 || flags.SF !== flags.OF, jng: () => flags.ZF === 1 || flags.SF !== flags.OF,
    ja: () => flags.CF === 0 && flags.ZF === 0, jnbe: () => flags.CF === 0 && flags.ZF === 0,
    jae: () => flags.CF === 0, jnb: () => flags.CF === 0, jnc: () => flags.CF === 0,
    jb: () => flags.CF === 1, jnae: () => flags.CF === 1, jc: () => flags.CF === 1,
    jbe: () => flags.CF === 1 || flags.ZF === 1, jna: () => flags.CF === 1 || flags.ZF === 1,
    js: () => flags.SF === 1, jns: () => flags.SF === 0, jo: () => flags.OF === 1, jno: () => flags.OF === 0,
  };

  const destino = (nombre, linea) => {
    const n = nombre.trim();
    if (etiquetas[n] === undefined) throw new ErrorEnsamblador(`la etiqueta «${n}» no existe`, linea);
    return etiquetas[n];
  };

  let pc = etiquetas._start ?? etiquetas.main ?? 0;
  let terminado = false;
  let n = 0;

  while (!terminado && pc < instrucciones.length) {
    if (++n > MAX_PASOS) throw new ErrorEnsamblador(`se superaron ${MAX_PASOS} pasos; revisa si hay un bucle infinito`);
    const ins = instrucciones[pc];
    const { op, args, linea } = ins;
    const memAntes = new Map([...escritas].map((d) => [d, memoria.get(d)]));
    const escritasAntes = new Set(escritas);
    cambiados.clear();
    let siguiente = pc + 1;
    const esSalto = op === "jmp" || op === "loop" || op === "call" || condiciones[op] !== undefined;
    const A = !esSalto && args[0] !== undefined ? operando(args[0], linea) : null;
    const B = args[1] !== undefined ? operando(args[1], linea) : null;
    const C = args[2] !== undefined ? operando(args[2], linea) : null;

    switch (op) {
      case "mov": {
        const bits = tamDe(A, B, linea);
        if (B.tipo === "reg" && A.tipo === "reg" && A.bits !== B.bits) throw new ErrorEnsamblador("los registros deben ser del mismo tamaño", linea);
        escribir(A, bits, leer(B, B.tipo === "reg" ? B.bits : bits), linea);
        break;
      }
      case "movzx": case "movsx": case "movsxd": {
        const bitsO = B.tipo === "reg" ? B.bits : tamDe(B, null, linea);
        let v = leer(B, bitsO);
        if (op !== "movzx") v = BigInt.asUintN(A.bits, signo(v, bitsO));
        escribir(A, A.bits, v, linea);
        break;
      }
      case "lea": escribir(A, A.bits, BigInt(B.dir), linea); break;
      case "xchg": {
        const bits = tamDe(A, B, linea);
        const va = leer(A, bits), vb = leer(B, bits);
        escribir(A, bits, vb, linea); escribir(B, bits, va, linea);
        break;
      }
      case "add": case "sub": case "cmp": case "adc": case "sbb": {
        const bits = tamDe(A, B, linea);
        const a = leer(A, bits);
        let b = B.tipo === "imm" ? BigInt.asUintN(bits, B.valor) : leer(B, bits);
        if (op === "adc" || op === "sbb") b += BigInt(flags.CF);
        const res = sumar(a, BigInt.asUintN(bits, b), bits, op !== "add" && op !== "adc");
        if (op !== "cmp") escribir(A, bits, res, linea);
        break;
      }
      case "inc": case "dec": {
        const bits = tamDe(A, null, linea);
        const cf = flags.CF;
        const res = sumar(leer(A, bits), 1n, bits, op === "dec");
        flags.CF = cf;
        escribir(A, bits, res, linea);
        break;
      }
      case "neg": {
        const bits = tamDe(A, null, linea);
        const v = leer(A, bits);
        const res = sumar(0n, v, bits, true);
        flags.CF = v === 0n ? 0 : 1;
        escribir(A, bits, res, linea);
        break;
      }
      case "not": { const bits = tamDe(A, null, linea); escribir(A, bits, ~leer(A, bits), linea); break; }
      case "and": case "or": case "xor": case "test": {
        const bits = tamDe(A, B, linea);
        const a = leer(A, bits), b = leer(B, bits);
        const res = op === "and" || op === "test" ? a & b : op === "or" ? a | b : a ^ b;
        banderasLogicas(res, bits);
        if (op !== "test") escribir(A, bits, res, linea);
        break;
      }
      case "shl": case "sal": case "shr": case "sar": case "rol": case "ror": {
        const bits = tamDe(A, null, linea);
        const cuenta = Number(leer(B ?? { tipo: "imm", valor: 1n }, 8) & BigInt(bits === 64 ? 63 : 31));
        let v = leer(A, bits), res = v;
        if (cuenta > 0) {
          if (op === "shl" || op === "sal") { res = v << BigInt(cuenta); flags.CF = Number((v >> BigInt(bits - cuenta)) & 1n); }
          else if (op === "shr") { res = v >> BigInt(cuenta); flags.CF = Number((v >> BigInt(cuenta - 1)) & 1n); }
          else if (op === "sar") { res = BigInt.asUintN(bits, signo(v, bits) >> BigInt(cuenta)); flags.CF = Number((v >> BigInt(cuenta - 1)) & 1n); }
          else if (op === "rol") { const c = BigInt(cuenta % bits); res = ((v << c) | (v >> (BigInt(bits) - c))) & mascara(bits); flags.CF = Number(res & 1n); }
          else { const c = BigInt(cuenta % bits); res = ((v >> c) | (v << (BigInt(bits) - c))) & mascara(bits); flags.CF = Number((res >> BigInt(bits - 1)) & 1n); }
          res = BigInt.asUintN(bits, res);
          if (!op.startsWith("ro")) { flags.ZF = res === 0n ? 1 : 0; flags.SF = Number((res >> BigInt(bits - 1)) & 1n); }
        }
        escribir(A, bits, res, linea);
        break;
      }
      case "mul": case "imul": {
        if (op === "imul" && B) {
          const bits = A.bits;
          const fuente = C ? leer(B, bits) : leer(B, B.tipo === "reg" ? B.bits : bits);
          const otro = C ? C.valor : leer(A, bits);
          const res = signo(fuente, bits) * signo(BigInt.asUintN(bits, otro), bits);
          escribir(A, bits, BigInt.asUintN(bits, res), linea);
          break;
        }
        const bits = tamDe(A, null, linea);
        const acum = { 8: "al", 16: "ax", 32: "eax", 64: "rax" }[bits];
        const a = leerRegistro(acum), b = leer(A, bits);
        const prod = op === "mul" ? a * b : BigInt.asUintN(bits * 2, signo(a, bits) * signo(b, bits));
        if (bits === 8) escribir({ tipo: "reg", ...REG.ax, nombre: "ax" }, 16, prod, linea);
        else {
          const alto = { 16: "dx", 32: "edx", 64: "rdx" }[bits];
          escribir({ tipo: "reg", ...REG[acum], nombre: acum }, bits, prod & mascara(bits), linea);
          escribir({ tipo: "reg", ...REG[alto], nombre: alto }, bits, prod >> BigInt(bits), linea);
        }
        break;
      }
      case "div": case "idiv": {
        const bits = tamDe(A, null, linea);
        const divisor = leer(A, bits);
        if (divisor === 0n) throw new ErrorEnsamblador("división entre cero", linea);
        if (bits === 8) {
          const dividendo = leerRegistro("ax");
          const q = op === "div" ? dividendo / divisor : BigInt.asUintN(8, signo(dividendo, 16) / signo(divisor, 8));
          const r = op === "div" ? dividendo % divisor : BigInt.asUintN(8, signo(dividendo, 16) % signo(divisor, 8));
          escribir({ tipo: "reg", ...REG.al, nombre: "al" }, 8, q, linea);
          escribir({ tipo: "reg", ...REG.ah, nombre: "ah" }, 8, r, linea);
        } else {
          const [acum, alto] = { 16: ["ax", "dx"], 32: ["eax", "edx"], 64: ["rax", "rdx"] }[bits];
          const dividendo = (leerRegistro(alto) << BigInt(bits)) | leerRegistro(acum);
          let q, r;
          if (op === "div") { q = dividendo / divisor; r = dividendo % divisor; }
          else { const d = signo(dividendo, bits * 2), s = signo(divisor, bits); q = d / s; r = d % s; }
          escribir({ tipo: "reg", ...REG[acum], nombre: acum }, bits, q, linea);
          escribir({ tipo: "reg", ...REG[alto], nombre: alto }, bits, r, linea);
        }
        break;
      }
      case "cqo": escribir({ tipo: "reg", ...REG.rdx, nombre: "rdx" }, 64, (regs.RAX >> 63n) ? M64 : 0n, linea); break;
      case "cdq": escribir({ tipo: "reg", ...REG.edx, nombre: "edx" }, 32, ((regs.RAX >> 31n) & 1n) ? mascara(32) : 0n, linea); break;
      case "push": {
        const v = leer(A, 64);
        regs.RSP -= 8n; pila.push(v);
        break;
      }
      case "pop": {
        if (!pila.length) throw new ErrorEnsamblador("la pila está vacía", linea);
        regs.RSP += 8n;
        escribir(A, 64, pila.pop(), linea);
        break;
      }
      case "jmp": siguiente = destino(args[0], linea); break;
      case "loop": {
        const v = BigInt.asUintN(64, regs.RCX - 1n);
        escribir({ tipo: "reg", ...REG.rcx, nombre: "rcx" }, 64, v, linea);
        if (v !== 0n) siguiente = destino(args[0], linea);
        break;
      }
      case "call": {
        const nombre = args[0].trim();
        if (etiquetas[nombre] === undefined) { avisos.add(`call ${nombre}: es una función externa, se saltó en la simulación.`); break; }
        pila.push(BigInt(pc + 1)); regs.RSP -= 8n; siguiente = etiquetas[nombre]; break;
      }
      case "ret": {
        if (!pila.length) { terminado = true; break; }
        regs.RSP += 8n; siguiente = Number(pila.pop());
        break;
      }
      case "syscall": {
        if (regs.RAX === 60n || regs.RAX === 231n) terminado = true;
        else avisos.add(`syscall con RAX = ${regs.RAX} se ignoró en la simulación.`);
        break;
      }
      case "int": if (leer(A, 8) === 0x80n && regs.RAX === 1n) terminado = true; break;
      case "nop": break;
      case "hlt": terminado = true; break;
      // ---------------- SSE: reales de 32 bits en registros XMM ----------------
      case "movss": {
        if (A.tipo === "xmm" && B.tipo === "mem") xmm[A.n] = leerMem(B.dir, 32);           // carga: limpia los bits altos
        else if (A.tipo === "xmm" && B.tipo === "xmm") xmm[A.n] = (xmm[A.n] & ~M32 & M128) | (xmm[B.n] & M32);
        else if (A.tipo === "mem" && B.tipo === "xmm") escribirMem(A.dir, 32, xmm[B.n] & M32);
        else throw new ErrorEnsamblador("movss usa un registro XMM y memoria u otro XMM", linea);
        if (A.tipo === "xmm") cambiados.add(`XMM${A.n}`);
        break;
      }
      case "movd": {
        if (A.tipo === "xmm") { xmm[A.n] = leer(B, 32) & M32; cambiados.add(`XMM${A.n}`); }
        else if (B.tipo === "xmm") escribir(A, A.tipo === "reg" ? 32 : 32, xmm[B.n] & M32, linea);
        else throw new ErrorEnsamblador("movd necesita un registro XMM", linea);
        break;
      }
      case "addss": case "subss": case "mulss": case "divss": case "minss": case "maxss": case "sqrtss": {
        if (A.tipo !== "xmm") throw new ErrorEnsamblador(`${op} guarda el resultado en un registro XMM`, linea);
        const a = realDeBits(xmm[A.n] & M32);
        const b = realDeBits(B.tipo === "xmm" ? xmm[B.n] & M32 : leerMem(B.dir, 32));
        const r = op === "addss" ? a + b : op === "subss" ? a - b : op === "mulss" ? a * b : op === "divss" ? a / b
          : op === "minss" ? (a < b ? a : b) : op === "maxss" ? (a > b ? a : b) : Math.sqrt(b);
        xmm[A.n] = (xmm[A.n] & ~M32 & M128) | bitsDeReal(Math.fround(r));
        cambiados.add(`XMM${A.n}`);
        break;
      }
      case "xorps": case "pxor": case "andps": case "orps": case "andnps": {
        if (A.tipo !== "xmm" || B.tipo !== "xmm") throw new ErrorEnsamblador(`${op} usa dos registros XMM`, linea);
        const a = xmm[A.n], b = xmm[B.n];
        xmm[A.n] = (op === "andps" ? a & b : op === "orps" ? a | b : op === "andnps" ? ~a & b : a ^ b) & M128;
        cambiados.add(`XMM${A.n}`);
        break;
      }
      case "comiss": case "ucomiss": {
        const a = realDeBits(xmm[A.n] & M32);
        const b = realDeBits(B.tipo === "xmm" ? xmm[B.n] & M32 : leerMem(B.dir, 32));
        if (Number.isNaN(a) || Number.isNaN(b)) { flags.ZF = 1; flags.CF = 1; }
        else { flags.ZF = a === b ? 1 : 0; flags.CF = a < b ? 1 : 0; }
        flags.SF = 0; flags.OF = 0;
        break;
      }
      case "cvtsi2ss": {
        const bits = B.tipo === "reg" ? B.bits : (B.bits || 32);
        const entero = Number(BigInt.asIntN(bits, leer(B, bits)));
        xmm[A.n] = (xmm[A.n] & ~M32 & M128) | bitsDeReal(Math.fround(entero));
        cambiados.add(`XMM${A.n}`);
        break;
      }
      case "cvttss2si": case "cvtss2si": {
        const v = realDeBits(B.tipo === "xmm" ? xmm[B.n] & M32 : leerMem(B.dir, 32));
        let e = op === "cvttss2si" ? Math.trunc(v) : Math.round(v);
        if (op === "cvtss2si" && Math.abs(v % 1) === 0.5) e = 2 * Math.round(v / 2);  // redondeo al par
        escribir(A, A.bits, BigInt(e), linea);
        break;
      }
      default:
        if (condiciones[op]) { if (condiciones[op]()) siguiente = destino(args[0], linea); break; }
        throw new ErrorEnsamblador(`la instrucción «${op}» no está soportada por el simulador`, linea);
    }

    // ---------- registrar el paso ----------
    const cambios = [];
    for (const base of cambiados) {
      if (base.startsWith("XMM")) {
        const bajo = xmm[Number(base.slice(3))] & M32;
        const decimal = textoReal(realDeBits(bajo));
        cambios.push(`${base} = ${hex(bajo, 8)} (${decimal})`);
        traza[base].push({ paso: n, valor: hex(bajo, 8), decimal });
        continue;
      }
      cambios.push(`${base} = ${hex(regs[base], 16)}`);
      if (traza[base]) traza[base].push({ paso: n, valor: hex(regs[base], 16) });
      else avisos.add(`${base} cambió, pero no está en la hoja de registros.`);
    }
    for (const d of escritas) {
      if (!escritasAntes.has(d) || memAntes.get(d) !== memoria.get(d)) cambios.push(`[0x${hex(d, 6)}] = ${hex(memoria.get(d), 2)}`);
    }
    pasos.push({ n, linea, texto: ins.texto, cambios, flags: { ...flags } });
    pc = siguiente;
  }

  const filasData = prog.datos.map((d) => ({
    variable: d.variable, dir: d.dir, inicial: d.byte, final: memoria.get(d.dir), modificado: memoria.get(d.dir) !== d.byte,
  }));
  const filasBss = prog.reservas.map((r) => ({
    variable: r.variable, dir: r.dir, final: escritas.has(r.dir) ? memoria.get(r.dir) : null,
  }));
  return {
    pasos, traza, filasData, filasBss, avisos: [...avisos], flags: { ...flags },
    registros: Object.fromEntries(Object.entries(regs).map(([k, v]) => [k, hex(v, 16)])),
    dirData: prog.dirData, dirBss: prog.dirBss, codigo, simbolos,
  };
}

// =====================================================================
// GENERACIÓN DEL DOCUMENTO LaTeX (carátula + memoria + registros)
// =====================================================================
// La hoja se arma solo con lo que existe: las filas son los bytes declarados en
// .data/.bss y las columnas son los registros que el programa realmente modificó.
const MEM_POR_HOJA = 46;      // filas de memoria que caben en una hoja carta
const REG_POR_TABLA = 6;      // columnas de registros por tabla (como la hoja modelo)
const LINEAS_HOJA_REG = 40;   // filas que caben en la hoja horizontal de registros

const escaparLatex = (t = "") => String(t)
  .replace(/\\/g, "\\textbackslash{}").replace(/([&%$#_{}])/g, "\\$1")
  .replace(/~/g, "\\textasciitilde{}").replace(/\^/g, "\\textasciicircum{}");

// registros con al menos un valor anotado, en el orden de la hoja
export function registrosUsados(res) {
  return ORDEN_REGISTROS.filter((r) => res.traza[r] && res.traza[r].length > 0);
}

// grupos de hasta 6 registros (una tabla por grupo)
export function gruposRegistros(res) {
  const usados = registrosUsados(res);
  const grupos = [];
  for (let i = 0; i < usados.length; i += REG_POR_TABLA) grupos.push(usados.slice(i, i + REG_POR_TABLA));
  return grupos;
}

function celdaDato(inicial, final, escrito) {
  if (escrito && final !== inicial) return `\\tachado{${hex(inicial, 2)}} \\textcolor{rojo}{${hex(final, 2)}}`;
  if (escrito) return `\\textcolor{rojo}{${hex(final, 2)}}`;
  return hex(final, 2);
}

function tablaMemoria(filas, cabecera, roja) {
  const color = (t) => (roja ? `\\textcolor{rojo}{\\textbf{\\footnotesize ${t}}}` : `\\textbf{\\footnotesize ${t}}`);
  const cuerpo = filas.length
    ? filas.map((f) => `\\var{${escaparLatex(f.variable)}} & \\dir{${hex(f.dir, 16)}} & \\dato{${f.dato}} \\\\ \\hline`).join("\n")
    : `\\multicolumn{3}{|c|}{\\footnotesize\\itshape (sin variables)} \\\\ \\hline`;
  return `\\footnotesize\\renewcommand{\\arraystretch}{1.12}
\\begin{tabular}[t]{|p{1.6cm}|>{\\centering\\arraybackslash}p{3.45cm}|>{\\centering\\arraybackslash}p{1.65cm}|}
\\hline
${cabecera.map(color).join(" & ")} \\\\ \\hline
${cuerpo}
\\end{tabular}`;
}

function paginasMemoria(res) {
  const data = res.filasData.map((f) => ({ ...f, dato: celdaDato(f.inicial, f.final, f.modificado) }));
  const bss = res.filasBss.map((f) => ({ ...f, dato: celdaDato(0, f.final ?? 0, f.final !== null) }));
  const hojas = Math.max(1, Math.ceil(data.length / MEM_POR_HOJA), Math.ceil(bss.length / MEM_POR_HOJA));
  const paginas = [];
  for (let h = 0; h < hojas; h++) {
    const d = data.slice(h * MEM_POR_HOJA, (h + 1) * MEM_POR_HOJA);
    const r = bss.slice(h * MEM_POR_HOJA, (h + 1) * MEM_POR_HOJA);
    const izq = h === 0 || d.length ? tablaMemoria(d, ["Variable", "DIRECCION 64 BITS", "[DATO]"], false) : "";
    const der = h === 0 || r.length ? tablaMemoria(r, ["RESERVA", "DIRECCION", "[DATO]"], true) : "";
    paginas.push(`${h > 0 ? "\\newpage\n" : ""}\\noindent
\\begin{minipage}[t]{0.49\\textwidth}\\centering
${izq}
\\end{minipage}\\hfill
\\begin{minipage}[t]{0.49\\textwidth}\\centering
${der}
\\end{minipage}`);
  }
  return paginas.join("\n\n");
}

function tablaRegistros(res, nombres, desde, filas) {
  const columnas = nombres.map(() => "|>{\\centering\\arraybackslash}p{\\anchoreg}").join("") + "|";
  const cab = nombres.map((r) => `\\cellcolor{amarillo}\\textbf{${r}}`).join(" & ");
  const cuerpo = [];
  for (let i = 0; i < filas; i++) {
    cuerpo.push(nombres.map((r) => {
      const e = res.traza[r][desde + i];
      return e ? (e.decimal !== undefined ? `\\valreg{${e.valor}} {\\tiny(${escaparLatex(e.decimal)})}` : `\\valreg{${e.valor}}`) : "";
    }).join(" & ") + " \\\\ \\hline");
  }
  return `{\\footnotesize\\renewcommand{\\arraystretch}{0.92}\\begin{tabular}{${columnas}}\n\\hline\n${cab} \\\\ \\hline\n${cuerpo.join("\n")}\n\\end{tabular}}`;
}

// Reparte las tablas de registros en hojas horizontales sin dejar filas vacías
function paginasRegistros(res) {
  const grupos = gruposRegistros(res);
  if (!grupos.length) {
    return `\\begin{landscape}\n\\thispagestyle{empty}\n\\centering\n{\\itshape El programa no modificó ningún registro.}\n\\end{landscape}`;
  }
  const maxFilas = LINEAS_HOJA_REG - 2;
  const segmentos = [];
  for (const g of grupos) {
    const total = Math.max(1, ...g.map((r) => res.traza[r].length));
    for (let desde = 0; desde < total; desde += maxFilas) {
      segmentos.push({ g, desde, filas: Math.min(maxFilas, total - desde), continua: desde > 0 });
    }
  }
  const hojas = [];
  let actual = [], usadas = 0;
  for (const seg of segmentos) {
    const costo = seg.filas + 2;
    if (actual.length && usadas + costo > LINEAS_HOJA_REG) { hojas.push(actual); actual = []; usadas = 0; }
    actual.push(seg); usadas += costo;
  }
  if (actual.length) hojas.push(actual);
  return hojas.map((segs, i) => `\\begin{landscape}
\\thispagestyle{empty}
\\centering
${hojas.length > 1 ? `{\\small Hoja de registros ${i + 1} de ${hojas.length}}\\\\[2mm]` : ""}
${segs.map((sg) => (sg.continua ? `{\\scriptsize\\itshape (continuación de ${sg.g.join(", ")})}\\\\[1mm]\n` : "") + tablaRegistros(res, sg.g, sg.desde, sg.filas)).join("\n\n\\vspace{4mm}\n")}
\\end{landscape}`).join("\n\n");
}

export function generarLatex(res, meta = {}) {
  const m = {
    titulo: meta.titulo || "Ejercicio de ensamblador x86-64",
    nombre: meta.nombre || "", registro: meta.registro || "", grupo: meta.grupo || "",
    carrera: meta.carrera || "Ing. Sistemas", docente: meta.docente || "MSc. Ing. Valentín Guzmán Flores",
    materia: meta.materia || "Programación Ensamblador",
    fecha: meta.fecha || new Date().toLocaleDateString("es-BO"),
  };
  const pasosTabla = res.pasos.slice(0, 400).map((p) =>
    `${p.n} & ${p.linea} & \\texttt{${escaparLatex(p.texto)}} & {\\scriptsize\\texttt{${escaparLatex(p.cambios.join("; ")) || "--"}}} \\\\ \\hline`).join("\n");

  return String.raw`\documentclass[11pt]{article}
\usepackage[spanish,es-noquoting]{babel}
\usepackage[utf8]{inputenc}
\usepackage[T1]{fontenc}
\usepackage{times}
\usepackage[letterpaper,margin=2.5cm]{geometry}
\newsavebox{\cajatachado}
\newcommand{\tachado}[1]{\leavevmode\sbox{\cajatachado}{#1}\rlap{\rule[0.55ex]{\wd\cajatachado}{0.5pt}}\usebox{\cajatachado}}
\usepackage{graphicx}
\usepackage{tikz}
\usetikzlibrary{calc}
\usepackage{array}
\usepackage[table]{xcolor}
\usepackage{pdflscape}
\usepackage{longtable}
\usepackage{listings}
\definecolor{amarillo}{RGB}{255,255,0}
\definecolor{rojo}{RGB}{200,16,46}
\newlength{\anchoreg}\setlength{\anchoreg}{3.34cm}
\newcommand{\dir}[1]{{\ttfamily\footnotesize #1}}
\newcommand{\dato}[1]{\mbox{\ttfamily\footnotesize #1}}
\newcommand{\var}[1]{{\ttfamily\scriptsize #1}}
\newcommand{\valreg}[1]{{\ttfamily\footnotesize #1}}
\renewcommand{\arraystretch}{1.02}
\setlength{\arrayrulewidth}{0.6pt}
\lstset{basicstyle=\ttfamily\footnotesize, numbers=left, numberstyle=\tiny, frame=single, breaklines=true,
  literate={á}{{\'a}}1 {é}{{\'e}}1 {í}{{\'i}}1 {ó}{{\'o}}1 {ú}{{\'u}}1 {ñ}{{\~n}}1}
\pagestyle{empty}
\begin{document}

% ================= CARÁTULA =================
\begin{titlepage}
\begin{tikzpicture}[remember picture, overlay]
  \coordinate (A) at ($(current page.north west) + (1.5cm,-1.5cm)$);
  \coordinate (B) at ($(current page.south east) + (-1.5cm,1.5cm)$);
  \draw[line width=3pt, color=blue!40!black] (A) rectangle (B);
  \draw[line width=1pt, color=blue!40!black] ($(A) + (0.15cm,-0.15cm)$) rectangle ($(B) + (-0.15cm,0.15cm)$);
  \fill[blue!40!black] (A) circle (3pt);
  \fill[blue!40!black] (B) circle (3pt);
\end{tikzpicture}
\begin{center}
\vspace*{0.4cm}
{\LARGE \textbf{UNIVERSIDAD AUTÓNOMA}}\\[0.2cm]
{\LARGE \textbf{GABRIEL RENÉ MORENO}}\\[0.3cm]
{\Large \textbf{FACULTAD DE INGENIERÍA EN CIENCIAS DE LA}}\\[0.1cm]
{\Large \textbf{COMPUTACIÓN Y TELECOMUNICACIONES}}\\[0.4cm]
\IfFileExists{escudo-ficct.png}{\includegraphics[width=0.24\textwidth]{escudo-ficct.png}}{}\\[0.5cm]
{\Large \textbf{PRUEBA DE ESCRITORIO}}\\[0.25cm]
{\large \textbf{${escaparLatex(m.titulo.toUpperCase())}}}\\[0.6cm]
{\large \textbf{MATERIA:} ${escaparLatex(m.materia)}}\\[0.3cm]
{\large \textbf{DOCENTE:} ${escaparLatex(m.docente)}}\\[0.8cm]
\renewcommand{\arraystretch}{1.3}
\begin{tabular}{l l l l}
\multicolumn{1}{c}{\textbf{Nombre}} & \multicolumn{1}{c}{\textbf{Registro}} & \multicolumn{1}{c}{\textbf{Grupo}} & \multicolumn{1}{c}{\textbf{Carrera}} \\
${escaparLatex(m.nombre)} & ${escaparLatex(m.registro)} & ${escaparLatex(m.grupo)} & ${escaparLatex(m.carrera)} \\
\end{tabular}\\[0.8cm]
{\normalsize Generado automáticamente por DeepAsm 64 a partir de ${res.pasos.length} instrucciones ejecutadas.}
\vfill
\textbf{Santa Cruz de la Sierra -- Bolivia}\\
\textbf{${escaparLatex(m.fecha)}}
\vspace*{0.6cm}
\end{center}
\end{titlepage}

% ================= HOJA 1: MEMORIA =================
${paginasMemoria(res)}

% ================= HOJA 2: REGISTROS =================
${paginasRegistros(res)}

% ================= ANEXO: CÓDIGO Y PASOS =================
\newpage
\section*{Código del ejercicio}
\begin{lstlisting}
${res.codigo.replace(/\\end\{lstlisting\}/g, "")}
\end{lstlisting}

\section*{Ejecución paso a paso}
{\small
\begin{longtable}{|r|r|p{5.3cm}|p{7.6cm}|}
\hline
\textbf{Paso} & \textbf{Línea} & \textbf{Instrucción} & \textbf{Cambios} \\ \hline
\endhead
${pasosTabla}
\end{longtable}}
\noindent Banderas al final: ZF = ${res.flags.ZF}, SF = ${res.flags.SF}, CF = ${res.flags.CF}, OF = ${res.flags.OF}.
${res.avisos.length ? `\\par\\medskip\\noindent\\textbf{Avisos:} ${res.avisos.map(escaparLatex).join(" ")}` : ""}

\end{document}
`;
}

// =====================================================================
// EJERCICIOS DE EJEMPLO (temas de la asignatura)
// =====================================================================
export const EJEMPLOS = [
  {
    id: "deepasm64",
    titulo: "DeepAsm 64: una época de entrenamiento de la neurona",
    codigo: `; =====================================================================
; DeepAsm 64 :: prueba de escritorio de UNA época de la neurona
; Mismo código de motor/nucleo.asm (reiniciar_modelo y entrenar_epoca).
; La parte inicial hace lo mismo que main.asm: convierte m, b y alfa
; de enteros (milésimas / millonésimas) a reales IEEE 754.
; Función objetivo: Y = 2.5*X + 1.0     alfa = 0.01
; =====================================================================
N_DATOS equ 5

section .data
datos_x     dd 0.0, 1.0, 2.0, 3.0, 4.0   ; entradas X (DWORD, IEEE 754)
n_datos_f   dd 5.0
mil_f       dd 1000.0
millon_f    dd 1000000.0

section .bss
peso_w      resd 1                  ; W   (float 32 bits)
sesgo_b     resd 1                  ; B   (float 32 bits)
alfa        resd 1                  ; tasa de aprendizaje
m_obj       resd 1                  ; pendiente de la función objetivo
b_obj       resd 1                  ; intercepto de la función objetivo
mse         resd 1                  ; error cuadrático medio de la época

section .text
global _start
_start:
    mov     rax, 2500               ; m = 2500 milésimas
    cvtsi2ss xmm0, rax
    divss   xmm0, [mil_f]           ; XMM0 = 2.5
    movss   [m_obj], xmm0
    mov     rax, 1000               ; b = 1000 milésimas
    cvtsi2ss xmm0, rax
    divss   xmm0, [mil_f]           ; XMM0 = 1.0
    movss   [b_obj], xmm0
    mov     rax, 10000              ; alfa = 10000 millonésimas
    cvtsi2ss xmm0, rax
    divss   xmm0, [millon_f]        ; XMM0 = 0.01
    movss   [alfa], xmm0
    call    reiniciar_modelo
    call    entrenar_epoca
    mov     rax, 60                 ; sys_exit
    xor     rdi, rdi
    syscall

reiniciar_modelo:
    xorps   xmm1, xmm1              ; XMM1 = 0.0 (XOR consigo mismo)
    movss   [peso_w], xmm1          ; W = 0
    movss   [sesgo_b], xmm1         ; B = 0
    movss   [mse], xmm1
    ret

entrenar_epoca:
    push    rcx
    push    rsi
    movss   xmm1, [peso_w]          ; XMM1 = W
    movss   xmm2, [sesgo_b]         ; XMM2 = B
    movss   xmm4, [alfa]            ; XMM4 = alfa
    xorps   xmm8, xmm8              ; suma de errores al cuadrado = 0
    lea     rsi, [datos_x]
    xor     rcx, rcx                ; índice i = 0
.bucle:
    movss   xmm0, [rsi + rcx*4]     ; XMM0 = X[i]
    movss   xmm5, [m_obj]           ; Y_real = m*X + b
    mulss   xmm5, xmm0
    addss   xmm5, [b_obj]
    movss   xmm3, xmm0              ; FORWARD: Y_pred = X*W + B
    mulss   xmm3, xmm1
    addss   xmm3, xmm2
    movss   xmm6, xmm5              ; ERROR = Y_real - Y_pred
    subss   xmm6, xmm3
    movss   xmm9, xmm6              ; error^2 para el MSE
    mulss   xmm9, xmm6
    addss   xmm8, xmm9
    movss   xmm7, xmm4              ; GRADIENTE
    mulss   xmm7, xmm6              ; XMM7 = alfa * Error
    addss   xmm2, xmm7              ; B = B + alfa*Error
    mulss   xmm7, xmm0              ; XMM7 = alfa * Error * X
    addss   xmm1, xmm7              ; W = W + Delta_W
    inc     rcx
    cmp     rcx, N_DATOS
    jl      .bucle
    movss   [peso_w], xmm1
    movss   [sesgo_b], xmm2
    divss   xmm8, [n_datos_f]
    movss   [mse], xmm8
    pop     rsi
    pop     rcx
    ret`,
  },
  {
    id: "mov-xor",
    titulo: "MOV, XOR y tipos de datos",
    codigo: `section .data
    a   db  25
    b   dw  1234h
    c   dd  -5
    d   dq  0x1122334455667788

section .bss
    r1  resb 1
    r2  resw 1
    r3  resq 1

section .text
global _start
_start:
    xor rax, rax          ; RAX = 0
    mov al, [a]           ; AL = 25
    mov bx, [b]           ; BX = 1234h
    mov ecx, [c]          ; ECX = -5 (complemento a 2)
    mov rdx, [d]
    add al, 10
    mov [r1], al          ; guardar resultado en .bss
    mov [r2], bx
    mov [r3], rdx
    xor rdx, rdx
    mov rax, 60
    xor rdi, rdi
    syscall`,
  },
  {
    id: "suma-arreglo",
    titulo: "Suma de un arreglo con LOOP",
    codigo: `section .data
    lista   db  3, 7, 2, 9, 4
    n       equ 5

section .bss
    total   resb 1
    mayor   resb 1

section .text
global _start
_start:
    xor rax, rax          ; acumulador
    xor rbx, rbx          ; índice
    mov r8b, [lista]      ; mayor = primer elemento
    mov rcx, n
ciclo:
    mov dl, [lista + rbx]
    add al, dl
    cmp dl, r8b
    jbe no_mayor
    mov r8b, dl
no_mayor:
    inc rbx
    loop ciclo
    mov [total], al
    mov [mayor], r8b
    mov rax, 60
    syscall`,
  },
  {
    id: "punto-flotante",
    titulo: "Punto flotante IEEE 754 y desplazamientos",
    codigo: `section .data
    peso    dd  2.5           ; IEEE 754 de 32 bits
    mascara dd  0x7FFFFF

section .bss
    signo   resb 1
    expo    resb 1
    mant    resd 1

section .text
global _start
_start:
    mov eax, [peso]       ; los 32 bits del flotante
    mov ebx, eax
    shr ebx, 31           ; bit de signo
    mov [signo], bl
    mov ecx, eax
    shr ecx, 23
    and ecx, 0FFh         ; exponente con sesgo 127
    mov [expo], cl
    mov edx, eax
    and edx, [mascara]    ; mantisa (23 bits)
    mov [mant], edx
    mov rax, 60
    syscall`,
  },
  {
    id: "mul-div",
    titulo: "MUL, DIV y complemento a 2",
    codigo: `section .data
    x   dw  150
    y   dw  12
    z   db  -20

section .bss
    prod    resd 1
    coc     resw 1
    res     resw 1
    abs_z   resb 1

section .text
global _start
_start:
    xor rax, rax
    xor rdx, rdx
    mov ax, [x]
    mov bx, [y]
    mul bx                ; DX:AX = AX * BX
    mov [prod], ax
    mov [prod + 2], dx
    mov ax, [x]
    xor dx, dx
    div bx                ; AX = cociente, DX = residuo
    mov [coc], ax
    mov [res], dx
    mov r9b, [z]
    neg r9b               ; complemento a 2
    mov [abs_z], r9b
    mov rax, 60
    syscall`,
  },
];
