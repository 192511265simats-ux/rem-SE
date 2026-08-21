@echo off
title Rural Entrepreneurship Marketplace (SDG 8)
echo ===================================================================
echo 🌾 RURAL ENTREPRENEURSHIP MARKETPLACE (SDG 8)
echo Empowering Rural Entrepreneurs. Connecting Communities.
echo ===================================================================

set "PATH=%LOCALAPPDATA%\Programs\nodejs;%PATH%"

echo [1/2] Starting Backend API on http://localhost:5000...
start "Rural Marketplace - Backend API" cmd /k "cd /d %~dp0backend && set PATH=%LOCALAPPDATA%\Programs\nodejs;%PATH% && node src/server.js"

timeout /t 3 /nobreak >nul

echo [2/2] Starting Frontend App on http://localhost:5173...
start "Rural Marketplace - Frontend Web" cmd /k "cd /d %~dp0frontend && set PATH=%LOCALAPPDATA%\Programs\nodejs;%PATH% && npm run dev"

echo.
echo ===================================================================
echo Application successfully launched!
echo - Web App: http://localhost:5173
echo - API Docs: http://localhost:5000/api/health
echo ===================================================================
pause
