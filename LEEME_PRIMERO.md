# LÉEME PRIMERO — Cómo pasar DeepAsm 64 al nuevo chat

## 1. Descomprimir
Descomprime el zip para que quede **`C:\DeepAsm64`**. Adentro tiene que estar este archivo y `CLAUDE.md`.
Si queda `C:\DeepAsm64\DeepAsm64\...`, mueve la carpeta de adentro un nivel arriba.

## 2. Abrir el chat nuevo conectado a la carpeta
1. Abre la app de escritorio de Claude.
2. Inicia un chat nuevo y **conecta / elige la carpeta `C:\DeepAsm64`**.
3. Activa el uso de la computadora (y el navegador) cuando Claude lo pida.
4. Copia y pega el contenido de **`PRIMER_MENSAJE_PARA_CLAUDE.txt`** como primer mensaje.

Claude lee `CLAUDE.md` solo y carga la skill de `.claude/skills/`. Ahí está todo el contexto: equipo, número 123, cifras, comandos y reglas.

## 3. Programas a instalar (si faltan)
Claude puede instalarlos por ti. En PowerShell **como administrador**:

```powershell
winget install OpenJS.NodeJS.LTS
winget install Python.Python.3.12
winget install Git.Git
winget install Ollama.Ollama
winget install TheDocumentFoundation.LibreOffice   # opcional: convertir pptx/docx a PDF
wsl --install -d Ubuntu                            # reinicia la PC después
```

Dentro de **Ubuntu (WSL)**, para el motor NASM y la documentación LaTeX:

```bash
sudo apt update
sudo apt install -y nasm build-essential nodejs npm texlive-latex-recommended texlive-latex-extra texlive-fonts-recommended texlive-lang-spanish
```

La IA local:

```powershell
ollama pull qwen2.5:3b      # PC de 8 GB de RAM (1.9 GB de descarga)
ollama pull qwen2.5:1.5b    # PC de 4 GB de RAM (986 MB)
```

Para usarla en la presentación, haz doble clic en `presentacion\iniciar_tutor_ia.bat` (pone `OLLAMA_ORIGINS=*` y abre la presentación).

La guía completa, paso a paso y con problemas frecuentes, está en `docs\GUIA_INSTALACION_DESDE_CERO.pdf`.

## 4. Lo que ya está listo (carpeta `ENTREGABLES`)
| Carpeta | Contenido |
|---|---|
| 1. Presentacion | PowerPoint de 39 diapositivas con animaciones (incluye la aplicación del Estatuto y del Reglamento), PDF, presentación interactiva HTML |
| 2. Documento | Documentación en Word y PDF (108 páginas, N.º 123) |
| 3. Credenciales | Las 5 credenciales (PDF para imprimir + PNG) |
| 4. Banner | 60×120 cm (PDF + PNG) |
| 5. Logo | PNG, PDF, SVG |
| 6. Triptico | PDF + caras exterior e interior |

## 5. Ojo con GitHub
- **No subas** `ENTREGABLES/`, `herramientas/carta/` (firmas, fotos, teléfonos), `.env` ni `.pem`. El `.gitignore` ya los excluye.
- Las claves de Supabase `service_role` y `TOKEN_PUENTE` van solo en el servidor (AWS).
