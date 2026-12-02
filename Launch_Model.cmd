@echo off
rem Opens the Teleportation Lab in your default browser. No Python needed.
cd /d "%~dp0"
if not exist "frontend\index.html" (
    echo Extract the entire ZIP first, then run Launch_Model.cmd inside the extracted folder.
    pause
    exit /b 1
)
start "" "frontend\index.html"
