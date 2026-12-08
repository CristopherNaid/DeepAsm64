"""Utilidades de render con Chromium (Playwright): HTML/SVG -> PNG y PDF."""
import asyncio, pathlib
from playwright.async_api import async_playwright

RAIZ = pathlib.Path(__file__).resolve().parent.parent
CSS = (RAIZ / "fuentes" / "fuentes.css").as_uri()

def html_svg(svg, fondo="transparent"):
    return f'''<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="{CSS}">
<style>html,body{{margin:0;background:{fondo}}} svg{{display:block}}</style></head><body>{svg}</body></html>'''

async def _svg_a_png(svg_texto, salida_png, ancho_px, fondo, pdf_cm=None):
    async with async_playwright() as p:
        b = await p.chromium.launch(args=["--allow-file-access-from-files"])
        import re
        vb = [float(x) for x in re.search(r'viewBox="([^"]+)"', svg_texto).group(1).split()]
        alto_px = round(ancho_px * vb[3] / vb[2])
        svg = re.sub(r'<svg([^>]*?) width="[^"]*" height="[^"]*"', rf'<svg\1 width="{ancho_px}" height="{alto_px}"', svg_texto, count=1)
        pg = await b.new_page(viewport={"width": ancho_px, "height": alto_px})
        (RAIZ / "out").mkdir(exist_ok=True); tmp = RAIZ / "out" / "_tmp.html"
        tmp.write_text(html_svg(svg, fondo))
        await pg.goto(tmp.as_uri()); await pg.evaluate("document.fonts.ready"); await pg.wait_for_timeout(300)
        await pg.screenshot(path=str(salida_png), omit_background=(fondo == "transparent"))
        if pdf_cm:
            w = pdf_cm; h = w * vb[3] / vb[2]
            svg2 = re.sub(r'<svg([^>]*?) width="[^"]*" height="[^"]*"', rf'<svg\1 width="{w}cm" height="{h}cm"', svg_texto, count=1)
            tmp.write_text(html_svg(svg2, "transparent"))
            await pg.goto(tmp.as_uri()); await pg.evaluate("document.fonts.ready"); await pg.wait_for_timeout(300)
            await pg.pdf(path=str(salida_png).replace(".png", ".pdf"), width=f"{w}cm", height=f"{h}cm", print_background=True)
        await b.close()

def svg_a_png(svg_archivo, salida_png, ancho_px=2000, fondo="transparent", pdf_cm=None):
    asyncio.run(_svg_a_png(pathlib.Path(svg_archivo).read_text(), salida_png, ancho_px, fondo, pdf_cm))

async def _pagina(html_archivo, salida, ancho_px, alto_px, escala, pdf_cm=None):
    async with async_playwright() as p:
        b = await p.chromium.launch(args=["--allow-file-access-from-files"])
        pg = await b.new_page(viewport={"width": ancho_px, "height": alto_px}, device_scale_factor=escala)
        await pg.goto(pathlib.Path(html_archivo).resolve().as_uri()); await pg.evaluate("document.fonts.ready"); await pg.wait_for_timeout(500)
        if salida.endswith(".png"):
            await pg.screenshot(path=salida, full_page=True)
        if pdf_cm:
            await pg.pdf(path=salida.replace(".png", ".pdf"), width=f"{pdf_cm[0]}cm", height=f"{pdf_cm[1]}cm", print_background=True)
        await b.close()

def pagina(html_archivo, salida, ancho_px, alto_px, escala=1, pdf_cm=None):
    asyncio.run(_pagina(html_archivo, salida, ancho_px, alto_px, escala, pdf_cm))
