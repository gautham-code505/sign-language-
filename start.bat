@echo off
title SignalBridge AI
echo.
echo  ========================================
echo   SignalBridge AI - Starting Server
echo  ========================================
echo.

cd /d "%~dp0"

if not exist ".venv\Scripts\python.exe" (
    echo Creating virtual environment...
    python -m venv .venv
    echo Installing dependencies...
    .venv\Scripts\pip install -r backend\requirements.txt
)

echo Starting server at http://127.0.0.1:8000
echo.
.venv\Scripts\python.exe -m uvicorn backend.main:app --reload --host 0.0.0.0 --port 8000
