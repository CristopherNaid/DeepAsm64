"""Filtro JSON de pandoc: marcadores, código con colores como en listings, títulos y enlaces."""
import json, re, html
from xml.sax.saxutils import escape

d = json.load(open("entrada.json"))

# ------------------------------------------------------------ resaltado (igual que preambulo.tex)
K1 = set("section global extern db dw dd dq resb resw resd resq equ times align bits default".split())
K2 = set("""mov movd movss movsd movzx add addss sub subss mul mulss div divss comiss comisd cmp test shr shl sar sal
and andpd or xor xorps xorpd not neg inc dec push pop lea call ret jmp je jne jg jge jl jle ja jae jb jbe jz jnz jns jp
imul cvtsi2ss cvtss2sd cvtsd2si mulsd loop nop syscall int rdtsc""".split())
K3 = set("""rax rbx rcx rdx rsi rdi rsp rbp eax ebx ecx edx esi edi esp ebp ax al cl dl xmm0 xmm1 xmm2 xmm3 xmm4 xmm5 xmm6
xmm7 xmm8 xmm9 r8 r9 r10 r11 r12 r13 r14 r15 r8d r12d r13d r14d""".split())
KJS = set("""const let async await function return if try catch require new true false null create table alter enable policy
on for select insert using to primary key not default generated always as identity index exists row level security""".split())
AZUL, VERDE, ROJO, NARANJA, MORADO = "214AAD", "218042", "BF1A1A", "C76600", "731AA6"

def tokens_asm(linea):
    out, i = [], 0
    while i < len(linea):
        c = linea[i]
        if c == ";":
            out.append((linea[i:], VERDE, False, True)); break
        if c in "\"'":
            j = linea.find(c, i + 1); j = len(linea) - 1 if j < 0 else j
            out.append((linea[i:j + 1], ROJO, False, False)); i = j + 1; continue
        m = re.match(r"[A-Za-z_.$][\w.$]*", linea[i:])
        if m:
            w = m.group(0)
            if w in K1: out.append((w, AZUL, True, False))
            elif w in K2: out.append((w, NARANJA, True, False))
            elif w in K3: out.append((w, MORADO, True, False))
            else: out.append((w, None, False, False))
            i += len(w); continue
        out.append((c, None, False, False)); i += 1
    return out

def tokens_js(linea):
    out, i = [], 0
    while i < len(linea):
        if linea.startswith("//", i) or linea.startswith("--", i):
            out.append((linea[i:], VERDE, False, True)); break
        c = linea[i]
        if c == '"':
            j = linea.find('"', i + 1); j = len(linea) - 1 if j < 0 else j
            out.append((linea[i:j + 1], ROJO, False, False)); i = j + 1; continue
        m = re.match(r"[A-Za-z_][\w]*", linea[i:])
        if m:
            w = m.group(0)
            out.append((w, AZUL, True, False) if w in KJS else (w, None, False, False)); i += len(w); continue
        out.append((c, None, False, False)); i += 1
    return out

def tokens_bash(linea):
    k = linea.find("#")
    if k >= 0: return [(linea[:k], None, False, False), (linea[k:], VERDE, False, True)]
    return [(linea, None, False, False)]

def run(texto, color=None, negrita=False, cursiva=False, tam=20, base_color=None):
    if texto == "": return ""
    rpr = '<w:rFonts w:ascii="Courier New" w:hAnsi="Courier New" w:cs="Courier New"/>'
    if negrita: rpr += "<w:b/>"
    if cursiva: rpr += "<w:i/>"
    col = color or base_color
    if col: rpr += f'<w:color w:val="{col}"/>'
    rpr += f'<w:sz w:val="{tam}"/><w:szCs w:val="{tam}"/>'
    return f'<w:r><w:rPr>{rpr}</w:rPr><w:t xml:space="preserve">{escape(texto)}</w:t></w:r>'

