#!/bin/bash

# SCCMS Installation & Setup Script for Linux/Mac
# This script will install and start the SCCMS application

echo ""
echo "============================================"
echo "SCCMS - Installation & Startup Script"
echo "============================================"
echo ""

# Check if Node.js is installed
echo "Checking for Node.js..."
if ! command -v node &> /dev/null; then
    echo "[ERROR] Node.js is not installed"
    echo "Please download and install Node.js from https://nodejs.org/"
    echo "Or use: brew install node (Mac) or apt-get install nodejs (Linux)"
    exit 1
fi

echo "[OK] Node.js is installed:"
node --version
echo ""

# Navigate to backend directory
cd backend || exit 1
echo "Navigating to backend directory..."
echo "Current directory: $(pwd)"
echo ""

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "Installing dependencies... This may take a few minutes..."
    echo ""
    npm install
    if [ $? -ne 0 ]; then
        echo "[ERROR] npm install failed!"
        exit 1
    fi
    echo "[OK] Dependencies installed successfully"
    echo ""
else
    echo "[OK] Dependencies already installed"
    echo ""
fi

# Check if port 5000 is available
echo "Checking if port 5000 is available..."
if lsof -i :5000 &> /dev/null; then
    echo "[WARNING] Port 5000 is already in use"
    echo "Please close other applications using this port"
    echo "Or modify the PORT in server.js"
    exit 1
fi
echo "[OK] Port 5000 is available"
echo ""

# Start the server
echo "============================================"
echo "Starting SCCMS Backend Server..."
echo "============================================"
echo ""
echo "The server will start on http://localhost:5000"
echo ""
echo "Press Ctrl+C to stop the server"
echo ""
sleep 3
npm start
