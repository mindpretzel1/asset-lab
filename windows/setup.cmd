@echo off
rem Asset Lab setup, for Windows. Run it once: it fetches the lab and the game side by side into "Asset Lab" in
rem your user folder, then makes the desktop and Start menu shortcuts. Git and Node must be installed first.
rem Run it again at any time: it only adds what is missing. Nothing here commits or pushes.
setlocal
title Asset Lab setup
echo.
echo  Asset Lab setup
echo.
where git >nul 2>nul
if errorlevel 1 (
  echo  Git was not found. Install "Git for Windows" from https://git-scm.com/download/win
  echo  then run this file again.
  echo.
  pause
  exit /b 1
)
where node >nul 2>nul
if errorlevel 1 (
  echo  Node.js was not found. Install the LTS version from https://nodejs.org
  echo  then run this file again.
  echo.
  pause
  exit /b 1
)
rem Run from inside a clone, this sets up that clone. Run on its own, it uses "Asset Lab" in your user folder.
set "LAB=%~dp0.."
if not exist "%LAB%\lab.js" set "LAB=%USERPROFILE%\Asset Lab\asset-lab"
if not exist "%LAB%\lab.js" (
  echo  Getting the lab...
  git clone https://github.com/mindpretzel1/asset-lab.git "%LAB%"
  if errorlevel 1 (
    echo.
    echo  The lab could not be fetched. Check the internet connection and run this file again.
    echo.
    pause
    exit /b 1
  )
)
node "%LAB%\lab.js" app --setup
if errorlevel 1 (
  echo.
  echo  Setup did not finish. Take a picture of this window and send it to Fable.
  echo.
  pause
  exit /b 1
)
echo.
pause
