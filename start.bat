@echo off
echo Starting Offline AI Coding Interview Assistant...

cd /d "%~dp0"

echo WARNING: Please ensure Ollama is running (ollama serve).
pause

echo Starting Backend API...
start "Backend API" cmd /k "cd backend && ""%USERPROFILE%\ois_venv\Scripts\python.exe"" -c ""from app.database.db import init_db; init_db()"" && ""%USERPROFILE%\ois_venv\Scripts\uvicorn.exe"" main:app --reload --host 127.0.0.1 --port 8000"

echo Starting Frontend...
start "Frontend UI" cmd /k "cd frontend && npm run dev"

echo Both servers started in separate windows.
echo Backend: http://localhost:8000
echo Frontend: http://localhost:5173
pause
