import pathlib
"""Termina el .docx generado por pandoc para que se vea como el PDF de LaTeX.

Carátula con marco, índices, numeración de títulos, leyendas "Figura N:/Cuadro N:/Código N:",
anchos de tablas y de imágenes, encabezado y pie de página, secciones (romano, arábigo y horizontales).
Uso: python3 paso4_post.py base.docx salida.docx [indices.json]
"""
import json, re, sys, zipfile, shutil, pathlib, copy
from lxml import etree
from PIL import Image

W = pathlib.Path(__file__).resolve().parent
DOC = (pathlib.Path(__file__).resolve().parents[2] / "docs" / "documentacion")
ent, sal = sys.argv[1], sys.argv[2]
indices = json.load(open(sys.argv[3])) if len(sys.argv) > 3 else {}
NS = {
    "w": "http://schemas.openxmlformats.org/wordprocessingml/2006/main",
    "r": "http://schemas.openxmlformats.org/officeDocument/2006/relationships",
    "wp": "http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing",
    "a": "http://schemas.openxmlformats.org/drawingml/2006/main",
    "pic": "http://schemas.openxmlformats.org/drawingml/2006/picture",
}
w = lambda t: "{%s}%s" % (NS["w"], t)
DECL = " ".join(f'xmlns:{k}="{v}"' for k, v in NS.items())
CM = 566.929        # twips por cm
EMU = 360000        # EMU por cm

tmp = W / "_post"
shutil.rmtree(tmp, ignore_errors=True)
zipfile.ZipFile(ent).extractall(tmp)
doc_xml = (tmp / "word/document.xml").read_bytes()
raiz = etree.fromstring(doc_xml)
cuerpo = raiz.find("w:body", NS)

def frag(xml):
    """Convierte XML de párrafos/tablas en elementos."""
    envol = etree.fromstring(f"<w:x {DECL}>{xml}</w:x>")
    return list(envol)

ANTES_NUM = ("pStyle", "keepNext", "keepLines", "pageBreakBefore", "framePr", "widowControl")
def poner_num(ppr, el):
    pos = 0
    for k, h in enumerate(ppr):
        if etree.QName(h).localname in ANTES_NUM: pos = k + 1
    ppr.insert(pos, el)

def texto(p):
    return "".join(t.text or "" for t in p.iter(w("t")))

def esc(s):
    return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")

# ---------------------------------------------------------------- relaciones e imágenes nuevas
rels_p = tmp / "word/_rels/document.xml.rels"
rels = rels_p.read_text()
def agregar_rel(rid, tipo, destino):
    global rels
    rels = rels.replace("</Relationships>", f'<Relationship Id="{rid}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/{tipo}" Target="{destino}"/></Relationships>')
(tmp / "word/media").mkdir(exist_ok=True)
shutil.copy(W / "marco/marco.png", tmp / "word/media/marco_caratula.png")
shutil.copy(DOC / "escudo_ficct.png", tmp / "word/media/escudo_caratula.png")
agregar_rel("rIdMarco", "image", "media/marco_caratula.png")
agregar_rel("rIdEscudo", "image", "media/escudo_caratula.png")

# ---------------------------------------------------------------- 1. tamaños de imágenes (como en LaTeX)
imagenes = json.load(open(W / "imagenes.json"))
inlines = list(cuerpo.iter("{%s}inline" % NS["wp"]))
assert len(inlines) == len(imagenes), (len(inlines), len(imagenes))
for il, im in zip(inlines, imagenes):
    cx, cy = int(im["w"] * EMU), int(im["h"] * EMU)
    il.find("wp:extent", NS).set("cx", str(cx)); il.find("wp:extent", NS).set("cy", str(cy))
    ext = il.find(".//a:xfrm/a:ext", NS); ext.set("cx", str(cx)); ext.set("cy", str(cy))
    if im["marco"]:
        ln = il.find(".//pic:spPr/a:ln", NS)
        for h in list(ln): ln.remove(h)
        ln.set("w", "6350")
        ln.append(etree.fromstring(f'<a:solidFill {DECL}><a:srgbClr val="999999"/></a:solidFill>'))
    dp = il.find("wp:docPr", NS); dp.set("title", ""); dp.set("descr", pathlib.Path(im["ruta"]).name)
    il.find(".//pic:cNvPr", NS).set("descr", pathlib.Path(im["ruta"]).name)

# ---------------------------------------------------------------- 2. leyendas numeradas y tablas
tablas_spec = json.load(open(W / "tablas.json"))
cont = {"Figura": 0, "Cuadro": 0, "Código": 0}
def prefijo(cat, p):
    cont[cat] += 1
    xs = frag(f'<w:r><w:t xml:space="preserve">{cat} </w:t></w:r>'
              f'<w:fldSimple w:instr=" SEQ {cat} \\* ARABIC "><w:r><w:t>{cont[cat]}</w:t></w:r></w:fldSimple>'
              f'<w:r><w:t xml:space="preserve">: </w:t></w:r>')
    ppr = p.find("w:pPr", NS)
    pos = list(p).index(ppr) + 1 if ppr is not None else 0
    for k, x in enumerate(xs): p.insert(pos + k, x)

def ancho_texto(celda, tam_base):
    mejor = 0
    for par in celda.iter(w("p")):
        total = 0
        for r in par.iter(w("r")):
            t = "".join(x.text or "" for x in r.iter(w("t")))
            mono = r.find("w:rPr/w:rStyle", NS) is not None and r.find("w:rPr/w:rStyle", NS).get(w("val")) == "VerbatimChar"
            neg = r.find("w:rPr/w:b", NS) is not None
            total += len(t) * (0.60 if mono else (0.53 if neg else 0.47)) * tam_base * 20
        for m in par.iter("{http://schemas.openxmlformats.org/officeDocument/2006/math}t"):
            total += len(m.text or "") * 0.5 * tam_base * 20
        mejor = max(mejor, total)
    return mejor

