@echo off
chcp 65001 >nul
title City Racer - سباق المدينة
cd /d "%~dp0game"
echo Starting City Racer...
echo.
where python >nul 2>nul
if %errorlevel%==0 (
  start "" http://localhost:8123/
  python -m http.server 8123
) else (
  where py >nul 2>nul
  if %errorlevel%==0 (
    start "" http://localhost:8123/
    py -m http.server 8123
  ) else (
    echo Python not found - opening game file directly...
    start "" index.html
  )
)
pause
