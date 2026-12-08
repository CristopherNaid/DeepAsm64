#!/usr/bin/env bash
# Compila la documentación de DeepAsm 64.
# Requiere: texlive-latex-recommended texlive-latex-extra texlive-fonts-recommended texlive-lang-spanish
# (en Windows se puede subir esta carpeta a Overleaf y compilar main.tex con pdfLaTeX)
set -e
cd "$(dirname "$0")"
cat preambulo.tex parte1.tex parte2.tex parte3.tex parte4.tex > main.tex
for i in 1 2 3; do pdflatex -interaction=nonstopmode main.tex > /dev/null; done
cp main.pdf ../DeepAsm64_Documentacion.pdf
echo "Listo: docs/DeepAsm64_Documentacion.pdf"
