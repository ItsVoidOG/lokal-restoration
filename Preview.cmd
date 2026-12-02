@echo off
cd /d "%~dp0"
where py >nul 2>&1
if not errorlevel 1 (
  start "Lokal Preview" cmd /k "py -m http.server 8000 --bind 127.0.0.1"
  timeout /t 2 /nobreak >nul
  start "" http://127.0.0.1:8000/
  exit /b
)
where python >nul 2>&1
if not errorlevel 1 (
  start "Lokal Preview" cmd /k "python -m http.server 8000 --bind 127.0.0.1"
  timeout /t 2 /nobreak >nul
  start "" http://127.0.0.1:8000/
  exit /b
)
echo Python is required for this local server. Install Python or use another static HTTP server.
pause
