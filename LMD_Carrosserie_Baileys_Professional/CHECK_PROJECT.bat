@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>nul || (echo ERROR: Node.js missing. & pause & exit /b 1)
if not exist "node_modules" (echo Dependencies absent; tests that import Baileys may not run. Run setup first. & pause & exit /b 1)
call npm run check
if errorlevel 1 goto fail
call npm test
if errorlevel 1 goto fail
echo All project checks and tests passed.
pause
exit /b 0
:fail
echo CHECK FAILED. Review output above.
pause
exit /b 1
