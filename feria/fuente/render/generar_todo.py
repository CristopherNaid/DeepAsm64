"""Regenera logos, QR, banner (60 x 120 cm) y tríptico de DeepAsm 64.

Requisitos: pip install playwright qrcode numpy  y  python -m playwright install chromium
            (pdftocairo, de poppler-utils, para los SVG de los logos con el texto en curvas)
Uso:        python generar_todo.py      (desde esta carpeta o cualquier otra)
Resultados: feria/logos, feria/banner y feria/triptico
"""
import pathlib, runpy, subprocess, sys
AQUI = pathlib.Path(__file__).resolve().parent
FERIA = AQUI.parent.parent
sys.path.insert(0, str(AQUI))
from util import svg_a_png, pagina

runpy.run_path(str(AQUI / "gen_logo.py"))
runpy.run_path(str(AQUI / "gen_qr.py"))
runpy.run_path(str(AQUI / "exportar_logos.py"))
svg_a_png(AQUI.parent / "logos" / "qr_github.svg", FERIA / "logos" / "qr_github.png", 1600, "#ffffff", pdf_cm=10)

runpy.run_path(str(AQUI / "gen_banner.py"))
(FERIA / "banner").mkdir(exist_ok=True)
pagina(str(AQUI.parent / "banner" / "banner.html"), str(FERIA / "banner" / "Banner_DeepAsm64_60x120.png"), 2268, 4536, 1.0417, pdf_cm=(60, 120))

runpy.run_path(str(AQUI / "gen_triptico.py"))
(FERIA / "triptico").mkdir(exist_ok=True)
pdf = FERIA / "triptico" / "Triptico_DeepAsm64.pdf"
subprocess.run([sys.executable, str(AQUI / "pdf_triptico.py"), str(pdf)], check=True)
print("Listo: logos, banner y tríptico en", FERIA)
