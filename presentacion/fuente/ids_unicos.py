"""Da un id unico a cada forma de cada diapositiva (pptxgenjs a veces repite ids y
PowerPoint 2016 pide reparar). Si se repite un id, lo conserva la forma animada
(nombre a<N>_...) porque la animacion la apunta por ese id."""
import re, sys, zipfile, shutil
src, dst = sys.argv[1], sys.argv[2]
tmp = dst + ".tmp"
PAT = re.compile(r'<p:cNvPr id="(\d+)" name="([^"]*)"')
with zipfile.ZipFile(src) as zi, zipfile.ZipFile(tmp, "w", zipfile.ZIP_DEFLATED) as zo:
    for it in zi.infolist():
        if it.filename.endswith("/"):
            continue  # entradas de carpeta: PowerPoint/OneDrive las rechazan
        d = zi.read(it.filename)
        if re.fullmatch(r"ppt/slides/slide\d+\.xml", it.filename):
            x = d.decode("utf-8")
            formas = PAT.findall(x)
            dueno = {}
            for i, nombre in formas:  # la forma animada tiene prioridad sobre el id
                if i not in dueno or (re.match(r"a\d+_", nombre) and not re.match(r"a\d+_", dueno[i])):
                    dueno[i] = nombre
            usados = set(); sig = [max([int(i) for i, _ in formas] + [1]) + 1000]
            def f(m):
                i, nombre = m.group(1), m.group(2)
                if dueno.get(i) == nombre and i not in usados:
                    usados.add(i); return m.group(0)
                sig[0] += 1
                return f'<p:cNvPr id="{sig[0]}" name="{nombre}"'
            x = PAT.sub(f, x); d = x.encode("utf-8")
        zo.writestr(it, d)
shutil.move(tmp, dst)
