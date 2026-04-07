@echo off
REM SCCMS Installation & Setup Script for Windows
REM This script will install and start the SCCMS application

echo.
echo ============================================
echo SCCMS - Installation & Startup Script
echo ============================================
echo.

REM Check if Node.js is installed
echo Checking for Node.js...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is not installed or not in PATH
    echo Please download and install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

echo [OK] Node.js is installed: 
node --version
echo.

REM Navigate to backend directory
cd backend
echo Navigating to backend directory...
echo Current directory: %cd%
echo.

REM Check if node_modules exists
if not exist "node_modules" (
    echo Installing dependencies... This may take a few minutes...
    echo.
    call npm install
    if %errorlevel% neq 0 (
        echo [ERROR] npm install failed!
        pause
        exit /b 1
    )
    echo [OK] Dependencies installed successfully
    echo.
) else (
    echo [OK] Dependencies already installed
    echo.
)

REM Check if port 5000 is available
echo Checking if port 5000 is available...
netstat -ano | findstr :5000 >nul
if %errorlevel% equ 0 (
    echo [WARNING] Port 5000 is already in use
    echo Please close other applications using this port
    echo Or modify the PORT in server.js
    pause
    exit /b 1
)
echo [OK] Port 5000 is available
echo.

REM Start the server
echo ============================================
echo Starting SCCMS Backend Server...
echo ============================================
echo.
echo The server will start on http://localhost:5000
echo.
echo Press Ctrl+C to stop the server
echo.
timeout /t 3
npm start

pause
