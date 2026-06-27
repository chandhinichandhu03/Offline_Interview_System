#!/bin/bash
echo "Starting Offline AI Coding Interview Assistant..."

# Ensure we're in the right directory
cd "$(dirname "$0")"

# Auto-kill anything already using port 8000 or 5173
echo "Freeing ports 8000 and 5173..."
lsof -ti:8000 | xargs kill -9 2>/dev/null || true
lsof -ti:5173 | xargs kill -9 2>/dev/null || true
sleep 1

# Check if Ollama is running
if ! curl -s http://localhost:11434 > /dev/null; then
  echo "WARNING: Ollama does not seem to be running on port 11434."
  echo "Please start Ollama in another terminal: ollama serve"
  echo "Press Enter to continue anyway, or Ctrl+C to abort."
  read
fi

# Start Backend
echo "Starting Backend API..."
cd backend
source venv/bin/activate
# Run DB initialization just in case
python3 -c "from app.database.db import init_db; init_db()"
# Start FastAPI server in background
uvicorn main:app --reload --port 8000 &
BACKEND_PID=$!
cd ..

# Start Frontend
echo "Starting Frontend..."
cd frontend
npm run dev &
FRONTEND_PID=$!

echo "========================================="
echo "Backend running on http://localhost:8000"
echo "Frontend running on http://localhost:5173"
echo "========================================="
echo "Press Ctrl+C to stop both servers"

# Trap Ctrl+C to kill both servers
trap "kill $BACKEND_PID $FRONTEND_PID" SIGINT

# Wait for both processes
wait $BACKEND_PID
wait $FRONTEND_PID
