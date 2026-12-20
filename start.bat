@echo off
title PathFinder - CET311 Launcher
echo ============================================================
echo   PathFinder - Intelligent Pathfinding ^& Algorithm Visualizer
echo   CET311 Analysis and Design of Algorithms
echo ============================================================
echo.

if not exist "backend\.venv\Scripts\python.exe" (
    echo [ERROR] Python virtual environment not found at backend\.venv
    echo Please follow README.md setup instructions first.
    pause
    exit /b 1
)

echo [1/2] Starting FastAPI Backend on http://127.0.0.1:8001 ...
start "PathFinder Backend (FastAPI)" cmd /k "cd /d "%~dp0backend" && .venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8001 --reload"

echo [2/2] Starting React Frontend on http://localhost:5173 ...
start "PathFinder Frontend (Vite)" cmd /k "cd /d "%~dp0frontend" && npm.cmd run dev"

echo.
echo Both servers are starting in separate windows.
echo Open http://localhost:5173 in your browser once ready.
pause
