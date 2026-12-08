import pathlib
"""Prepara el LaTeX de la documentación para pandoc (marcadores, figuras TikZ como PNG, referencias resueltas)."""
import re, pathlib
D = (pathlib.Path(__file__).resolve().parents[2] / "docs" / "documentacion")
W = pathlib.Path(__file__).resolve().parent
txt = "".join((D / f"parte{i}.tex").read_text() for i in (1, 2, 3, 4))
txt = txt.replace("\\input{memoria_motor}", (D / "memoria_motor.tex").read_text())
txt = re.sub(r"(?m)(?<!\\)%.*$", "", txt)                      # comentarios

# carátula e índices -> marcadores
i, j = txt.index("\\begin{titlepage}"), txt.index("\\end{titlepage}") + len("\\end{titlepage}")
txt = txt[:i] + "\n\n@@PORTADA@@\n\n" + txt[j:]
for cmd, m in [("\\tableofcontents", "@@TOC@@"), ("\\listoffigures", "@@LOF@@"), ("\\listoftables", "@@LOT@@"), ("\\lstlistoflistings", "@@LOL@@")]:
    txt = txt.replace(cmd, f"\n\n{m}\n\n")
txt = re.sub(r"\\renewcommand\{\\(contentsname|listfigurename|listtablename|lstlistlistingname)\}\{[^\n]*\}\n", "", txt)
txt = txt.replace("\\pagenumbering{arabic}", "\n\n@@ARABIGO@@\n\n").replace("\\setcounter{page}{1}", "")

# TikZ -> imágenes ya renderizadas
n = 0
def tk(m):
    global n; n += 1
    from PIL import Image
    im = Image.open(W / f"tikz/tikz{n:02d}.png")
    ancho = min(im.width / 300 * 2.54, 16.5)
    return f"\\includegraphics[width={ancho:.2f}cm]{{{W}/tikz/tikz{n:02d}.png}}"
txt = re.sub(r"\\begin\{tikzpicture\}.*?\\end\{tikzpicture\}", tk, txt, flags=re.S)

# listados desde archivo
def inp(m):
    opts, f = m.group(1) or "", m.group(2)
    return f"\\begin{{lstlisting}}{opts}\n{(D / f).read_text().rstrip()}\n\\end{{lstlisting}}"
txt = re.sub(r"\\lstinputlisting(\[[^\]]*\])?\{([^}]*)\}", inp, txt)

# referencias cruzadas con los números de LaTeX
lab = dict(re.findall(r"\\newlabel\{([^}]*)\}\{\{([^}]*)\}", (W / "main.aux").read_text()))
txt = re.sub(r"\\ref\{([^}]*)\}", lambda m: lab.get(m.group(1), "??"), txt)

# tamaño de letra de tablas: marca dentro del título
def tamano(m):
    bloque = m.group(0)
    pre_tab = bloque.split("\\begin{tabular}")[0]
    t = "small" if re.search(r"\\small\b", pre_tab) else ("footnotesize" if re.search(r"\\footnotesize\b", pre_tab) else "")
    if t:
        bloque = re.sub(r"\\caption\{", f"\\\\caption{{⟦{t}⟧", bloque, count=1)
    return bloque
txt = re.sub(r"\\begin\{table\}.*?\\end\{table\}", tamano, txt, flags=re.S)

# etiquetas de listas (pandoc las pierde): se marcan en el primer \\item
def lista(m, tipo):
    return m.group(0).split("]", 1)[0].split("[")[0] if False else None
reemplazos = [(r"\\begin\{enumerate\}\[label=\$\\Rightarrow\$, leftmargin=\*\]", "\\begin{itemize}", "flecha", "enumerate", "itemize"),
              (r"\\begin\{enumerate\}\[leftmargin=\*\]", "\\begin{enumerate}", "enum0", None, None),
              (r"\\begin\{itemize\}\[leftmargin=\*\]", "\\begin{itemize}", "bul0", None, None),
              (r"\\begin\{itemize\}(?!\[)", "\\begin{itemize}", "bul1", None, None)]
