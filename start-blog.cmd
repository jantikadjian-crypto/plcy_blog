@echo off
title PLCY Blog (local)
cd /d "%~dp0"

REM First run: install dependencies if they're missing.
if not exist node_modules (
  echo First run - installing dependencies. This can take a minute...
  call npm install
)

echo.
echo ============================================================
echo   PLCY Blog is starting...  ^(close this window to stop^)
echo.
echo   Public site:      http://localhost:3001
echo   Writing studio:   http://localhost:3001/admin
echo   Studio password:  plcy-admin
echo.
echo   Your browser will open. If it shows an error at first,
echo   wait for "Ready" to appear below, then refresh.
echo ============================================================
echo.

REM Open the site, then start the dev server (this window stays running).
start "" http://localhost:3001
call npm run dev
