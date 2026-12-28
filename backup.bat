@echo off
REM Backup the family-budget database to a timestamped SQL file.
setlocal
for /f %%i in ('powershell -NoProfile -Command "Get-Date -Format yyyy-MM-dd_HHmm"') do set STAMP=%%i
if not exist backups mkdir backups
docker compose exec -T db pg_dump -U budget budget > backups\budget-%STAMP%.sql
if errorlevel 1 (
  echo Backup FAILED. Is the system running? Start Docker Desktop and run start.bat first.
) else (
  echo Backup saved: backups\budget-%STAMP%.sql
  echo Keep a copy outside this computer, for example in OneDrive or Google Drive.
)
pause
