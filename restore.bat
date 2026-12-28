@echo off
REM Restore a backup SQL file into the family-budget database.
REM Usage: drag a .sql backup file onto this file, or run: restore.bat backups\budget-....sql
if "%~1"=="" (
  echo Drag a backup .sql file onto restore.bat, or run: restore.bat path\to\backup.sql
  pause
  exit /b 1
)
echo WARNING: this replaces the current database content with %~1
set /p CONFIRM=Type YES to continue:
if not "%CONFIRM%"=="YES" (
  echo Cancelled.
  pause
  exit /b 0
)
docker compose exec -T db psql -U budget -d budget -c "DROP SCHEMA public CASCADE; CREATE SCHEMA public;"
docker compose exec -T db psql -U budget -d budget < "%~1"
echo Restore done. Restart with start.bat if needed.
pause
