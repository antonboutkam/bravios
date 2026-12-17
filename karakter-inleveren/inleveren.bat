@echo off
setlocal
title Bravios - karakter inleveren
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0windows.ps1" %*
set "result=%errorlevel%"
pause
exit /b %result%
