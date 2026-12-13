@echo off
setlocal
title Uninstall SongDrop
set "DEST=%LOCALAPPDATA%\Programs\SongDrop"
echo.
echo   This removes SongDrop, its shortcuts and its browser window settings (Spotify login, region),
echo   including your song fixes and imported playlist. This can't be undone.
echo.
choice /m "  Uninstall SongDrop"
if errorlevel 2 exit /b 0
del "%USERPROFILE%\Desktop\SongDrop.lnk" "%APPDATA%\Microsoft\Windows\Start Menu\Programs\SongDrop.lnk" "%APPDATA%\Microsoft\Windows\Start Menu\Programs\Uninstall SongDrop.lnk" 2>nul
powershell -NoProfile -Command "Remove-Item -LiteralPath ([Environment]::GetFolderPath('Desktop') + '\SongDrop.lnk') -ErrorAction SilentlyContinue"
rmdir /s /q "%LOCALAPPDATA%\SongDrop" 2>nul
echo   SongDrop removed.
rem This file lives in the folder being removed, so the folder goes last, from a separate process.
cd /d "%TEMP%"
start "" /b cmd /c ping -n 2 127.0.0.1 ^>nul ^& rmdir /s /q "%DEST%"
