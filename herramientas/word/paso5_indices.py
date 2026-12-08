"""Lee los títulos de los índices de LaTeX y los números de página que calcula LibreOffice para el .docx."""
import json, re, subprocess, sys
docx = sys.argv[1]
subprocess.run(["timeout", "400", "python3", "lo_indices.py", docx, "idx.json", "_idx.pdf"], check=True)
lo = json.load(open("idx.json"))
def leer(archivo):
    out = []
    for l in open(archivo, encoding="utf-8"):
        m = re.match(r"\\contentsline \{(\w+)\}\{(.*)\}\{([^{}]*)\}\{[^{}]*\}%?\s*$", l.strip())
        if not m: continue
        tipo, cuerpo = m.group(1), m.group(2)
        n = re.match(r"\\numberline \{([^}]*)\}(.*)$", cuerpo)
        num, tit = (n.group(1), n.group(2)) if n else ("", cuerpo)
        tit = re.sub(r"^\{\\ignorespaces (.*)\}$", r"\1", tit)
        out.append([tipo, num, tit])
    return out
fuentes = {"@@TOC@@": "main.toc", "@@LOF@@": "main.lof", "@@LOT@@": "main.lot", "@@LOL@@": "main.lol"}
orden = ["@@TOC@@", "@@LOF@@", "@@LOT@@", "@@LOL@@"]
res = {}
for clave, item in zip(orden, lo):
    lat = leer(fuentes[clave])
    pags = [l.rsplit("\t", 1)[-1] for l in item["texto"].split("\n") if l.strip()]
    print(clave, len(lat), len(pags))
    if len(lat) != len(pags): print("  diferencia de cantidad!")
    res[clave] = [e + [p] for e, p in zip(lat, pags)]
json.dump(res, open("indices.json", "w"), ensure_ascii=False, indent=0)

# LaTeX numera cada código por la página donde EMPIEZA (LibreOffice usa la de la leyenda, al final):
import zipfile
from lxml import etree
W_ = "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"
raiz = etree.fromstring(zipfile.ZipFile(docx).read("word/document.xml"))
cuerpo = raiz.find(W_ + "body")
primeras = []
for el in cuerpo:
    if el.tag == W_ + "tbl" and el.find(".//" + W_ + "pStyle[@" + W_ + "val='CodigoLinea']") is not None:
        sig = el.getnext()
        es = sig.find(W_ + "pPr/" + W_ + "pStyle") if sig is not None else None
        if es is not None and es.get(W_ + "val") == "LeyendaCodigo":
            filas_ = [" ".join("".join(tr.findall(W_ + "tc")[-1].itertext()).split()) for tr in el.findall(W_ + "tr")[:6]]
            mejor = max(filas_, key=lambda t: sum(ch.isalnum() for ch in t))
            primeras.append(mejor[:28])
n = int(re.search(r"Pages:\s+(\d+)", subprocess.run(["pdfinfo", "_idx.pdf"], capture_output=True, text=True).stdout).group(1))
txt = [" ".join(subprocess.run(["pdftotext", "-f", str(i), "-l", str(i), "_idx.pdf", "-"], capture_output=True, text=True).stdout.split()) for i in range(1, n + 1)]
inicio = next(i for i, t in enumerate(txt) if "MARCO LÓGICO" in t and i > 6)
if len(primeras) == len(res["@@LOL@@"]):
    desde = inicio
    for e, linea in zip(res["@@LOL@@"], primeras):
        cap = next((i for i in range(desde, n) if f"Código {e[1]}:" in txt[i]), None)
        if cap is None: continue
        for i in range(max(desde, cap - 15), cap + 1):
            if linea in txt[i]:
                e[3] = str(i - inicio + 1); break
        desde = cap
    json.dump(res, open("indices.json", "w"), ensure_ascii=False, indent=0)
    print("LOL por inicio de código: ok")
else:
    print("LOL: no coincide la cantidad", len(primeras), len(res["@@LOL@@"]))
