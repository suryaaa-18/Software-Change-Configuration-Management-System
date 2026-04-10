@echo off
REM Install dependencies using npm
cd /d "%~dp0"
echo Installing dependencies...
npm install --ignore-scripts
echo Dependencies installed successfully!
pause
