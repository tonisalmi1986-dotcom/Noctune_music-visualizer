@echo off
setlocal
title NOCTUNE Setup and Control
cd /d "%~dp0"
where pwsh >nul 2>nul
if %errorlevel%==0 (
  pwsh -NoLogo -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\noctune.ps1" %*
) else (
  powershell -NoLogo -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\noctune.ps1" %*
)
if errorlevel 1 (
  echo.
  echo NOCTUNE setup reported a problem. Review the message above.
)
pause
