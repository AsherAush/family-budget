@echo off
REM Start family-budget with a cloud database (CLOUD_DATABASE_URL in .env).
docker info >nul 2>&1
if errorlevel 1 (
  echo Docker Desktop is not running. Open it first, wait for the whale, then run this again.
  pause
  exit /b 1
)
findstr /b "CLOUD_DATABASE_URL=postgresql" .env >nul 2>&1
if errorlevel 1 (
  echo CLOUD_DATABASE_URL is missing in .env. Add your Neon connection string first.
  pause
  exit /b 1
)
docker compose -f docker-compose.cloud.yml up --build -d
start http://localhost:5173
echo System is up with cloud DB: http://localhost:5173
pause
