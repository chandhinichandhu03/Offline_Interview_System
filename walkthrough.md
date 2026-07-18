# Setup and Fix Walkthrough

We resolved the issues preventing the Offline AI Coding Interview Assistant from starting, registering users, or logging in.

## Changes Made

### 1. Frontend Setup
- Ran `npm install` in the [frontend](file:///c:/Users/chand/OneDrive/Desktop/Projects/Offline_Interview_System/frontend) directory. Node modules were missing, which was causing the frontend start script to fail immediately.

### 2. Backend Setup & Virtual Environment (Long Path Fix)
- Created a Python virtual environment at a short path: `C:\Users\chand\ois_venv` (linked via `%USERPROFILE%\ois_venv`).
  - **Why**: Windows has a default file path limit of 260 characters (`MAX_PATH`). Deep learning packages like PyTorch (`torch`) have deeply nested directories which exceeded the limit when placed inside the project folder (`backend\venv`), resulting in `OSError [WinError 206]`. Putting the virtual environment under the user's home folder keeps the path short enough to avoid this issue.
- Installed all python packages listed in `requirements.txt` into the new virtual environment.
- Installed missing dependencies that were being used in code but not specified in `requirements.txt`:
  - `email-validator` (required by Pydantic's `EmailStr`)
  - `argon2-cffi` (required by password hashing functions)
- Successfully ran database initialization (`init_db`).

### 3. Local LLM Configuration (Ollama)
- Updated [backend/.env](file:///c:/Users/chand/OneDrive/Desktop/Projects/Offline_Interview_System/backend/.env) to use `llama2` instead of `mistral`.
  - **Why**: Your Ollama server already had the `llama2:latest` model fully downloaded. The default `mistral` model was not installed and would have taken ~14 hours to pull given the slow connection speed.

### 4. Start Script Correction
- Updated [start.bat](file:///c:/Users/chand/OneDrive/Desktop/Projects/Offline_Interview_System/start.bat) to activate the virtual environment using the correct `%USERPROFILE%\ois_venv` path and run the backend server directly without relying on `activate.bat`.

### 5. Authentication & CORS Issues (Fixing Registration and Login)
- Updated the CORS middleware in [backend/main.py](file:///c:/Users/chand/OneDrive/Desktop/Projects/Offline_Interview_System/backend/main.py) to set `allow_credentials=False`.
  - **Why**: The API uses stateless JWT bearer headers (`Authorization`) for user sessions rather than browser cookies (credentials). According to the CORS specifications, when `allow_credentials` is set to `True`, the wildcard origin `["*"]` is invalid, which caused modern browsers (Chrome, Edge, etc.) to block requests with a CORS error. The blocked network requests resulted in generic `'Registration failed'` and `'Invalid username or password'` error messages on the frontend. Setting `allow_credentials=False` permits wildcard origins, allowing frontend-backend communication to succeed on any local interface/port.

### 6. Localhost IPv6 vs IPv4 Resolution Mismatch Fix
- Updated [frontend/src/services/api.js](file:///c:/Users/chand/OneDrive/Desktop/Projects/Offline_Interview_System/frontend/src/services/api.js) to set `baseURL` to `http://127.0.0.1:8000/api` instead of `http://localhost:8000/api`.
- Updated [start.bat](file:///c:/Users/chand/OneDrive/Desktop/Projects/Offline_Interview_System/start.bat) to bind uvicorn explicitly to `--host 127.0.0.1`.
  - **Why**: In modern Windows setups, `localhost` resolves by default to the IPv6 loopback address `::1`. If the backend runs on `127.0.0.1` (IPv4) while the browser tries to connect to `localhost` (which resolves to `::1`), the connection fails with a network/CORS error. Setting both to use the explicit IPv4 loopback `127.0.0.1` ensures they always match and connect successfully.

## Verification

Both servers were tested and boot up successfully:
1. **Backend**: Boots up successfully using the new virtual environment and database:
   ```
   INFO:     Started server process [30676]
   INFO:     Waiting for application startup.
   INFO:     Application startup complete.
   INFO:     Uvicorn running on http://127.0.0.1:8000
   ```
2. **Frontend**: Vite server boots up successfully:
   ```
     VITE v8.0.16  ready in 530 ms

     ➜  Local:   http://localhost:5173/
   ```
3. **Registration & Login APIs**: Successfully tested registration and login requests:
   - Registration returned `201 Created`
   - Login returned `200 OK` with a valid JWT access token
