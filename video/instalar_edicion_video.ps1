# Instala las herramientas para editar el video explicativo de DeepAsm 64.
# Ejecutar en PowerShell:  powershell -ExecutionPolicy Bypass -File instalar_edicion_video.ps1
$ErrorActionPreference = "Continue"
Write-Host "1/5 FFmpeg (cortar, unir, mezclar audio)"; winget install --id Gyan.FFmpeg -e --accept-source-agreements --accept-package-agreements
Write-Host "2/5 Node.js LTS (para Remotion)";          winget install --id OpenJS.NodeJS.LTS -e --accept-source-agreements --accept-package-agreements
Write-Host "3/5 Python + Manim (animaciones matematicas)"; winget install --id Python.Python.3.12 -e --accept-source-agreements --accept-package-agreements
Write-Host "4/5 Editor de video gratis con timeline (para poner tu voz)"; winget install --id Kdenlive.Kdenlive -e --accept-source-agreements --accept-package-agreements
Write-Host "5/5 Proyecto Remotion con las skills para Claude"
Set-Location $PSScriptRoot
if (-not (Test-Path "remotion-deepasm")) { npx create-video@latest --yes --blank remotion-deepasm }
Set-Location "$PSScriptRoot\remotion-deepasm"; npm install; npx remotion skills add
pip install manim edge-tts
Write-Host "`nListo. Reinicia la terminal. Vista previa: cd video\remotion-deepasm ; npm run dev"
