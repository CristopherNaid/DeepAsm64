// Archivo original: presentacion/fuente/README.md
// (copia en texto; el archivo que se edita y ejecuta es el original)

# Fuente de la presentación

La presentación se genera con [PptxGenJS](https://gitbrent.github.io/PptxGenJS/):

```bash
cd presentacion/fuente
npm install pptxgenjs react react-dom react-icons sharp
node deck.js                                   # crea DeepAsm64_Presentacion.pptx
python3 animar.py DeepAsm64_Presentacion.pptx DeepAsm64_Presentacion.pptx $(cat secciones.txt)   # agrega transiciones y animaciones
```

Para cambios pequeños (un texto, un color) es más simple editar directamente el `.pptx` en PowerPoint.
