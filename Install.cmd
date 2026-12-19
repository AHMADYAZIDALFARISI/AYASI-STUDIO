@echo off
setlocal
cd /d "%~dp0"
set "DEST=%LOCALAPPDATA%\AYASI-Studio"
if exist "%DEST%\server.mjs" (
 echo Existing installation detected. Preserve data and update manually.
 pause
 exit /b 1
)
robocopy . "%DEST%" /E /XD data .git node_modules
if errorlevel 8 (
 pause
 exit /b 1
)
powershell -NoProfile -Command "$w=New-Object -ComObject WScript.Shell; $s=$w.CreateShortcut([Environment]::GetFolderPath('Desktop')+'\AYASI Studio.lnk'); $s.TargetPath=$env:DEST+'\Start.cmd'; $s.WorkingDirectory=$env:DEST; $s.Save()"
call "%DEST%\Start.cmd"
