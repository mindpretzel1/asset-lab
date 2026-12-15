@echo off
rem Asset Lab: what the desktop shortcut runs. It only finds Node and hands over to the lab (node lab.js app),
rem which starts the app in the background and opens its window. This window closes by itself.
title Asset Lab
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js was not found. Install the LTS version from https://nodejs.org and try again.
  pause
  exit /b 1
)
node "%~dp0..\lab.js" app %*
if errorlevel 1 (
  echo.
  echo Asset Lab could not start. Take a picture of this window and send it to Fable.
  pause
  exit /b 1
)
