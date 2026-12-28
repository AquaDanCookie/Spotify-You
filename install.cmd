@echo off
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0install.ps1" %*
set "code=%errorlevel%"
rem Keep the window open when the file was double-clicked.
echo "%cmdcmdline:"=%" | find /i "%~nx0" >nul && pause
exit /b %code%
