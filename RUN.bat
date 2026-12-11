@echo off
setlocal
cd /d "%~dp0"
if not exist "node_modules" (echo ERROR: Run SETUP_WINDOWS.bat first. & pause & exit /b 1)
if not exist ".env" (echo ERROR: .env missing. Run SETUP_WINDOWS.bat first. & pause & exit /b 1)
echo Starting LMD Carrosserie WhatsApp Assistant...
call npm start
echo Application stopped. Review messages above.
pause
