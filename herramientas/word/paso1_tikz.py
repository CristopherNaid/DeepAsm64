import pathlib
"""Extrae cada tikzpicture del cuerpo (excepto la carátula) y la compila aparte con el mismo preámbulo."""
import re, pathlib, subprocess
D = (pathlib.Path(__file__).resolve().parents[2] / "docs" / "documentacion")
pre = (D / "preambulo.tex").read_text()
# preámbulo para standalone: sin geometría, encabezados ni numeración de páginas
lineas = []
saltar = False
for l in pre.split("\n")[1:]:
    if re.match(r"\\(usepackage\{geometry\}|geometry|pagenumbering|setcounter\{page\}|pagestyle)", l.strip()):
        continue
    lineas.append(l)
pre_sa = "\\documentclass[12pt]{article}\n\\usepackage[paperwidth=21.59cm,paperheight=60cm,margin=2.5cm]{geometry}\n" + "\n".join(lineas) + "\n\\pagestyle{empty}\n"
cuerpo = "".join((D / f"parte{i}.tex").read_text() for i in (1, 2, 3, 4)).replace("\\input{memoria_motor}", (D / "memoria_motor.tex").read_text())
cuerpo = cuerpo[cuerpo.index("\\end{titlepage}"):]
tikz = re.findall(r"\\begin\{tikzpicture\}.*?\\end\{tikzpicture\}", cuerpo, re.S)
print(len(tikz))
for i, t in enumerate(tikz, 1):
    f = pathlib.Path(f"tikz/tikz{i:02d}.tex")
    f.write_text(pre_sa + "\n\\begin{document}\n\\noindent " + t + "\n\\end{document}\n")
    r = subprocess.run(["pdflatex", "-interaction=nonstopmode", "-halt-on-error", f.name], cwd="tikz", capture_output=True, text=True)
    if r.returncode: print(i, r.stdout[-600:]); continue
    subprocess.run(["pdftoppm", "-r", "300", "-png", "-singlefile", f"tikz{i:02d}.pdf", f"tikz{i:02d}"], cwd="tikz")
    from PIL import Image, ImageChops
    im = Image.open(f"tikz/tikz{i:02d}.png").convert("RGB")
    bb = ImageChops.difference(im, Image.new("RGB", im.size, "white")).point(lambda v: 255 if v > 8 else 0).getbbox()
    m = 14
    im = im.crop((bb[0]-m, bb[1]-m, bb[2]+m, bb[3]+m)); im.save(f"tikz/tikz{i:02d}.png")
    print(i, round(im.width/300*2.54, 2), "cm x", round(im.height/300*2.54, 2), "cm")