for pat, nuevo, marca, fin_viejo, fin_nuevo in reemplazos:
    while True:
        m = re.search(pat, txt)
        if not m: break
        resto = txt[m.end():]
        resto = re.sub(r"\\item\s", f"\\\\item ⟦L:{marca}⟧", resto, count=1)
        if fin_viejo:
            # cierra el entorno correspondiente
            prof, k = 0, 0
            for mm in re.finditer(r"\\(begin|end)\{(enumerate|itemize)\}", resto):
                if mm.group(1) == "begin": prof += 1
                elif prof == 0:
                    resto = resto[:mm.start()] + f"\\end{{{fin_nuevo}}}" + resto[mm.end():]; break
                else: prof -= 1
        txt = txt[:m.start()] + nuevo.replace("\\begin", "\\BEGINLISTA") + resto
txt = txt.replace("\\BEGINLISTA", "\\begin")

# ecuaciones numeradas: marca después del entorno
txt = txt.replace("\\end{equation}", "\\end{equation}⟦eq⟧")

# saltos, páginas horizontales y entornos sin equivalente
txt = re.sub(r"\\(newpage|clearpage)\b", "\n\n@@SALTO@@\n\n", txt)
txt = txt.replace("\\begin{landscape}", "\n\n@@HORIZ_INI@@\n\n").replace("\\end{landscape}", "\n\n@@HORIZ_FIN@@\n\n")
txt = txt.replace("\\begin{bloque}", "").replace("\\end{bloque}", "")
txt = re.sub(r"\\fcolorbox\{[^}]*\}\{[^}]*\}\{(\\includegraphics[^}]*\})\}", r"\\fbox{\1}", txt)
txt = re.sub(r"\\raisebox\{[^}]*\}\{(\\includegraphics[^}]*\})\}", r"\1", txt)
txt = re.sub(r"\\fbox\{(\\includegraphics)(\[[^\]]*\])\{([^}]*)\}\}", r"\1\2{⟦marco⟧\3}", txt)
txt = txt.replace("\\LaTeX", "LaTeX").replace("\\hfill", " ").replace("\\sloppy", "").replace("\\fussy", "")
txt = re.sub(r"\\hspace\*?\{[^}]*\}", " ", txt)
txt = re.sub(r"\\(vspace)\*?\{[^}]*\}", "", txt)
txt = re.sub(r"\\label\{[^}]*\}", lambda m: m.group(0) if m.group(0).startswith("\\label{lst") else "", txt)
# tamaños explícitos de cada imagen (en cm), como en LaTeX
TW, TH = 16.59, 22.94
def contexto(seg, lw, th):
    seg = re.sub(r"([\d.]*)\\linewidth", lambda m: f"{float(m.group(1) or 1) * lw:.3f}cm", seg)
    seg = re.sub(r"([\d.]*)\\textheight", lambda m: f"{float(m.group(1) or 1) * th:.3f}cm", seg)
    return seg
def minis(m):
    w = m.group(2); frac = re.match(r"([\d.]*)\\textwidth", w)
    lw = (float(frac.group(1) or 1) * TW) if frac else TW
    return m.group(1) + contexto(m.group(3), round(lw, 3), TH) + "\\end{minipage}"
txt = re.sub(r"(\\begin\{minipage\}(?:\[[^\]]*\])?\{([^}]*)\})(.*?)\\end\{minipage\}", minis, txt, flags=re.S)
txt = re.sub(r"@@HORIZ_INI@@(.*?)@@HORIZ_FIN@@", lambda m: "@@HORIZ_INI@@" + contexto(m.group(1), TH, TW) + "@@HORIZ_FIN@@", txt, flags=re.S)
txt = contexto(txt, TW, TH)
imagenes = []
def tam(m):
    from PIL import Image
    opts, marco, ruta = m.group(1) or "", m.group(2) or "", m.group(3)
    full = ruta if ruta.startswith("/") else str(D / ruta)
    im = Image.open(full); asp = im.height / im.width
    def val(k):
        mm = re.search(k + r"=([\d.]*)\s*(\\textwidth|cm)", opts)
        if not mm: return None
        n = float(mm.group(1) or 1)
        return n * TW if mm.group(2) == "\\textwidth" else n
    w, h = val("width"), val("height")
    if w is None and h is None: w = im.width / 72 * 2.54
    if h is not None: w = min(w, h / asp) if w else h / asp
    imagenes.append({"ruta": full, "w": round(w, 3), "h": round(w * asp, 3), "marco": bool(marco)})
    return f"\\includegraphics{{{marco}{full}}}"