def bloque_codigo(codigo, estilo):
    lineas = codigo.replace("\r", "").split("\n")
    numeros = estilo in ("asm", "js")
    fondo = "000000" if estilo == "consola" else "F9F9FB"
    base = "00B300" if estilo == "consola" else None
    tok = {"asm": tokens_asm, "js": tokens_js, "bash": tokens_bash, "consola": lambda l: [(l, None, False, False)]}[estilo]
    ancho_num, ancho_cod = 440, 9288          # en twips (total 9410 = 16,6 cm)
    borde = '<w:{0} w:val="single" w:sz="4" w:space="0" w:color="B3B3C7"/>'
    filas = []
    nl = len(lineas)
    def unir(k):   # mantener el bloque junto (como LaTeX) si es corto; si es largo, sin viudas/huérfanas
        return nl <= 30 or k < 2 or k >= nl - 3
    for k, l in enumerate(lineas):
        kn = "<w:keepNext/>" if unir(k) else ""
        l = l.replace("\t", "  ")
        rs = "".join(run(t, c, b, i, base_color=base) for t, c, b, i in tok(l)) or run(" ")
        bordes = borde.format("left") + borde.format("right")
        if k == 0: bordes += borde.format("top")
        if k == len(lineas) - 1: bordes += borde.format("bottom")
        mar_sup = 100 if k == 0 else 0
        mar_inf = 100 if k == len(lineas) - 1 else 0
        celda_num = (f'<w:tc><w:tcPr><w:tcW w:w="{ancho_num}" w:type="dxa"/><w:tcBorders><w:top w:val="nil"/><w:left w:val="nil"/><w:bottom w:val="nil"/><w:right w:val="nil"/></w:tcBorders><w:noWrap/>'
                     f'<w:tcMar><w:top w:w="{mar_sup}" w:type="dxa"/><w:bottom w:w="{mar_inf}" w:type="dxa"/><w:right w:w="150" w:type="dxa"/></w:tcMar></w:tcPr>'
                     f'<w:p><w:pPr><w:pStyle w:val="CodigoLinea"/>{kn}<w:jc w:val="right"/></w:pPr>{run(str(k + 1), "A6A6A6", tam=12) if numeros else ""}</w:p></w:tc>')
        celda_cod = (f'<w:tc><w:tcPr><w:tcW w:w="{ancho_cod}" w:type="dxa"/><w:tcBorders>{bordes}</w:tcBorders>'
                     f'<w:shd w:val="clear" w:color="auto" w:fill="{fondo}"/>'
                     f'<w:tcMar><w:top w:w="{mar_sup}" w:type="dxa"/><w:bottom w:w="{mar_inf}" w:type="dxa"/><w:left w:w="100" w:type="dxa"/><w:right w:w="80" w:type="dxa"/></w:tcMar></w:tcPr>'
                     f'<w:p><w:pPr><w:pStyle w:val="CodigoLinea"/>{kn}</w:pPr>{rs}</w:p></w:tc>')
        filas.append(f'<w:tr><w:trPr><w:cantSplit/></w:trPr>{celda_num}{celda_cod}</w:tr>')
    return (f'<w:tbl><w:tblPr><w:tblW w:w="{ancho_num + ancho_cod}" w:type="dxa"/><w:jc w:val="left"/><w:tblInd w:w="-302" w:type="dxa"/>'
            f'<w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="0" w:type="dxa"/><w:right w:w="0" w:type="dxa"/></w:tblCellMar>'
            f'<w:tblLook w:val="0000"/></w:tblPr><w:tblGrid><w:gridCol w:w="{ancho_num}"/><w:gridCol w:w="{ancho_cod}"/></w:tblGrid>'
            + "".join(filas) + "</w:tbl>")

