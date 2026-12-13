@echo off
setlocal
title Install SongDrop
rem pushd, not cd: it also works when the folder is on a network share (\\pc\folder)
pushd "%~dp0"
set "DEST=%LOCALAPPDATA%\Programs\SongDrop"
echo.
echo   Installing SongDrop in %DEST%
echo.

where node >nul 2>nul
if not errorlevel 1 goto copy
echo   SongDrop needs Node.js (free) to run.
where winget >nul 2>nul
if errorlevel 1 goto nowinget
choice /m "  Install Node.js LTS now"
if errorlevel 2 goto nowinget
winget install -e --id OpenJS.NodeJS.LTS --accept-source-agreements --accept-package-agreements
goto copy
:nowinget
echo   Install the LTS version from https://nodejs.org before you start SongDrop.
start "" https://nodejs.org

:copy
rem Copies the game; your song fixes, problem list and playlist (fixes.json, problems.json, custom.json) are kept on an update.
robocopy "%~dp0." "%DEST%" /E /XF install.bat /NFL /NDL /NJH /NJS /NP >nul
if errorlevel 8 (
  echo   Copying failed. Close SongDrop if it is running and try again.
  pause
  exit /b 1
)

powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "$s = New-Object -ComObject WScript.Shell; foreach ($d in [Environment]::GetFolderPath('Desktop'), [Environment]::GetFolderPath('Programs')) {" ^
  "$l = $s.CreateShortcut((Join-Path $d 'SongDrop.lnk')); $l.TargetPath = '%DEST%\start.bat'; $l.WorkingDirectory = '%DEST%';" ^
  "$l.WindowStyle = 7; $l.IconLocation = '%DEST%\songdrop.ico'; $l.Description = 'SongDrop party music game'; $l.Save() }" ^
  "$u = $s.CreateShortcut((Join-Path ([Environment]::GetFolderPath('Programs')) 'Uninstall SongDrop.lnk')); $u.TargetPath = '%DEST%\uninstall.bat';" ^
  "$u.WorkingDirectory = '%DEST%'; $u.Description = 'Remove SongDrop'; $u.Save()"

echo.
echo   Done. Start SongDrop from the desktop or the Start menu.
echo   SongDrop is installed in %DEST%
echo   To remove it: Start menu, "Uninstall SongDrop" (or uninstall.bat in that folder).
echo   The first time, Windows may ask to allow network access: click Allow (private networks), so phones can join.
echo.
choice /m "  Start SongDrop now"
if errorlevel 2 exit /b 0
start "" /min "%DEST%\start.bat"