txt = re.sub(r"\\includegraphics(\[[^\]]*\])?\{(⟦marco⟧)?([^}]*)\}", tam, txt)
import json; json.dump(imagenes, open(W / "imagenes.json", "w"), indent=0)

# especificación de columnas de cada tabular (en orden)
def columnas(spec):
    out, i, al, tt = [], 0, None, False
    while i < len(spec):
        c = spec[i]
        if c in "|": i += 1; continue
        if c in ">@<":
            j0 = i
            j = i + 1; nivel = 0
            while True:
                if spec[j] == "{": nivel += 1
                elif spec[j] == "}":
                    nivel -= 1
                    if nivel == 0: break
                j += 1
            if c == ">":
                pref = spec[j0:j]
                al = "center" if "centering" in pref else ("right" if "raggedleft" in pref else None)
                tt = "ttfamily" in pref
            i = j + 1; continue
        if c in "lcr": out.append({"tipo": c, "al": {"l": None, "c": "center", "r": "right"}[c]}); i += 1; continue
        if c in "pmb":
            j = spec.index("}", i); arg = spec[i + 2:j]
            mm = re.match(r"([\d.]*)\s*(\\textwidth|cm)", arg)
            w = float(mm.group(1) or 1) * (TW if mm.group(2) != "cm" else 1)
            out.append({"tipo": "p", "w": round(w, 3), "al": al, "tt": tt}); al = None; tt = False; i = j + 1; continue
        i += 1
    return out
tabs = []
estir = []
for m in re.finditer(r"\\begin\{tabular\}\{", txt):
    antes = txt[max(0, m.start() - 600):m.start()]
    k = antes.rfind("\\begin{table}")
    mm = re.findall(r"\\arraystretch\}\{([\d.]+)\}", antes[k:] if k >= 0 else "")
    estir.append(float(mm[-1]) if mm else 1.0)
    i = m.end(); nivel = 1; j = i
    while nivel:
        if txt[j] == "{": nivel += 1
        elif txt[j] == "}": nivel -= 1
        j += 1
    tabs.append({"cols": columnas(txt[i:j - 1]), "estira": estir[-1]})
json.dump(tabs, open(W / "tablas.json", "w"))
print("tabulares:", len(tabs))
pre = (D / "preambulo.tex").read_text()
doc = "\\documentclass{article}\n\\begin{document}\n" + txt.split("\\begin{document}", 1)[-1]
# pandoc pierde el contenido de columnas >{\\centering\\arraybackslash}p{..}: se quita el prefijo (la alineación va en tablas.json)
def limpiar_spec(m):
    i = m.end(); nivel = 1; j = i
    while nivel:
        if doc[j] == "{": nivel += 1
        elif doc[j] == "}": nivel -= 1
        j += 1
    return m.group(0) + "\x00" + str(j)
partes, pos = [], 0
for m in re.finditer(r"\\begin\{tabular\}\{", doc):
    i = m.end(); nivel = 1; j = i
    while nivel:
        if doc[j] == "{": nivel += 1
        elif doc[j] == "}": nivel -= 1
        j += 1
    spec = doc[i:j - 1]
    while ">{" in spec:
        a = spec.index(">{"); k = a + 1; nivel = 0
        while True:
            if spec[k] == "{": nivel += 1
            elif spec[k] == "}":
                nivel -= 1
                if nivel == 0: break
            k += 1
        spec = spec[:a] + spec[k + 1:]
    partes.append(doc[pos:i] + spec); pos = j - 1
partes.append(doc[pos:]); doc = "".join(partes)
(W / "entrada.tex").write_text(doc)
print("tikz:", n)
