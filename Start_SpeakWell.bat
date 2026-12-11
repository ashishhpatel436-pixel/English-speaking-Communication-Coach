@echo off
cd /d "%~dp0english-communication-coach"
where python >nul 2>nul
if %errorlevel%==0 (
    start "" "http://localhost:8000"
    python -m http.server 8000
    goto :end
)
where py >nul 2>nul
if %errorlevel%==0 (
    start "" "http://localhost:8000"
    py -m http.server 8000
    goto :end
)
start "" "index.html"
:end
