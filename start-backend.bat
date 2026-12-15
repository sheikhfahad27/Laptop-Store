@echo off
cd /d "%~dp0backend"
if not exist node_modules call npm install
if not exist .env copy .env.example .env
npm run dev
pause
