import subprocess, os
from PIL import Image
EQ = {
 "eq_forward": r"\hat{Y} = X \cdot W + B",
 "eq_error": r"E = Y - \hat{Y}",
 "eq_b": r"B \;\leftarrow\; B + \alpha\,E",
 "eq_w": r"W \;\leftarrow\; W + \alpha\,E\,X",
 "eq_mse": r"\mathrm{MSE} = \frac{1}{n}\sum_{i=1}^{n}\left(Y_i - \hat{Y}_i\right)^{2}",
 "eq_ieee": r"v = (-1)^{s}\cdot 1.m \cdot 2^{\,e-127}",
 "eq_25": r"2.5 = (-1)^{0}\cdot 1.25 \cdot 2^{\,128-127}",
 "eq_bm25": r"w(t,p) = \mathrm{IDF}(t)\cdot\frac{f_{t,p}\,(k_1+1)}{f_{t,p}+k_1\!\left(1-b+b\,\frac{|p|}{\overline{|p|}}\right)}",
 "eq_idf": r"\mathrm{IDF}(t) = \ln\!\left(1+\frac{N-n_t+0.5}{n_t+0.5}\right)",
 "eq_punto": r"s(q,p) = \sum_{i=1}^{2308} q_i\,p_i",
 "eq_tiempo": r"t_{ms} = \frac{c_{fin}-c_{ini}}{f_{TSC}}\times 1000",
 "eq_meta": r"Y = 2.5\,X + 1",
}
COL = {"eq_25": "0B2E5C"}
for k, e in EQ.items():
    col = COL.get(k, "1B2430")
    tex = r"""\documentclass[border=4pt]{standalone}
\usepackage{amsmath}\usepackage{xcolor}\usepackage{lmodern}
\begin{document}\color[HTML]{%s}$\displaystyle %s$\end{document}""" % (col, e)
    open(k + ".tex", "w").write(tex)
    subprocess.run(["pdflatex", "-interaction=nonstopmode", k + ".tex"], stdout=subprocess.DEVNULL, check=True)
    subprocess.run(["pdftocairo", "-png", "-transp", "-r", "600", "-singlefile", k + ".pdf", k], check=True)
    im = Image.open(k + ".png"); print(k, im.size)
