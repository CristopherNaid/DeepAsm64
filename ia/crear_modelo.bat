@echo off
chcp 65001 >nul
echo === Creando el modelo propio "deepasm-normas" en Ollama ===
where ollama >nul 2>nul || (echo Ollama no esta instalado. Instalalo con: winget install Ollama.Ollama & pause & exit /b 1)
ollama pull qwen2.5:3b
ollama create deepasm-normas -f "%~dp0Modelfile"
echo.
echo Listo. Para usarlo con la pagina: cerrar Ollama y abrirlo con OLLAMA_ORIGINS=*  (usa presentacion\iniciar_tutor_ia.bat)
echo La pagina elige solo el modelo "deepasm-normas".
pause
