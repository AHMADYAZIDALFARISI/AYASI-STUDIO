@echo off
setlocal
cd /d "%~dp0"
set "NODE=node"
if exist runtime\node.exe set "NODE=runtime\node.exe"
"%NODE%" -e "process.exit(Number(process.versions.node.split('.')[0])>=24?0:1)"
if errorlevel 1 (
 echo Install Node.js 24 or place node.exe in runtime.
 pause
 exit /b 1
)
set "PORT=3000"
start "" /b cmd /c "timeout /t 2 /nobreak >nul & start http://127.0.0.1:3000/"
"%NODE%" server.mjs
pause
