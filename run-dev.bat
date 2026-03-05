@echo off
title ANON-IRAN Dev Mode
color 0C
echo.
echo  ============================================
echo   ANON-IRAN - Development Mode
echo  ============================================
echo.
echo [1/2] Installing dependencies (first run only)...
call npm install
echo.
echo [2/2] Starting ANON-IRAN...
echo       Press Ctrl+C to stop.
echo.
call npm start
