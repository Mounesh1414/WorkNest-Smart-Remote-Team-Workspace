@echo off
echo Starting WorkNest...
echo.

REM Start Backend
echo Installing backend dependencies...
cd server
if not exist node_modules (
    call npm install
)

if not exist .env (
    echo Creating .env file from .env.example...
    copy .env.example .env
)

echo Starting backend server...
start cmd /k "npm run dev"

REM Wait a bit for backend to start
timeout /t 3

REM Start Frontend
echo Installing frontend dependencies...
cd ..\client
if not exist node_modules (
    call npm install
)

echo Starting frontend...
start cmd /k "npm run dev"

echo.
echo WorkNest is starting!
echo Backend: http://localhost:5000
echo Frontend: http://localhost:5173
echo.
pause
