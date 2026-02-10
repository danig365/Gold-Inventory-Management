@echo off
echo ========================================
echo Haroon Gold Smith Ledger - Windows Build
echo ========================================
echo.

REM Check if Node.js is installed
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo ERROR: Node.js is not installed!
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

echo Node.js version:
node --version
echo.

REM Install dependencies
echo Installing dependencies...
call npm install
if %errorlevel% neq 0 (
    echo ERROR: Failed to install dependencies
    pause
    exit /b 1
)

echo.
echo Rebuilding native modules for Electron...
call npm run rebuild
if %errorlevel% neq 0 (
    echo WARNING: Rebuild had issues, continuing anyway...
)

echo.
echo Creating Windows executable...
call npm run make
if %errorlevel% neq 0 (
    echo ERROR: Build failed!
    pause
    exit /b 1
)

echo.
echo ========================================
echo BUILD SUCCESSFUL!
echo ========================================
echo.
echo Your installer is located in:
echo   out\make\squirrel.windows\x64\
echo.
echo Look for: HaroonGoldSmith-1.0.0-setup.exe
echo.
pause
