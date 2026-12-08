// Archivo original: herramientas/README.md
// (copia en texto; el archivo que se edita y ejecuta es el original)

# Herramientas (uso interno, no van a GitHub)

- `carta/`: carta de reincorporación a la Feria (para el Lic. Edwin Vargas Yapura, Jefe de la Dirección de Investigación FICCT), credenciales y firmas.
  - `python credenciales.py` regenera `cred/*.png`.
  - `carta.tex` y `cred.tex` se compilan con pdflatex (en WSL). Los PDF finales están en `entrega/`.
- `word/`: convierte la documentación LaTeX a Word.
  - Se corre en WSL con pandoc, LibreOffice y TeX: `python paso_ref.py`, después `paso1_tikz.py` hasta `paso5_indices.py`, en ese orden.
  - El Word final ya está en `ENTREGABLES/2. Documento/`. Para cambios chicos, conviene editar ese `.docx` en Word directamente.
