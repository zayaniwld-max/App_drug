@echo off
title Drug App Server
echo.
echo ========================================
echo       DRUG APP SERVER STARTER
echo ========================================
echo.

:: Change to the project drive
D:

:: Change to the project directory
cd "D:\Drug_app"

:: Check if node_modules exists, if not, suggest installing dependencies
if not exist node_modules (
    echo [!] WARNING: node_modules directory not found.
    echo [!] You might need to run "npm install" first.
    echo.
)

echo [+] Starting the application...
node launch.js

echo.
echo [!] Server session ended.
pause
