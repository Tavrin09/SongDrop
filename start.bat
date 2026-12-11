@echo off
title SongDrop
rem pushd, not cd: it also works when the folder is on a network share (\\pc\folder)
pushd "%~dp0"
rem Node.js installed a moment ago is not on this window's PATH yet: look in its standard folder too.
where node >nul 2>nul || if exist "%ProgramFiles%\nodejs\node.exe" set "PATH=%ProgramFiles%\nodejs;%PATH%"
where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo   Node.js is not installed.
  echo   Download the LTS version from https://nodejs.org, install it, then run this file again.
  echo.
  pause
  exit /b 1
)
rem Opens the TV in its own window; closing that window stops SongDrop.
node server.js --open
if errorlevel 1 pause
