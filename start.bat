@echo off
chcp 65001 >nul
cd /d "%~dp0"
docker info >nul 2>&1
if errorlevel 1 (
  echo Docker Desktop is not running.
  echo Open Docker Desktop from the Start menu, wait until it is ready, then run this file again.
  pause
  exit /b 1
)
if not exist .env copy .env.example .env >nul
docker compose up --build -d
if errorlevel 1 (
  echo Something failed. Copy the error above and send it to Muse.
  pause
  exit /b 1
)
echo.
echo Family Budget is starting: http://localhost:5173
start http://localhost:5173
pause
