"""Da un id unico a cada forma de cada diapositiva (pptxgenjs a veces repite ids; PowerPoint 2016 pide reparar)."""
import re, sys, zipfile, shutil
src, dst = sys.argv[1], sys.argv[2]
tmp = dst + ".tmp"
with zipfile.ZipFile(src) as zi, zipfile.ZipFile(tmp, "w", zipfile.ZIP_DEFLATED) as zo:
    for it in zi.infolist():
        d = zi.read(it.filename)
        if re.fullmatch(r"ppt/slides/slide\d+\.xml", it.filename):
            x = d.decode("utf-8"); vistos = set(); sig = [1000]
            def f(m):
                i = m.group(1)
                if i in vistos:
                    sig[0] += 1; i = str(sig[0])
                vistos.add(i)
                return f'<p:cNvPr id="{i}"'
            x = re.sub(r'<p:cNvPr id="(\d+)"', f, x); d = x.encode("utf-8")
        zo.writestr(it, d)
shutil.move(tmp, dst)