def leyenda_codigo(texto_runs_xml):
    return ('<w:p><w:pPr><w:pStyle w:val="LeyendaCodigo"/></w:pPr>'
            '<w:r><w:t xml:space="preserve">Código </w:t></w:r>'
            '<w:fldSimple w:instr=" SEQ Código \\* ARABIC "><w:r><w:t>1</w:t></w:r></w:fldSimple>'
            '<w:r><w:t xml:space="preserve">: </w:t></w:r>' + texto_runs_xml + '</w:p>')

def raw(x): return {"t": "RawBlock", "c": ["openxml", x]}

def caption_runs(texto):
    # admite \texttt{...} dentro del título del listado
    partes = re.split(r"\\texttt\{([^}]*)\}", texto)
    xml = ""
    for i, p in enumerate(partes):
        p = p.replace("\\_", "_").replace("\\&", "&")
        if not p: continue
        if i % 2: xml += f'<w:r><w:rPr><w:rStyle w:val="VerbatimChar"/></w:rPr><w:t xml:space="preserve">{escape(p)}</w:t></w:r>'
        else: xml += f'<w:r><w:t xml:space="preserve">{escape(p)}</w:t></w:r>'
    return xml

# ------------------------------------------------------------ recorrido
def texto_para(b):
    if b["t"] in ("Para", "Plain") and len(b["c"]) == 1 and b["c"][0]["t"] == "Str" and b["c"][0]["c"].startswith("@@"):
        return b["c"][0]["c"]
    return None

def inline(x):
    """Enlaces \\url en letra monoespaciada; color del bit de signo; marco de imágenes."""
    if isinstance(x, list): return [inline(i) for i in x]
    if not isinstance(x, dict): return x
    t = x.get("t")
    if t == "Link":
        attr, cont, (url, tit) = x["c"]
        if "uri" in attr[1]:
            x["c"][1] = [{"t": "Code", "c": [["", [], []], url]}]
            return x
    if t == "Span":
        kv = dict(x["c"][0][2])
        if kv.get("style") == "color: sgn":
            x["c"][0] = ["", [], [["custom-style", "ColorSigno"]]]
    if t == "Image":
        src = x["c"][2][0]
        if src.startswith("⟦marco⟧"):
            x["c"][2] = [src[len("⟦marco⟧"):], "MARCO"]
    if "c" in x: x["c"] = inline(x["c"])
    return x

def bloques(lst):
    out = []
    for k, b in enumerate(lst):
        m = texto_para(b)
        if m == "@@SALTO@@":
            sig = next((x for x in lst[k + 1:] if True), None)
            sm = texto_para(sig) if sig else None
            if sig is None or (sig["t"] == "Header" and sig["c"][0] == 1) or sm in ("@@SALTO@@", "@@HORIZ_INI@@", "@@HORIZ_FIN@@", "@@ARABIGO@@", "@@LOF@@", "@@LOT@@", "@@LOL@@", "@@TOC@@"):
                continue
            prev = texto_para(out[-1]) if out and out[-1]["t"] in ("Para", "Plain") else None
            out.append(raw('<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="240" w:lineRule="auto"/></w:pPr><w:r><w:br w:type="page"/></w:r></w:p>'))
            continue
        if b["t"] == "CodeBlock":
            (ident, clases, kv), codigo = b["c"]
            kv = dict(kv)
            estilo = {"bashstyle": "bash", "consolestyle": "consola", "jsstyle": "js"}.get(kv.get("style"), "asm")
            out.append(raw(bloque_codigo(codigo, estilo)))
            if "caption" in kv:
                out.append(raw(leyenda_codigo(caption_runs(kv["caption"]))))
            continue
        if b["t"] == "Header":
            nivel, attr, cont = b["c"]
            if "unnumbered" in attr[1]:
                cont.append({"t": "Str", "c": "⟦sn⟧"})
        if b["t"] == "Div":
            b["c"][1] = bloques(b["c"][1])
        if b["t"] == "Figure":
            b["c"][2] = bloques(b["c"][2])
        out.append(inline(b))
    return out

d["blocks"] = bloques(d["blocks"])
json.dump(d, open("filtrado.json", "w"))
print("ok")
