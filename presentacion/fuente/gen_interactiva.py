"""Genera la presentación interactiva de DeepAsm 64 (un solo HTML, funciona sin internet).

Uso:  python3 gen_interactiva.py
Sale: presentacion/DeepAsm64_Presentacion_Interactiva.html
"""
import base64, io, json, pathlib
from PIL import Image

AQUI = pathlib.Path(__file__).resolve().parent
RAIZ = AQUI.parent.parent
FU = RAIZ / "feria" / "fuente" / "fuentes"
IMG = AQUI / "img"
LOGOS = RAIZ / "feria" / "logos"


def b64(ruta, max_lado=None, formato=None, calidad=82):
    im = Image.open(ruta)
    if max_lado:
        im.thumbnail((max_lado, max_lado), Image.LANCZOS)
    buf = io.BytesIO()
    if formato == "jpg":
        im.convert("RGB").save(buf, "JPEG", quality=calidad, optimize=True)
        mime = "image/jpeg"
    else:
        im.save(buf, "PNG", optimize=True)
        mime = "image/png"
    return f"data:{mime};base64," + base64.b64encode(buf.getvalue()).decode()


def fuente(nombre):
    return "data:font/woff2;base64," + base64.b64encode((FU / nombre).read_bytes()).decode()


R = {
    "escudo": b64(IMG / "escudo-ficct.png", 300),
    "logo": b64(LOGOS / "logo_deepasm64.png", 700),
    "uagrm": b64(LOGOS / "logo_uagrm.png", 400),
    "qr": b64(IMG / "qr_github.png", 600),
    "arq": b64(IMG / "arquitectura_3capas.png", 1700, "jpg"),
    "m1": b64(IMG / "movil_entrenar.png", 900, "jpg"),
    "m2": b64(IMG / "movil_ieee.png", 900, "jpg"),
    "m3": b64(IMG / "movil_prueba.png", 900, "jpg"),
    "m4": b64(IMG / "movil_velocidad.png", 900, "jpg"),
}
F = {k: fuente(v) for k, v in {
    "i4": "inter-latin-400-normal.woff2", "i5": "inter-latin-500-normal.woff2", "i6": "inter-latin-600-normal.woff2",
    "i7": "inter-latin-700-normal.woff2", "i8": "inter-latin-800-normal.woff2",
    "s7": "roboto-slab-latin-700-normal.woff2", "s8": "roboto-slab-latin-800-normal.woff2",
    "m4": "jetbrains-mono-latin-400-normal.woff2", "m7": "jetbrains-mono-latin-700-normal.woff2"}.items()}

html = (AQUI / "interactiva.html").read_text(encoding="utf-8")
for k, v in R.items():
    html = html.replace("{{IMG_" + k + "}}", v)
for k, v in F.items():
    html = html.replace("{{F_" + k + "}}", v)
import re
vec = (RAIZ / "normas" / "vectorizar.mjs").read_text(encoding="utf-8")
vec = re.sub(r"^export (const|function)", r"\1", vec, flags=re.M)
html = html.replace("{{VECTORIZAR_JS}}", vec)
html = html.replace("{{NORMAS_JSON}}", (RAIZ / "normas" / "normas.json").read_text(encoding="utf-8").replace("</", "<\\/"))
salida = RAIZ / "presentacion" / "DeepAsm64_Presentacion_Interactiva.html"
salida.write_text(html, encoding="utf-8")
print("Listo:", salida, round(salida.stat().st_size / 1e6, 1), "MB")