tamano_pend = None
idx_tabla = 0
for el in list(cuerpo):
    if el.tag == w("p"):
        sty = el.find("w:pPr/w:pStyle", NS)
        sty = sty.get(w("val")) if sty is not None else ""
        if sty in ("ImageCaption", "TableCaption"):
            for t in el.iter(w("t")):
                m = re.match(r"⟦(\w+)⟧", t.text or "")
                if m:
                    tamano_pend = m.group(1); t.text = t.text[m.end():]
            prefijo("Figura" if sty == "ImageCaption" else "Cuadro", el)
        if sty == "LeyendaCodigo":
            cont["Código"] += 1
            for f in el.iter(w("fldSimple")):
                f.find(".//w:t", NS).text = str(cont["Código"])
    if el.tag == w("tbl") and el.find("w:tblPr/w:tblStyle", NS) is not None and el.find(".//w:tblHeader", NS) is None:
        # tabla de maquetación de pandoc (imágenes lado a lado en minipage): sin bordes, centrada
        tblpr = el.find("w:tblPr", NS)
        for tag in ("tblStyle", "jc", "tblW"):
            x = tblpr.find(f"w:{tag}", NS)
            if x is not None: tblpr.remove(x)
        tblpr.insert(0, etree.fromstring(f'<w:jc {DECL} w:val="center"/>'))
        tblpr.append(etree.fromstring(f'<w:tblBorders {DECL}><w:top w:val="nil"/><w:left w:val="nil"/><w:bottom w:val="nil"/><w:right w:val="nil"/><w:insideH w:val="nil"/><w:insideV w:val="nil"/></w:tblBorders>'))
        filas = el.findall("w:tr", NS)
        repartir = False
        # una sola celda con varias imágenes seguidas (\hfill): una celda por imagen
        if len(filas) == 1 and len(filas[0].findall("w:tc", NS)) == 1:
            tc0 = filas[0].find("w:tc", NS)
            ps0 = tc0.findall("w:p", NS)
            draws = [r for r in ps0[0].findall("w:r", NS) if r.find("w:drawing", NS) is not None] if len(ps0) == 1 else []
            if len(draws) > 1:
                tr0 = filas[0]
                for r in draws:
                    nuevo = copy.deepcopy(tc0)
                    pn = nuevo.find("w:p", NS)
                    for r2 in pn.findall("w:r", NS): pn.remove(r2)
                    pn.append(r)
                    tr0.append(nuevo)
                tr0.remove(tc0)
                grid = el.find("w:tblGrid", NS)
                for g in grid.findall("w:gridCol", NS): grid.remove(g)
                for _ in draws: grid.append(etree.fromstring(f'<w:gridCol {DECL} w:w="1000"/>'))
                repartir = True
        ncols = len(filas[0].findall("w:tc", NS))
        anchos = []
        for c in range(ncols):
            mx = 0
            for f in filas:
                tc = f.findall("w:tc", NS)[c]
                for pp in tc.iter(w("p")):
                    exts = list(pp.iter("{%s}extent" % NS["wp"]))
                    if exts: mx = max(mx, sum(int(e.get("cx")) for e in exts) / EMU * CM + 150 * (len(exts) - 1))
            con_texto = any((t.text or "").strip() for f in filas for t in f.findall("w:tc", NS)[c].iter(w("t")))
            anchos.append((int(mx + 200) + (1000 if con_texto else 0)) if mx else 2400)
        total = sum(anchos)
        if repartir and total < 9300:
            anchos = [a + (9300 - total) // ncols for a in anchos]; total = sum(anchos)
        if total > 9406 and ncols > 1:
            anchos = [int(a * 9406 / total) for a in anchos]
        grid = el.find("w:tblGrid", NS)
        for g, a in zip(grid.findall("w:gridCol", NS), anchos): g.set(w("w"), str(a))
        tblpr.insert(1, etree.fromstring(f'<w:tblW {DECL} w:w="{sum(anchos)}" w:type="dxa"/>'))
        tblpr.append(etree.fromstring(f'<w:tblLayout {DECL} w:type="fixed"/>'))
        tblpr.append(etree.fromstring(f'<w:tblCellMar {DECL}><w:left w:w="40" w:type="dxa"/><w:right w:w="40" w:type="dxa"/></w:tblCellMar>'))
        for f in filas:
            trpr = f.find("w:trPr", NS)
            if trpr is None:
                trpr = etree.Element(w("trPr")); f.insert(0, trpr)
            trpr.insert(0, etree.fromstring(f'<w:cantSplit {DECL}/>'))
            for tc, a in zip(f.findall("w:tc", NS), anchos):
                tcpr = tc.find("w:tcPr", NS)
                for x in tcpr.findall("w:tcW", NS): tcpr.remove(x)
                tcpr.insert(0, etree.fromstring(f'<w:tcW {DECL} w:w="{a}" w:type="dxa"/>'))
                tcpr.append(etree.fromstring(f'<w:vAlign {DECL} w:val="center"/>'))
                for p in list(tc.iter(w("p"))):   # imagen\\ texto: el texto pasa a su propio párrafo
                    hijos_p = list(p)
                    k_br = next((k for k, r in enumerate(hijos_p) if r.tag == w("r") and r.find("w:br", NS) is not None), None)
                    if k_br is not None and p.find(".//w:drawing", NS) is not None and any(r.find(".//w:drawing", NS) is not None for r in hijos_p[:k_br]):
                        nuevo_p = etree.Element(w("p"))
                        for r in hijos_p[k_br + 1:]: nuevo_p.append(r)
                        p.remove(hijos_p[k_br])
                        p.addnext(nuevo_p)
                for p in tc.iter(w("p")):
                    ppr = p.find("w:pPr", NS)
                    if ppr is None: ppr = etree.Element(w("pPr")); p.insert(0, ppr)
                    for x in ppr.findall("w:jc", NS) + ppr.findall("w:spacing", NS): ppr.remove(x)
                    ppr.append(etree.fromstring(f'<w:spacing {DECL} w:before="0" w:after="0" w:line="240" w:lineRule="auto"/>'))
                    ppr.append(etree.fromstring(f'<w:jc {DECL} w:val="center"/>'))
                    if p.find(".//w:drawing", NS) is None and texto(p).strip():
                        ppr.find("w:spacing", NS).set(w("before"), "160")
                        for r in p.iter(w("r")):   # texto de minipage en \small
                            rpr = r.find("w:rPr", NS)
                            if rpr is None:
                                rpr = etree.Element(w("rPr")); r.insert(0, rpr)
                            rpr.append(etree.fromstring(f'<w:sz {DECL} w:val="20"/>'))
                    exts = [int(e.get("cx")) / EMU * CM for e in p.iter("{%s}extent" % NS["wp"])]
                    if len(exts) > 1:   # \hfill entre imágenes: espacio pequeño y controlado
                        hueco = max(0, int(((a - 80 - sum(exts)) / (len(exts) - 1)) - 60))
                        for r in p.findall("w:r", NS):
                            t = r.find("w:t", NS)
                            if r.find("w:drawing", NS) is None and t is not None and not (t.text or "").strip():
                                for x in r.findall("w:rPr", NS): r.remove(x)
                                r.insert(0, etree.fromstring(f'<w:rPr {DECL}><w:spacing w:val="{min(hueco, 400)}"/><w:sz w:val="12"/></w:rPr>'))
        continue
    if el.tag == w("tbl") and el.find("w:tblPr/w:tblStyle", NS) is not None:
        spec = tablas_spec[idx_tabla]["cols"]; estira = tablas_spec[idx_tabla]["estira"]; idx_tabla += 1
        sig = el.getnext()
        est_s = sig.find("w:pPr/w:pStyle", NS) if sig is not None else None
        est_s = est_s.get(w("val")) if est_s is not None else ""
        if sig is not None and sig.tag == w("p") and not est_s.startswith("Heading") and sig.find(".//w:br", NS) is None:
            ppr_s = sig.find("w:pPr", NS)
            if ppr_s is None:
                ppr_s = etree.Element(w("pPr")); sig.insert(0, ppr_s)
            for x in ppr_s.findall("w:spacing", NS): ppr_s.remove(x)
            ppr_s.append(etree.fromstring(f'<w:spacing {DECL} w:before="280"/>'))
        relleno = max(30, int((estira - 1) * 14.5 * 20 / 2 + 30))
        tam = {"small": 11, "footnotesize": 10}.get(tamano_pend, 12); tamano_pend = None
        filas = el.findall("w:tr", NS)
        ncol = len(spec)
        anchos = []
        for c, sp in enumerate(spec):
            if sp["tipo"] == "p":
                anchos.append(sp["w"] * CM + 240)
            else:
                mx = 0
                for f in filas:
                    celdas = f.findall("w:tc", NS)
                    if c < len(celdas) and celdas[c].find("w:tcPr/w:gridSpan", NS) is None:
                        mx = max(mx, ancho_texto(celdas[c], tam))
                anchos.append(mx + 260)
        total = sum(anchos)
        tope = 9400 if total > 9400 else total
        anchos = [int(a * tope / total) for a in anchos]
        tblpr = el.find("w:tblPr", NS)
        for tag in ("tblW", "jc", "tblLayout"):
            x = tblpr.find(f"w:{tag}", NS)
            if x is not None: tblpr.remove(x)
        tblpr.insert(1, etree.fromstring(f'<w:tblW {DECL} w:w="{sum(anchos)}" w:type="dxa"/>'))
        tblpr.insert(2, etree.fromstring(f'<w:jc {DECL} w:val="center"/>'))
        tblpr.insert(3, etree.fromstring(f'<w:tblLayout {DECL} w:type="fixed"/>'))
        grid = el.find("w:tblGrid", NS)
        for g, a in zip(grid.findall("w:gridCol", NS), anchos): g.set(w("w"), str(a))
        filas_t = filas
        for i, f in enumerate(filas):
            col = 0
            trpr = f.find("w:trPr", NS)
            if trpr is None:
                trpr = etree.Element(w("trPr")); f.insert(0, trpr)
            if trpr.find("w:cantSplit", NS) is None:
                trpr.insert(0, etree.fromstring(f'<w:cantSplit {DECL}/>'))
            for tc in f.findall("w:tc", NS):
                tcpr = tc.find("w:tcPr", NS)
                if tcpr is None:
                    tcpr = etree.SubElement(tc, w("tcPr")); tc.remove(tcpr); tc.insert(0, tcpr)
                span = tcpr.find("w:gridSpan", NS)
                n = int(span.get(w("val"))) if span is not None else 1
                for x in tcpr.findall("w:tcW", NS): tcpr.remove(x)
                tcpr.insert(0, etree.fromstring(f'<w:tcW {DECL} w:w="{sum(anchos[col:col + n])}" w:type="dxa"/>'))
                tcpr.append(etree.fromstring(f'<w:vAlign {DECL} w:val="center"/>'))
                tcpr.append(etree.fromstring(f'<w:tcMar {DECL}><w:top w:w="{relleno}" w:type="dxa"/><w:bottom w:w="{relleno}" w:type="dxa"/></w:tcMar>'))
                if i == 0:
                    tcpr.append(etree.fromstring(f'<w:shd {DECL} w:val="clear" w:color="auto" w:fill="E6E6E6"/>'))
                col += n
                for p in tc.iter(w("p")):
                    ppr = p.find("w:pPr", NS)
                    if i < len(filas_t) - 1:   # tabular de LaTeX no se parte: todo el cuadro junto
                        ppr.append(etree.fromstring(f'<w:keepNext {DECL}/>'))
                    ppr.append(etree.fromstring(f'<w:spacing {DECL} w:before="0" w:after="0" w:line="288" w:lineRule="auto"/>'))
                    ppr.append(etree.fromstring(f'<w:ind {DECL} w:firstLine="0"/>'))
                    al = spec[col - n].get("al") if n == 1 and col - n < len(spec) else None
                    if al:
                        for x in ppr.findall("w:jc", NS): ppr.remove(x)
                        ppr.append(etree.fromstring(f'<w:jc {DECL} w:val="{al}"/>'))
                    for r in p.iter(w("r")):
                        rpr = r.find("w:rPr", NS)
                        es_cod = rpr is not None and rpr.find("w:rStyle[@w:val='VerbatimChar']", NS) is not None
                        if not es_cod and i > 0 and n == 1 and col - n < len(spec) and spec[col - n].get("tt"):
                            if rpr is None:
                                rpr = etree.Element(w("rPr")); r.insert(0, rpr)
                            rpr.insert(0, etree.fromstring(f'<w:rStyle {DECL} w:val="VerbatimChar"/>')); es_cod = True
                        if tam != 12 or es_cod:
                            if rpr is None:
                                rpr = etree.Element(w("rPr")); r.insert(0, rpr)
                            t2 = tam * 2 - (2 if es_cod else 0)
                            rpr.append(etree.fromstring(f'<w:sz {DECL} w:val="{t2}"/>'))
                            rpr.append(etree.fromstring(f'<w:szCs {DECL} w:val="{t2}"/>'))
assert idx_tabla == len(tablas_spec), (idx_tabla, len(tablas_spec))

for p in cuerpo.iter(w("p")):
    brs = p.findall("w:r/w:br", NS)
    if len(brs) == 1 and brs[0].get(w("type")) == "page" and not texto(p).strip():
        ppr = p.find("w:pPr", NS)
        if ppr is None:
            ppr = etree.Element(w("pPr")); p.insert(0, ppr)
        for x in ppr.findall("w:spacing", NS): ppr.remove(x)
        ppr.append(etree.fromstring(f'<w:spacing {DECL} w:before="0" w:after="0" w:line="20" w:lineRule="exact"/>'))
        r = brs[0].getparent()
        if r.find("w:rPr", NS) is None:
            r.insert(0, etree.fromstring(f'<w:rPr {DECL}><w:sz w:val="2"/></w:rPr>'))

# imitar a LaTeX: el párrafo que presenta un código va con el código, y un primer párrafo corto tras un título no queda solo
def _estilo(p):
    e = p.find("w:pPr/w:pStyle", NS)
    return e.get(w("val")) if e is not None else ""
def _keep(p):
    ppr = p.find("w:pPr", NS)
    if ppr is None:
        ppr = etree.Element(w("pPr")); p.insert(0, ppr)
    if ppr.find("w:keepNext", NS) is None:
        ppr.insert(1 if ppr.find("w:pStyle", NS) is not None else 0, etree.fromstring(f'<w:keepNext {DECL}/>'))
hijos = list(cuerpo)
for k, el in enumerate(hijos):
    if el.tag == w("tbl") and el.find(".//w:pStyle[@w:val='CodigoLinea']", NS) is not None and k > 0 and hijos[k - 1].tag == w("p"):
        if not _estilo(hijos[k - 1]).startswith("Heading") and texto(hijos[k - 1]).strip():
            _keep(hijos[k - 1])
    if el.tag == w("p") and _estilo(el).startswith("Heading") and k + 1 < len(hijos):
        sig = hijos[k + 1]
        if sig.tag == w("p") and len(texto(sig)) < 110 and k + 2 < len(hijos) and hijos[k + 2].tag == w("p"):
            _keep(sig)

# \url de LaTeX (urlcolor=blue): letra monoespaciada en azul
for h in cuerpo.iter(w("hyperlink")):
    for r in h.findall("w:r", NS):
        rpr = r.find("w:rPr", NS)
        if rpr is None:
            rpr = etree.Element(w("rPr")); r.insert(0, rpr)
        for x in rpr.findall("w:color", NS): rpr.remove(x)
        rpr.append(etree.fromstring(f'<w:color {DECL} w:val="0000FF"/>'))

# bibliografía: sin sangría, 0,25 cm antes, alineada a la izquierda (las URL largas no se estiran)
en_bib = False
for el in list(cuerpo):
    if el.tag != w("p"): continue
    if _estilo(el) == "Heading1":
        en_bib = texto(el).strip().upper().startswith("BIBLIOGRAF"); continue
    if en_bib and texto(el).strip():
        ppr = el.find("w:pPr", NS)
        if ppr is None:
            ppr = etree.Element(w("pPr")); el.insert(0, ppr)
        for x in ppr.findall("w:spacing", NS) + ppr.findall("w:ind", NS) + ppr.findall("w:jc", NS) + ppr.findall("w:pStyle", NS): ppr.remove(x)
        ppr.insert(0, etree.fromstring(f'<w:pStyle {DECL} w:val="BodyText"/>'))
        ppr.append(etree.fromstring(f'<w:spacing {DECL} w:before="142" w:after="0"/>'))
        ppr.append(etree.fromstring(f'<w:ind {DECL} w:firstLine="0"/>'))
        ppr.append(etree.fromstring(f'<w:jc {DECL} w:val="left"/>'))

# ---------------------------------------------------------------- 2b. ecuaciones numeradas (1), (2)...
MATH = "{http://schemas.openxmlformats.org/officeDocument/2006/math}"
n_eq = 0
for p in list(cuerpo):
    if p.tag != w("p") or texto(p).strip() != "⟦eq⟧": continue
    ant = p.getprevious()
    cuerpo.remove(p)
    omp = ant.find(MATH + "oMathPara") if ant is not None else None
    if omp is None: continue
    n_eq += 1
    om = omp.find(MATH + "oMath")
    nuevo = frag(f'<w:p><w:pPr><w:tabs><w:tab w:val="center" w:pos="4703"/><w:tab w:val="right" w:pos="9406"/></w:tabs>'
                 f'<w:spacing w:before="160" w:after="160"/><w:ind w:firstLine="0"/><w:jc w:val="left"/></w:pPr>'
                 f'<w:r><w:tab/></w:r><w:r><w:tab/></w:r><w:r><w:t>({n_eq})</w:t></w:r></w:p>')[0]
    nuevo.insert(2, om)
    ant.remove(omp)
    ant.addnext(nuevo)
    if not texto(ant).strip() and ant.find(".//" + MATH + "oMath") is None:
        cuerpo.remove(ant)

# ---------------------------------------------------------------- 3. títulos: numeración y sin número
for p in cuerpo.iter(w("p")):
    sty = p.find("w:pPr/w:pStyle", NS)
    if sty is None or not sty.get(w("val")).startswith("Heading"): continue
    sn = False
    for t in p.iter(w("t")):
        if "⟦sn⟧" in (t.text or ""):
            t.text = t.text.replace("⟦sn⟧", ""); sn = True
    if sn:
        poner_num(p.find("w:pPr", NS), etree.fromstring(f'<w:numPr {DECL}><w:ilvl w:val="0"/><w:numId w:val="0"/></w:numPr>'))

num_p = tmp / "word/numbering.xml"
num = num_p.read_text()
# listas con el aspecto de LaTeX (etiqueta y sangrías de enumitem / babel spanish)
LISTAS = {   # marca: (formato, texto de nivel 0, fuente, sangría izquierda, colgante)
    "enum0": ("decimal", "%1.", None, 340, 340),
    "bul0": ("bullet", "▪", "Arial", 300, 300),
    "bul1": ("bullet", "▪", "Arial", 600, 260),
    "flecha": ("bullet", "⇒", "Cambria Math", 380, 380),
}
nuevos_abs, nuevos_num = "", ""
marcas_num = {}
for p in cuerpo.iter(w("p")):
    for t in p.iter(w("t")):
        m = re.search(r"⟦L:(\w+)⟧", t.text or "")
        if m:
            t.text = t.text.replace(m.group(0), "")
            nid = p.find("w:pPr/w:numPr/w:numId", NS)
            if nid is not None: marcas_num[nid.get(w("val"))] = m.group(1)
for p in cuerpo.iter(w("p")):
    ppr = p.find("w:pPr", NS)
    if ppr is None or ppr.find("w:numPr", NS) is None: continue
    st = ppr.find("w:pStyle", NS)
    if st is not None and st.get(w("val")).startswith("Heading"): continue
    if ppr.find("w:spacing", NS) is None:
        ppr.append(etree.fromstring(f'<w:spacing {DECL} w:before="0" w:after="110"/>'))
for k, (nid, marca) in enumerate(marcas_num.items()):
    fmt, txt0, fuente, izq, col = LISTAS[marca]
    aid = 8000 + k
    lv = ""
    for i in range(3):
        f = fmt if i == 0 else ("lowerLetter" if fmt == "decimal" else "bullet")
        tx = txt0 if i == 0 else ("%2)" if fmt == "decimal" else "–")
        rpr = f'<w:rPr><w:rFonts w:ascii="{fuente}" w:hAnsi="{fuente}" w:hint="default"/><w:sz w:val="20"/></w:rPr>' if (fuente and i == 0) else ""
        lv += (f'<w:lvl w:ilvl="{i}"><w:start w:val="1"/><w:numFmt w:val="{f}"/><w:lvlText w:val="{tx}"/><w:lvlJc w:val="left"/>'
               f'<w:pPr><w:ind w:left="{izq + 500 * i}" w:hanging="{col}"/></w:pPr>{rpr}</w:lvl>')
    nuevos_abs += f'<w:abstractNum w:abstractNumId="{aid}"><w:nsid w:val="{0x5B000000 + k:08X}"/><w:multiLevelType w:val="multilevel"/>{lv}</w:abstractNum>'
    num = re.sub(rf'(<w:num w:numId="{nid}"[^>]*>\s*<w:abstractNumId w:val=")\d+(")', rf"\g<1>{aid}\2", num)
num = re.sub(r"(<w:numbering[^>]*>)", lambda m: m.group(1) + nuevos_abs, num, count=1)
abstracto = ('<w:abstractNum w:abstractNumId="7700"><w:nsid w:val="5A1E7700"/><w:multiLevelType w:val="multilevel"/>'
             + "".join(f'<w:lvl w:ilvl="{i}"><w:start w:val="1"/><w:numFmt w:val="decimal"/><w:pStyle w:val="Heading{i + 1}"/><w:suff w:val="nothing"/>'
                       f'<w:lvlText w:val="{".".join("%" + str(k + 1) for k in range(i + 1))}.\u2003"/><w:lvlJc w:val="left"/>'
                       f'<w:pPr><w:ind w:left="0" w:firstLine="0"/></w:pPr></w:lvl>' for i in range(3))
             + "</w:abstractNum>")
num = re.sub(r"(<w:numbering[^>]*>)", r"\1" + abstracto, num, count=1)
num = num.replace("</w:numbering>", '<w:num w:numId="7700"><w:abstractNumId w:val="7700"/></w:num></w:numbering>')
def sangria_lista(m):
    lv = int(m.group(1))
    return m.group(0)
num = re.sub(r'(<w:lvl w:ilvl="(\d)"[^>]*>.*?)<w:ind w:left="\d+" w:hanging="\d+" ?/>',
             lambda m: m.group(1) + f'<w:ind w:left="{400 + 400 * int(m.group(2))}" w:hanging="400"/>', num, flags=re.S)
num = re.sub(r'<w:nsid w:val="([0-9A-Fa-f]+)" ?/>', lambda m: f'<w:nsid w:val="{m.group(1).upper().zfill(8)[-8:]}"/>', num)
num_p.write_text(num)
sty_p = tmp / "word/styles.xml"
st_r = etree.fromstring(sty_p.read_bytes())
for i in range(3):
    e = st_r.find(f'w:style[@w:styleId="Heading{i + 1}"]', NS)
    ppr = e.find("w:pPr", NS)
    poner_num(ppr, etree.fromstring(f'<w:numPr {DECL}><w:ilvl w:val="{i}"/><w:numId w:val="7700"/></w:numPr>'))
sty_p.write_bytes(etree.tostring(st_r, xml_declaration=True, encoding="UTF-8", standalone=True))

# ---------------------------------------------------------------- 4. encabezado y pie
ENC = ('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
       f'<w:hdr {DECL}><w:p><w:pPr><w:pStyle w:val="Encabezado"/><w:tabs><w:tab w:val="right" w:pos="{{pos}}"/></w:tabs></w:pPr>'
       '<w:r><w:t xml:space="preserve">FERIA FACULTATIVA ENSAMBLADOR – FICCT-UAGRM</w:t></w:r><w:r><w:tab/></w:r>'
       '<w:r><w:t xml:space="preserve">DEEPASM 64 :: IA EN ASM x86-64</w:t></w:r></w:p></w:hdr>')
PIE = ('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
       f'<w:ftr {DECL}><w:p><w:pPr><w:pStyle w:val="PiePagina"/></w:pPr>'
       '<w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText xml:space="preserve"> PAGE </w:instrText></w:r>'
       '<w:r><w:fldChar w:fldCharType="separate"/></w:r><w:r><w:t>1</w:t></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r></w:p></w:ftr>')
(tmp / "word/header1.xml").write_text(ENC.replace("{pos}", "9406"))
(tmp / "word/header2.xml").write_text(ENC.replace("{pos}", "13004"))
(tmp / "word/footer1.xml").write_text(PIE)
agregar_rel("rIdEnc1", "header", "header1.xml")
agregar_rel("rIdEnc2", "header", "header2.xml")
agregar_rel("rIdPie1", "footer", "footer1.xml")
ct_p = tmp / "[Content_Types].xml"
ct = ct_p.read_text()
for n, tipo in [("header1", "header"), ("header2", "header"), ("footer1", "footer")]:
    ct = ct.replace("</Types>", f'<Override PartName="/word/{n}.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.{tipo}+xml"/></Types>')
if 'Extension="png"' not in ct:
    ct = ct.replace("</Types>", '<Default Extension="png" ContentType="image/png"/></Types>')
ct_p.write_text(ct)

def sect(formato=None, inicio=None, horizontal=False, encabezado=True, tipo="nextPage", abajo=1418):
    ref = ""
    if encabezado:
        ref = f'<w:headerReference w:type="default" r:id="{"rIdEnc2" if horizontal else "rIdEnc1"}"/><w:footerReference w:type="default" r:id="rIdPie1"/>'
    tam = '<w:pgSz w:w="15840" w:h="12240" w:orient="landscape"/>' if horizontal else '<w:pgSz w:w="12240" w:h="15840"/>'
    pg = ""
    if formato or inicio:
        pg = "<w:pgNumType" + (f' w:fmt="{formato}"' if formato else "") + (f' w:start="{inicio}"' if inicio else "") + "/>"
    return (f'<w:sectPr>{ref}<w:type w:val="{tipo}"/>{tam}'
            f'<w:pgMar w:top="1418" w:right="1418" w:bottom="{abajo}" w:left="1418" w:header="680" w:footer="820" w:gutter="0"/>'
            f'{pg}<w:cols w:space="708"/><w:docGrid w:linePitch="360"/></w:sectPr>')

def parrafo_seccion(sp):
    return frag(f'<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="20" w:lineRule="exact"/>{sp}</w:pPr></w:p>')[0]

# ---------------------------------------------------------------- 5. carátula
def caratula():
    def linea(txt, tam, antes, negrita=True, extra_runs=""):
        r = f'<w:r><w:rPr>{"<w:b/>" if negrita else ""}<w:sz w:val="{tam}"/><w:szCs w:val="{tam}"/></w:rPr><w:t xml:space="preserve">{esc(txt)}</w:t></w:r>' if txt else ""
        alto = int(tam * 10 * 1.21)
        return (f'<w:p><w:pPr><w:spacing w:before="{antes}" w:after="0" w:line="{alto}" w:lineRule="exact"/><w:jc w:val="center"/></w:pPr>{r}{extra_runs}</w:p>')
    def mixto(etq, val, tam, antes):
        return linea(etq, tam, antes, True, f'<w:r><w:rPr><w:sz w:val="{tam}"/><w:szCs w:val="{tam}"/></w:rPr><w:t xml:space="preserve">{esc(val)}</w:t></w:r>')
    im = Image.open(DOC / "escudo_ficct.png"); asp = im.height / im.width
    ew = 0.25 * 16.59; eh = ew * asp
    marco = (f'<w:r><w:drawing><wp:anchor distT="0" distB="0" distL="0" distR="0" simplePos="0" relativeHeight="0" behindDoc="1" locked="1" layoutInCell="1" allowOverlap="1">'
             f'<wp:simplePos x="0" y="0"/><wp:positionH relativeFrom="page"><wp:posOffset>0</wp:posOffset></wp:positionH>'
             f'<wp:positionV relativeFrom="page"><wp:posOffset>0</wp:posOffset></wp:positionV><wp:extent cx="{int(21.59 * EMU)}" cy="{int(27.94 * EMU)}"/>'
             f'<wp:effectExtent l="0" t="0" r="0" b="0"/><wp:wrapNone/><wp:docPr id="9001" name="Marco de la carátula"/><wp:cNvGraphicFramePr/>'
             f'<a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="9001" name="marco_caratula.png"/><pic:cNvPicPr/></pic:nvPicPr>'
             f'<pic:blipFill><a:blip r:embed="rIdMarco"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>'
             f'<pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="{int(21.59 * EMU)}" cy="{int(27.94 * EMU)}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:anchor></w:drawing></w:r>')
    escudo = (f'<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="{int(ew * EMU)}" cy="{int(eh * EMU)}"/><wp:effectExtent l="0" t="0" r="0" b="0"/>'
              f'<wp:docPr id="9002" name="Escudo FICCT"/><wp:cNvGraphicFramePr><a:graphicFrameLocks noChangeAspect="1"/></wp:cNvGraphicFramePr>'
              f'<a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="9002" name="escudo_ficct.png"/><pic:cNvPicPr/></pic:nvPicPr>'
              f'<pic:blipFill><a:blip r:embed="rIdEscudo"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>'
              f'<pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="{int(ew * EMU)}" cy="{int(eh * EMU)}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>')
    A = CAL  # ajustes de posición (twips) calculados al comparar con el PDF de LaTeX
    x = ""
    x += f'<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="20" w:lineRule="exact"/></w:pPr>{marco}</w:p>'
    x += linea("UNIVERSIDAD AUTÓNOMA", 41, A[0])
    x += linea("GABRIEL RENÉ MORENO", 41, A[1])
    x += linea("FACULTAD DE INGENIERÍA EN CIENCIAS DE LA", 35, A[2])
    x += linea("COMPUTACIÓN Y TELECOMUNICACIONES", 35, A[3])
    x += f'<w:p><w:pPr><w:spacing w:before="{A[4]}" w:after="0" w:line="240" w:lineRule="auto"/><w:jc w:val="center"/></w:pPr>{escudo}</w:p>'
    titulo = ["DEEPASM 64: MOTOR DE INTELIGENCIA ARTIFICIAL EN", "ENSAMBLADOR x86-64 SIMD PARA LA VISUALIZACIÓN",
              "DEL APRENDIZAJE A NIVEL DE BITS, REGISTROS Y", "FORMATO IEEE 754"]
    runs = "".join(f'{"<w:r><w:br/></w:r>" if k else ""}<w:r><w:rPr><w:b/><w:sz w:val="35"/><w:szCs w:val="35"/></w:rPr><w:t xml:space="preserve">{esc(t)}</w:t></w:r>' for k, t in enumerate(titulo))
    x += f'<w:p><w:pPr><w:spacing w:before="{A[5]}" w:after="0" w:line="358" w:lineRule="exact"/><w:ind w:left="-300" w:right="-300"/><w:jc w:val="center"/></w:pPr>{runs}</w:p>'
    x += mixto("MATERIA: ", "Programación Ensamblador", 29, A[6])
    x += mixto("NÚMERO DE PROYECTO: ", "123", 29, A[7])
    x += linea("Tutor:", 24, A[8])
    x += linea("MSc. Ing. Valentín Guzmán Flores", 24, A[9], False)
    x += linea("Integrantes:", 24, A[10])
    # tabla de integrantes (sin bordes, letra small)
    filas = [("Nombre", "Registro", "Grupo", "ORCID", "Carrera"),
             ("Azurduy Zambrana Angel Moisés", "225000466", "MV", "0009-0003-4458-9355", "Ing. Sistemas"),
             ("Carballo Lopez Cristopher Naid", "225000695", "SX", "0009-0000-6770-5505", "Ing. Sistemas"),
             ("Guzmán Colque Ruth Esther", "225001519", "SX", "0009-0008-3275-0646", "Ing. Sistemas"),
             ("Magne Manzano Víctor Alejandro", "225001845", "SX", "0009-0001-8467-2036", "Ing. Sistemas"),
             ("Rosa Cruz José María", "225003015", "MV", "0009-0008-4250-7092", "Ing. Sistemas")]
    anchos = [3330, 1160, 830, 2250, 1440]
    tb = (f'<w:tbl><w:tblPr><w:tblW w:w="{sum(anchos)}" w:type="dxa"/><w:jc w:val="center"/><w:tblLayout w:type="fixed"/>'
          '<w:tblBorders><w:top w:val="nil"/><w:left w:val="nil"/><w:bottom w:val="nil"/><w:right w:val="nil"/><w:insideH w:val="nil"/><w:insideV w:val="nil"/></w:tblBorders>'
          '<w:tblCellMar><w:top w:w="0" w:type="dxa"/><w:left w:w="60" w:type="dxa"/><w:bottom w:w="0" w:type="dxa"/><w:right w:w="60" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>'
          + "".join(f'<w:gridCol w:w="{a}"/>' for a in anchos) + "</w:tblGrid>")
    for i, f in enumerate(filas):
        tb += f'<w:tr><w:trPr><w:trHeight w:val="{A[11]}" w:hRule="exact"/></w:trPr>'
        for c, (v, a) in enumerate(zip(f, anchos)):
            jc = "center" if i == 0 else "left"
            rpr = f'{"<w:b/>" if i == 0 else ""}<w:sz w:val="22"/><w:szCs w:val="22"/>'
            if i and c == 3:
                cel = (f'<w:hyperlink r:id="rIdOrcid{i}"><w:r><w:rPr><w:color w:val="0000FF"/><w:sz w:val="22"/><w:szCs w:val="22"/></w:rPr>'
                       f'<w:t>{v}</w:t></w:r></w:hyperlink>')
                agregar_rel(f"rIdOrcid{i}", "hyperlink", f"https://orcid.org/{v}\" TargetMode=\"External")
            else:
                cel = f'<w:r><w:rPr>{rpr}</w:rPr><w:t xml:space="preserve">{esc(v)}</w:t></w:r>'
            tb += (f'<w:tc><w:tcPr><w:tcW w:w="{a}" w:type="dxa"/><w:vAlign w:val="center"/></w:tcPr><w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="240" w:lineRule="auto"/>'
                   f'<w:jc w:val="{jc}"/></w:pPr>{cel}</w:p></w:tc>')
        tb += "</w:tr>"
    tb += "</w:tbl>"
    x += f'<w:p><w:pPr><w:spacing w:before="{A[12]}" w:after="0" w:line="20" w:lineRule="exact"/></w:pPr></w:p>' + tb
    x += linea("Santa Cruz de la Sierra – Bolivia", 24, A[13])
    x += linea("2026", 24, A[14])
    x += f'<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="20" w:lineRule="exact"/>{sect(encabezado=False, abajo=700)}</w:pPr></w:p>'
    return frag(x)

CAL = json.load(open(W / "calibracion.json")) if (W / "calibracion.json").exists() else \
      [0, 140, 210, 70, 260, 260, 220, 230, 300, 300, 260, 420, 110, 1500, 90]

# ---------------------------------------------------------------- 6. índices
TITULOS = {"@@TOC@@": "ÍNDICE GENERAL", "@@LOF@@": "ÍNDICE DE FIGURAS", "@@LOT@@": "ÍNDICE DE TABLAS", "@@LOL@@": "LISTA DE CÓDIGOS"}
INSTR = {"@@TOC@@": 'TOC \\o "1-3" \\h \\z \\u', "@@LOF@@": 'TOC \\h \\z \\c "Figura"', "@@LOT@@": 'TOC \\h \\z \\c "Cuadro"', "@@LOL@@": 'TOC \\h \\z \\c "Código"'}
def indice(m, primero):
    t = TITULOS[m]
    x = (f'<w:p><w:pPr><w:pStyle w:val="TituloIndice"/>{"" if primero else "<w:pageBreakBefore/>"}</w:pPr>'
         f'<w:r><w:rPr><w:b/><w:sz w:val="34"/></w:rPr><w:t>{t}</w:t></w:r></w:p>')
    entradas = indices.get(m, [])
    inicio = (f'<w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText xml:space="preserve"> {INSTR[m]} </w:instrText></w:r>'
              '<w:r><w:fldChar w:fldCharType="separate"/></w:r>')
    fin = '<w:r><w:fldChar w:fldCharType="end"/></w:r>'
    if not entradas:
        return frag(x + f'<w:p><w:pPr><w:pStyle w:val="TableofFigures"/></w:pPr>{inicio}<w:r><w:t>(actualizar campo)</w:t></w:r>{fin}</w:p>')
    for k, (tipo, numero, titulo, pag) in enumerate(entradas):
        if m == "@@TOC@@":
            nivel = {"section": 1, "subsection": 2, "subsubsection": 3}[tipo]
            sangria, ancho = {1: (0, 360), 2: (360, 552), 3: (912, 768)}[nivel]
            negrita = nivel == 1
            antes = 240 if nivel == 1 else 0
            if not numero: ancho = 0
            hoja = 9406
            tabs = (f'<w:tab w:val="right" w:leader="{"none" if nivel == 1 else "dot"}" w:pos="{hoja}"/>')
            ppr = (f'<w:pStyle w:val="TOC{nivel}"/><w:tabs>{tabs}</w:tabs><w:spacing w:before="{antes}" w:after="0" w:line="314" w:lineRule="auto"/>'
                   f'<w:ind w:left="{sangria + ancho}" w:right="500" w:hanging="{ancho}"/><w:jc w:val="left"/>')
            num_txt = (numero + ".") if numero else ""
        else:
            negrita = False
            ppr = (f'<w:pStyle w:val="TableofFigures"/><w:tabs><w:tab w:val="right" w:leader="dot" w:pos="9406"/></w:tabs>'
                   f'<w:spacing w:before="0" w:after="0" w:line="314" w:lineRule="auto"/><w:ind w:left="552" w:right="500" w:hanging="552"/><w:jc w:val="left"/>')
            num_txt = numero
        runs = ""
        if num_txt:
            runs += f'<w:r><w:t xml:space="preserve">{esc(num_txt)}</w:t></w:r><w:r><w:tab/></w:r>'
        runs += latex_runs(titulo)
        runs += f'<w:r><w:tab/></w:r><w:r><w:rPr>{"<w:b/>" if negrita else ""}</w:rPr><w:t>{esc(pag)}</w:t></w:r>'
        x += f'<w:p><w:pPr>{ppr}</w:pPr>{inicio if k == 0 else ""}{runs}{fin if k == len(entradas) - 1 else ""}</w:p>'
    return frag(x)

def latex_runs(t):
    """Texto de un título de LaTeX -> runs de Word (\\texttt, \\textit, $...$)."""
    out = ""
    for m in re.finditer(r"\\texttt \{((?:[^{}]|\{[^{}]*\})*)\}|\\textit \{([^}]*)\}|\$([^$]*)\$|((?:[^\\$]|\\[_&%#])+|\\\S+ ?)", t):
        mono, ital, mat, plano = m.groups()
        if mono is not None:
            v = re.sub(r"\\(.)", r"\1", mono.replace("\\_", "_"))
            out += f'<w:r><w:rPr><w:rStyle w:val="VerbatimChar"/></w:rPr><w:t xml:space="preserve">{esc(v)}</w:t></w:r>'
        elif ital is not None:
            out += f'<w:r><w:rPr><w:i/></w:rPr><w:t xml:space="preserve">{esc(ital)}</w:t></w:r>'
        elif mat is not None:
            simb = {"\\pi": "π", "\\alpha": "α", "\\times": "×", "\\cdot": "·", "\\to": "→", "\\approx": "≈", "\\Delta": "Δ", "\\sum": "∑", "\\leq": "≤", "\\geq": "≥"}
            griego = False
            for k_, v_ in simb.items():
                if re.search(re.escape(k_) + r"(?![a-zA-Z])", mat): griego = True
                mat = re.sub(re.escape(k_) + r"(?![a-zA-Z]) ?", v_, mat)
            mat = mat.replace("{", "").replace("}", "").replace("-", "−")
            cursiva = re.search("[A-Za-z]", mat) and not griego
            out += f'<w:r><w:rPr>{"<w:i/>" if cursiva else ""}</w:rPr><w:t xml:space="preserve">{esc(mat)}</w:t></w:r>'
        else:
            v = plano.replace("~", "\u00a0").replace("\\_", "_").replace("\\&", "&").replace("\\%", "%").replace("\\#", "#")
            v = re.sub(r"\\[a-zA-Z]+ ?", "", v)
            out += f'<w:r><w:t xml:space="preserve">{esc(v)}</w:t></w:r>'
    return out

# ---------------------------------------------------------------- 7. reemplazo de marcadores
primero_indice = True
for p in list(cuerpo):
    if p.tag != w("p"): continue
    t = texto(p).strip()
    if not t.startswith("@@"): continue
    nuevos = []
    if t == "@@PORTADA@@":
        nuevos = caratula()
    elif t in TITULOS:
        nuevos = indice(t, primero_indice); primero_indice = False
    elif t == "@@ARABIGO@@":
        nuevos = [parrafo_seccion(sect("upperRoman", 1))]
    elif t == "@@HORIZ_INI@@":
        nuevos = [parrafo_seccion(sect())]
    elif t == "@@HORIZ_FIN@@":
        nuevos = [parrafo_seccion(sect(horizontal=True))]
    elif t == "@@SALTO@@":
        nuevos = frag('<w:p><w:r><w:br w:type="page"/></w:r></w:p>')
    else:
        print("marcador desconocido", t); continue
    pos = list(cuerpo).index(p)
    cuerpo.remove(p)
    for k, n in enumerate(nuevos): cuerpo.insert(pos + k, n)

# sección final (cuerpo, numeración arábiga desde 1)
viejo = cuerpo.find("w:sectPr", NS)
if viejo is not None: cuerpo.remove(viejo)
cuerpo.append(etree.fromstring(sect("decimal", 1).replace("<w:sectPr>", f"<w:sectPr {DECL}>")))
# la sección del cuerpo empieza en 1 solo una vez: las secciones horizontales y siguientes continúan
for sp in cuerpo.iter(w("sectPr")):
    pass

# primer párrafo del cuerpo tras la sección de índices: la numeración arábiga empieza ahí
secciones = list(cuerpo.iter(w("sectPr")))
# secciones: [carátula, índices(romano), cuerpo1, horizontal, cuerpo2, horizontal, cuerpo3(final)]
for k, sp in enumerate(secciones):
    pg = sp.find("w:pgNumType", NS)
    if k == 2 and pg is None:
        sp.insert(len(sp) - 2, etree.fromstring(f'<w:pgNumType {DECL} w:fmt="decimal" w:start="1"/>'))
    elif k > 2 and pg is not None and k == len(secciones) - 1:
        sp.remove(pg); sp.insert(len(sp) - 2, etree.fromstring(f'<w:pgNumType {DECL} w:fmt="decimal"/>'))
    elif k > 2:
        if pg is None: sp.insert(len(sp) - 2, etree.fromstring(f'<w:pgNumType {DECL} w:fmt="decimal"/>'))

MM = "{http://schemas.openxmlformats.org/officeDocument/2006/math}"
for e in raiz.iter(MM + "dPr"):
    o = "begChr sepChr endChr grow shp ctrlPr".split()
    hs = sorted(list(e), key=lambda h: o.index(etree.QName(h).localname) if etree.QName(h).localname in o else 99)
    for h in hs: e.append(h)
for e in raiz.iter(MM + "rPr"):
    if e.find(MM + "nor") is not None and (e.find(MM + "sty") is not None or e.find(MM + "scr") is not None):
        for t in ("sty", "scr"):
            x = e.find(MM + t)
            if x is not None: e.remove(x)
    o = "lit nor scr sty brk aln".split()
    hs = sorted(list(e), key=lambda h: o.index(etree.QName(h).localname) if etree.QName(h).localname in o else 99)
    for h in hs: e.append(h)
# orden de los elementos según el esquema de Word
ORDEN = {
 "pPr": "pStyle keepNext keepLines pageBreakBefore framePr widowControl numPr suppressLineNumbers pBdr shd tabs suppressAutoHyphens kinsoku wordWrap overflowPunct topLinePunct autoSpaceDE autoSpaceDN bidi adjustRightInd snapToGrid spacing ind contextualSpacing mirrorIndents suppressOverlap jc textDirection textAlignment textboxTightWrap outlineLvl divId cnfStyle rPr sectPr pPrChange".split(),
 "rPr": "rStyle rFonts b bCs i iCs caps smallCaps strike dstrike outline shadow emboss imprint noProof snapToGrid vanish webHidden color spacing w kern position sz szCs highlight u effect bdr shd fitText vertAlign rtl cs em lang eastAsianLayout specVanish oMath".split(),
 "tblPr": "tblStyle tblpPr tblOverlap bidiVisual tblStyleRowBandSize tblStyleColBandSize tblW jc tblCellSpacing tblInd tblBorders shd tblLayout tblCellMar tblLook tblCaption tblDescription".split(),
 "tcBorders": "top start left bottom end right insideH insideV tl2br tr2bl".split(),
 "tcMar": "top start left bottom end right".split(),
 "tblCellMar": "top start left bottom end right".split(),
 "tblBorders": "top start left bottom end right insideH insideV".split(),
 "tcPr": "cnfStyle tcW gridSpan hMerge vMerge tcBorders shd noWrap tcMar textDirection tcFitText vAlign hideMark".split(),
}
for tag, orden in ORDEN.items():
    for e in raiz.iter(w(tag)):
        hijos = list(e)
        if not hijos: continue
        vistos = {}
        for h in hijos:
            n = etree.QName(h).localname
            if n in vistos and n not in ("tab",): e.remove(vistos[n])   # duplicado: queda el último
            vistos[n] = h
        hijos = list(e)
        hijos.sort(key=lambda h: orden.index(etree.QName(h).localname) if etree.QName(h).localname in orden else 999)
        for h in hijos: e.append(h)

(tmp / "word/document.xml").write_bytes(etree.tostring(raiz, xml_declaration=True, encoding="UTF-8", standalone=True))
rels_p.write_text(rels)

# ajustes del documento
set_p = tmp / "word/settings.xml"
set_p.write_text('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
    f'<w:settings {DECL} xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math">'
    '<w:zoom w:percent="100"/><w:defaultTabStop w:val="708"/><w:autoHyphenation/><w:hyphenationZone w:val="425"/><w:characterSpacingControl w:val="doNotCompress"/>'
    '<w:footnotePr><w:footnote w:id="-1"/><w:footnote w:id="0"/></w:footnotePr>'
    '<w:compat><w:compatSetting w:name="compatibilityMode" w:uri="http://schemas.microsoft.com/office/word" w:val="15"/></w:compat>'
    '<m:mathPr><m:mathFont m:val="Cambria Math"/><m:brkBin m:val="before"/><m:brkBinSub m:val="--"/><m:smallFrac m:val="0"/><m:dispDef/><m:lMargin m:val="0"/><m:rMargin m:val="0"/><m:defJc m:val="centerGroup"/><m:wrapIndent m:val="1440"/><m:intLim m:val="subSup"/><m:naryLim m:val="undOvr"/></m:mathPr>'
    '<w:themeFontLang w:val="es-BO"/><w:decimalSymbol w:val=","/><w:listSeparator w:val=";"/></w:settings>')
core = tmp / "docProps/core.xml"
if core.exists():
    c = core.read_text()
    c = re.sub(r"<dc:title>.*?</dc:title>", "", c)
    c = c.replace("</cp:coreProperties>", "<dc:title>DeepAsm 64 – Documentación</dc:title></cp:coreProperties>")
    core.write_text(c)

if pathlib.Path(sal).exists(): pathlib.Path(sal).unlink()
with zipfile.ZipFile(sal, "w", zipfile.ZIP_DEFLATED) as z:
    for f in sorted(tmp.rglob("*")):
        if f.is_file():
            z.write(f, f.relative_to(tmp).as_posix())
print("listo", cont, "secciones:", len(secciones))
