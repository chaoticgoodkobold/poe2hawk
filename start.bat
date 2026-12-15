@echo off
cd /d "%~dp0"
if exist "node_modules\electron\dist\electron.exe" (
  start "" "node_modules\electron\dist\electron.exe" .
  exit /b
)
echo Electron was not found in:
echo   %CD%\node_modules\electron\dist\electron.exe
echo.
if not exist "node_modules" echo There is no node_modules folder here, so install.bat did not run in this folder or it failed.
if exist "node_modules" if not exist "node_modules\electron" echo node_modules exists but Electron is missing. Run install.bat again and check its output.
if exist "node_modules\electron" echo Electron's package is here but its download did not finish. Run install.bat again.
echo.
pause
