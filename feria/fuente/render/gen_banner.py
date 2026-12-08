"""Banner 60 x 120 cm de DeepAsm 64 (banner/banner.html -> PDF a tamaño real + PNG de vista previa)."""
import pathlib, re, sys
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from util import pagina
R = pathlib.Path(__file__).resolve().parent.parent
NUMERO_PROYECTO = "123"          # escriba aquí el número asignado, p. ej. "31"

def svg(nombre, clase=""):
    t = (R / "logos" / f"{nombre}.svg").read_text()
    t = re.sub(r'<svg([^>]*?) width="[^"]*" height="[^"]*"', rf'<svg\1 class="{clase}"', t, count=1)
    return t.replace('id="c"', f'id="c_{clase}"').replace('url(#c)', f'url(#c_{clase})')

ondas_arriba = '''<svg class="ondas" viewBox="0 0 600 110" preserveAspectRatio="none">
  <path d="M0,0 H600 V52 C470,96 330,22 190,54 C110,72 50,70 0,58 Z" fill="#12305e"/>
  <path d="M0,58 C50,70 110,72 190,54 C330,22 470,96 600,52 V64 C470,108 330,34 190,66 C110,84 50,82 0,70 Z" fill="#1b7f8c"/>
  <path d="M0,70 C50,82 110,84 190,66 C330,34 470,108 600,64 V72 C470,116 330,42 190,74 C110,92 50,90 0,78 Z" fill="#f39a1e"/>
</svg>'''
ondas_abajo = '''<svg class="ondas abajo" viewBox="0 0 600 110" preserveAspectRatio="none">
  <path d="M0,110 H600 V58 C470,14 330,88 190,56 C110,38 50,40 0,52 Z" fill="#12305e"/>
  <path d="M0,52 C50,40 110,38 190,56 C330,88 470,14 600,58 V46 C470,2 330,76 190,44 C110,26 50,28 0,40 Z" fill="#1b7f8c"/>
  <path d="M0,40 C50,28 110,26 190,44 C330,76 470,2 600,46 V38 C470,-6 330,68 190,36 C110,18 50,20 0,32 Z" fill="#f39a1e"/>
</svg>'''

