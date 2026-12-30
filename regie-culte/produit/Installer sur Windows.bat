@echo off
chcp 65001 >nul
if not exist "%~dp0installation\installer-windows.ps1" (
  echo Le dossier est encore compresse. Clic droit sur le fichier zip, "Extraire tout", puis recommencez.
  pause
  exit /b 1
)
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0installation\installer-windows.ps1"
echo.
pause
