import pathlib as _pl; RAIZ_F = str(_pl.Path(__file__).resolve().parent.parent)
import asyncio, pathlib, sys
from playwright.async_api import async_playwright
async def main(salida):
    async with async_playwright() as p:
        b = await p.chromium.launch(args=["--allow-file-access-from-files"])
        pg = await b.new_page(viewport={"width": 1056, "height": 816})
        await pg.goto(pathlib.Path(RAIZ_F + '/triptico/triptico.html').as_uri()); await pg.evaluate("document.fonts.ready"); await pg.wait_for_timeout(400)
        # aviso si algún panel se desborda
        over = await pg.evaluate("[...document.querySelectorAll('.panel')].map((e,i)=>[i, e.scrollHeight - e.clientHeight])")
        print("desborde por panel (px):", over)
        await pg.pdf(path=salida, width='279.4mm', height='215.9mm', print_background=True)
        await b.close()
asyncio.run(main(sys.argv[1]))
