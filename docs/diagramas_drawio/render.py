"""Exporta cada archivo .drawio de ./diagramas a PNG usando mxGraph (motor de draw.io) en Chromium."""
import asyncio
import os
import sys
from playwright.async_api import async_playwright

BASE = os.path.dirname(os.path.abspath(__file__))
ENTRADA = os.path.join(BASE, "diagramas")
SALIDA = sys.argv[1] if len(sys.argv) > 1 else os.path.join(BASE, "png")
os.makedirs(SALIDA, exist_ok=True)


async def main():
    async with async_playwright() as p:
        nav = await p.chromium.launch(args=["--allow-file-access-from-files"])
        pag = await nav.new_page(device_scale_factor=3, viewport={"width": 1600, "height": 1200})
        errores = []
        pag.on("pageerror", lambda e: errores.append(str(e)))
        await pag.goto("file://" + os.path.join(BASE, "render.html"))
        await pag.wait_for_function("window.dibujar !== undefined")
        for nombre in sorted(os.listdir(ENTRADA)):
            if not nombre.endswith(".drawio"):
                continue
            xml = open(os.path.join(ENTRADA, nombre), encoding="utf-8").read()
            tam = await pag.evaluate("x => window.dibujar(x)", xml)
            await pag.set_viewport_size({"width": max(400, tam["ancho"]), "height": max(300, tam["alto"])})
            await pag.wait_for_timeout(200)
            destino = os.path.join(SALIDA, nombre.replace(".drawio", ".png"))
            await pag.screenshot(path=destino, clip={"x": 0, "y": 0, "width": tam["ancho"], "height": tam["alto"]})
            print(f"{nombre}: {tam['ancho']}x{tam['alto']}")
        if errores:
            print("ERRORES:", errores)
        await nav.close()


asyncio.run(main())
