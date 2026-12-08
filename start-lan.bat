@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo Dang khoi dong may chu Co Tuong LAN...
node server.js
pause
