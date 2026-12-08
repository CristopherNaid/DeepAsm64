import pathlib as _pl; RAIZ_F = str(_pl.Path(__file__).resolve().parent.parent)
import sys, subprocess, pathlib; sys.path.insert(0, sys.path[0])
from util import svg_a_png
L = pathlib.Path(RAIZ_F + "/logos"); E = pathlib.Path(RAIZ_F + "/../logos"); E.mkdir(parents=True, exist_ok=True)
for n, ancho, cm in [("logo_deepasm64", 3000, 20), ("logo_iicct", 3000, 24), ("logo_uagrm", 2400, 16)]:
    svg_a_png(L / f"{n}.svg", E / f"{n}.png", ancho, "transparent", pdf_cm=cm)
    svg_a_png(L / f"{n}.svg", E / f"{n}_fondo_blanco.png", ancho, "#ffffff")
    # SVG con los textos convertidos en curvas (se ve igual en cualquier computadora)
    subprocess.run(["pdftocairo", "-svg", str(E / f"{n}.pdf"), str(E / f"{n}.svg")], check=True)
print("ok")
