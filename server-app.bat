@echo off
title Drug App - Central Registry
echo.
echo ========================================
echo       DRUG APP SERVER STARTER
echo ========================================
echo.

:: Change to the project drive
D:

:: Change to the project directory
cd "D:\Drug_app"

:: Check if node_modules exists
if not exist node_modules (
    echo [!] WARNING: node_modules directory not found.
    echo [!] Running npm install...
    call npm install
)

echo [+] Starting the application for Local Network...
node launch.js

echo.
echo [!] Server session ended.
pause
