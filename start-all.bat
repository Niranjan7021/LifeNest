@echo off
REM Opens the backend and frontend in two windows, then opens the browser.
start "LifeNest Backend" cmd /k "%~dp0start-backend.bat"
start "LifeNest Frontend" cmd /k "%~dp0start-frontend.bat"
timeout /t 6 >nul
start http://localhost:5173
