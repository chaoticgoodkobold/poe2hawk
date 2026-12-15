@echo off
setlocal EnableDelayedExpansion
cd /d "%~dp0"
echo PoE2 Duo Overlay installer
echo Folder: %CD%
echo.

echo %CD% | findstr /i "\\Temp\\ \\AppData\\Local\\Temp" >nul
if not errorlevel 1 (
  echo This looks like it is running from inside the zip.
  echo Right-click the zip, choose Extract All, then run install.bat from the extracted folder.
  goto :end
)

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed or not on PATH.
  echo Install the LTS version from https://nodejs.org, then close this window and run install.bat again.
  goto :end
)
for /f "delims=" %%v in ('node -v') do echo Node %%v found.

echo.
echo Installing Electron (one time, about 100 MB)...
call npm install --no-audit --no-fund
echo.
rem Newer npm blocks package install scripts until approved. Electron needs its script to download.
if not exist "node_modules\electron\dist\electron.exe" (
  echo Approving Electron's download script for newer npm...
  call npm install-scripts approve electron
  call npm rebuild electron
)

if not exist "node_modules\electron\dist\electron.exe" (
  echo Electron's download step did not finish. Retrying it directly...
  set ELECTRON
  set "ELECTRON_SKIP_BINARY_DOWNLOAD="
  set "ELECTRON_OVERRIDE_DIST_PATH="
  set "force_no_cache=true"
  node "node_modules\electron\install.js"
  dir "node_modules\electron\dist"
)

rem Fallback: Electron's unzip step can stop silently on newer Node. Download and unzip with Windows tools.
if not exist "node_modules\electron\dist\electron.exe" (
  echo Downloading Electron directly from GitHub and unzipping with Windows tar...
  for /f "delims=" %%v in ('node -p "require('./node_modules/electron/package.json').version"') do set EV=%%v
  curl -L -o "%TEMP%\poe2-electron.zip" "https://github.com/electron/electron/releases/download/v!EV!/electron-v!EV!-win32-x64.zip"
  tar -xf "%TEMP%\poe2-electron.zip" -C "node_modules\electron\dist"
  del "%TEMP%\poe2-electron.zip"
  <nul set /p "=electron.exe" > "node_modules\electron\path.txt"
)

if exist "node_modules\electron\dist\electron.exe" (
  echo.
  echo Done. Run start.bat to launch the overlay.
) else (
  echo.
  echo Electron still did not download. Copy everything in this window and send it to me.
)

:end
echo.
pause
