@echo off
title DeepAsm 64 - Tutor IA local
echo Configurando Ollama para la presentacion...
setx OLLAMA_ORIGINS "*" >nul
set OLLAMA_ORIGINS=*
taskkill /IM "ollama app.exe" /F >nul 2>&1
taskkill /IM ollama.exe /F >nul 2>&1
start "Ollama" /min ollama serve
timeout /t 4 >nul
ollama list | find "qwen2.5" >nul || ollama pull qwen2.5:3b
start "" "%~dp0DeepAsm64_Presentacion_Interactiva.html"
echo Listo. Deja esta ventana abierta durante la feria.