html = f'''<!doctype html><html lang="es"><head><meta charset="utf-8">
<link rel="stylesheet" href="{(R/'fuentes'/'fuentes.css').as_uri()}">
<style>
@page {{ size: 600mm 1200mm; margin: 0 }}
* {{ box-sizing: border-box; margin: 0; padding: 0 }}
html, body {{ width: 600mm; height: 1200mm; background: #fff; }}
.b {{ position: relative; width: 600mm; height: 1200mm; overflow: hidden; font-family: InterL, sans-serif; color: #12305e;
      background: radial-gradient(circle at 50% 58%, #eef6f7 0, #ffffff 46%); }}
.ondas {{ position: absolute; left: 0; top: 0; width: 600mm; height: 110mm; }}
.ondas.abajo {{ top: auto; bottom: 0; }}
.iicct {{ position: absolute; left: 95mm; top: 96mm; width: 410mm; height: auto; }}
.fila {{ position: absolute; left: 40mm; right: 40mm; top: 268mm; height: 150mm; display: flex; align-items: center; justify-content: space-between; }}
.uagrm {{ width: 250mm; height: auto; margin-left: 12mm; }}
.ficct {{ height: 150mm; filter: drop-shadow(0 2mm 3mm rgba(0,0,0,.18)); margin-right: 22mm; }}
.titulo {{ position: absolute; left: 0; right: 0; top: 436mm; height: 132mm; background: #12305e; color: #fff; text-align: center; padding-top: 14mm; }}
.titulo::before, .titulo::after {{ content: ""; position: absolute; left: 0; right: 0; height: 5mm; background: linear-gradient(90deg, #1b7f8c 0 50%, #f39a1e 50% 100%); }}
.titulo::before {{ top: -5mm }} .titulo::after {{ bottom: -5mm }}
.titulo .bin {{ position: absolute; inset: 0; overflow: hidden; font-family: Mono; font-size: 7mm; line-height: 9.5mm; color: rgba(255,255,255,.07); word-break: break-all; padding: 2mm 4mm; text-align: left }}
.titulo h1, .titulo p {{ position: relative }}
.titulo h1 {{ font-family: Slab; font-weight: 900; font-size: 74mm; line-height: 1; letter-spacing: .5mm }}
.titulo p {{ font-family: HerosCn; font-weight: 700; font-size: 18.5mm; letter-spacing: 1.6mm; color: #f8b04a; margin-top: 7mm }}
.logo {{ position: absolute; left: 132mm; top: 588mm; width: 336mm; height: 336mm; filter: drop-shadow(0 3mm 5mm rgba(18,48,94,.25)); }}
.desc {{ position: absolute; left: 40mm; top: 942mm; width: 345mm; font-size: 17.2mm; line-height: 1.22; font-weight: 700; color: #12305e; }}
.desc b {{ color: #1b7f8c }}
.num {{ position: absolute; right: 38mm; top: 945mm; width: 160mm; height: 104mm; background: #2f3a44; border-radius: 16mm 16mm 16mm 16mm; color: #fff; text-align: center; padding-top: 10mm; font-family: Slab; }}
.num .e {{ font-weight: 800; font-size: 13.5mm; line-height: 1.08; letter-spacing: .3mm }}
.num .n {{ font-weight: 900; font-size: 46mm; line-height: 1.05; margin-top: 2mm; color: #fff }}
.num .linea {{ width: 96mm; height: 0; border-bottom: 1.4mm solid #f39a1e; margin: 28mm auto 0 }}
.pie {{ position: absolute; left: 40mm; right: 38mm; top: 1050mm; height: 128mm; display: flex; gap: 10mm; z-index: 2 }}
.tarjeta {{ background: #fff; border-radius: 12mm; box-shadow: 0 2mm 6mm rgba(18,48,94,.28); }}
.qrcaja {{ width: 128mm; height: 128mm; padding: 6mm; border: 2.4mm solid #1b7f8c; flex: none }}
.qrcaja svg {{ width: 100%; height: 100%; display: block }}
.info {{ flex: 1; padding: 12mm 14mm; display: flex; flex-direction: column; justify-content: center; gap: 4mm; border-left: 3mm solid #f39a1e }}
.info .a {{ font-family: Slab; font-weight: 800; font-size: 15mm; line-height: 1.1; color: #12305e }}
.info .u {{ display: flex; align-items: center; gap: 3mm; font-weight: 700; font-size: 11mm; color: #1b7f8c }}
.info .u svg {{ width: 11mm; height: 11mm; flex: none }}
.info .m {{ font-size: 9.6mm; line-height: 1.3; color: #3b4652 }}
.ondas.abajo {{ z-index: 1 }}
</style></head><body><div class="b">
{ondas_arriba}
{svg("logo_iicct", "iicct")}
<div class="fila">{svg("logo_uagrm", "uagrm")}<img class="ficct" src="{(R/'logos'/'escudo_ficct_hd.png').as_uri()}"></div>
<div class="titulo"><div class="bin">__BIN__</div><h1>DeepAsm 64</h1><p>MOTOR DE IA EN ENSAMBLADOR x86-64</p></div>
{svg("logo_deepasm64", "logo")}
<div class="desc">Perceptrón programado en <b>ensamblador x86-64 puro</b> con instrucciones SSE, que muestra cómo aprende una neurona a nivel de <b>bits, registros e IEEE&nbsp;754</b>.</div>
<div class="num"><div class="e">NÚMERO DE<br>PROYECTO:</div>{('<div class="n">'+NUMERO_PROYECTO+'</div>') if NUMERO_PROYECTO else '<div class="linea"></div>'}</div>
__PIE__
{ondas_abajo}
</div></body></html>'''

pie = f'''<div style="position:absolute;left:40mm;top:1100mm;width:520mm;height:0"></div>'''
pie = f'''<div class="pie">
  <div class="tarjeta qrcaja">{svg("qr_github","qr")}</div>
  <div class="tarjeta info">
    <div class="a">Escanea el código y prueba DeepAsm 64</div>
    <div class="u">{svg("github_mark","gh")}github.com/CristopherNaid/DeepAsm64</div>
    <div class="m">Programación Ensamblador (INF221), FICCT – UAGRM<br>Tutor: MSc. Ing. Valentín Guzmán Flores</div>
  </div>
</div>'''
html = html.replace("__PIE__", pie)
import random
random.seed(64)
bits = " ".join("".join(random.choice("01") for _ in range(8)) for _ in range(240))
html = html.replace("__BIN__", "movss xmm1, [w] &nbsp; mulss xmm1, xmm0 &nbsp; addss xmm1, xmm2 &nbsp; " + bits)
(R / "banner").mkdir(exist_ok=True)
(R / "banner" / "banner.html").write_text(html)
