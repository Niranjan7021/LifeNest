@echo off
REM One-time setup for LifeNest on Windows. Double-click or run:  setup.bat
echo === LifeNest setup ===
cd /d "%~dp0backend"
if not exist venv ( python -m venv venv )
call venv\Scripts\activate
python -m pip install --upgrade pip
pip install -r requirements.txt
if not exist .env ( python make_env.py )
cd /d "%~dp0frontend"
call npm install
echo.
echo Setup finished. Next: run  database\schema.sql  in MySQL Workbench, then start-all.bat
pause
