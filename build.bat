@echo off
title ANON-IRAN Build Script
color 0C

echo.
echo  ============================================
echo   ANON-IRAN v2.5.0 - Electron Build Script
echo  ============================================
echo.

:: Check Node.js
where node >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Node.js not found. Download from https://nodejs.org
    pause
    exit /b 1
)

for /f "tokens=1" %%v in ('node --version') do set NODE_VER=%%v
echo [OK] Node.js found: %NODE_VER%

:: Check npm
where npm >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] npm not found.
    pause
    exit /b 1
)

echo [OK] npm found
echo.
echo [1/4] Installing dependencies...
call npm install
if %errorlevel% neq 0 (
    echo [ERROR] npm install failed
    pause
    exit /b 1
)

echo.
echo [2/4] Building ANON-IRAN for Windows x64...
call npm run build
if %errorlevel% neq 0 (
    echo [ERROR] Build failed. Check output above.
    pause
    exit /b 1
)

echo.
echo [3/4] Build complete!
echo.
echo  Output files in .\dist\
echo  - ANON-IRAN Setup 2.5.0.exe    (Installer)
echo  - ANON-IRAN-Portable-2.5.0.exe (Portable)
echo.

:: Open dist folder
echo [4/4] Opening output folder...
start "" "%~dp0dist"

echo.
echo  ============================================
echo   ANON-IRAN built successfully!
echo  ============================================
echo.
pause
