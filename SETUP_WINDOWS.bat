@echo off
setlocal
cd /d "%~dp0"
echo === LMD Carrosserie WhatsApp AI - Setup ===
where node >nul 2>nul || (echo ERROR: Node.js 20+ is required. & pause & exit /b 1)
where npm >nul 2>nul || (echo ERROR: npm not found. & pause & exit /b 1)
for /f "tokens=1" %%v in ('node -p "process.versions.node.split('.')[0]"') do set NODE_MAJOR=%%v
if %NODE_MAJOR% LSS 20 (echo ERROR: Node.js 20+ required. & pause & exit /b 1)
if not exist ".env" copy ".env.example" ".env" >nul
echo Installing dependencies...
call npm install
if errorlevel 1 (echo ERROR: npm install failed. & pause & exit /b 1)
call npm run check
if errorlevel 1 (echo ERROR: Syntax checks failed. & pause & exit /b 1)
echo Setup completed. Edit .env to configure OpenRouter API key.
pause
