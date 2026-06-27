@echo off
echo Starting Offline AI Coding Interview Assistant...

cd /d "%~dp0"

echo WARNING: Please ensure Ollama is running (ollama serve).
pause

echo Starting Backend API...
start "Backend API" cmd /k "cd backend && call venv\Scripts\activate.bat && python -c ""from app.database.db import init_db; init_db()"" && uvicorn main:app --reload --port 8000"

echo Starting Frontend...
start "Frontend UI" cmd /k "cd frontend && npm run dev"

echo Both servers started in separate windows.
echo Backend: http://localhost:8000
echo Frontend: http://localhost:5173
pause
