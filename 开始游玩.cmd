@echo off
setlocal
cd /d "%~dp0"
if not exist node_modules\.bin\vite.cmd (
  call npm ci --no-audit --no-fund
  if errorlevel 1 exit /b 1
)
call npm run dev -- --open
