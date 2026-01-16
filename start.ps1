# Expense Tracker - Startup Script
# This script starts both the Node.js backend (Firebase) and React frontend

Write-Host ">> Starting Expense Tracker Application..." -ForegroundColor Cyan
Write-Host ""

Write-Host ">> Starting Node.js Backend (Firebase) on http://localhost:5000..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PWD'; npm run server; Write-Host 'Node.js Backend stopped' -ForegroundColor Red"

# Wait a moment for backend to start
Start-Sleep -Seconds 3

Write-Host ">> Starting React Frontend on http://localhost:3000..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PWD\client'; npm start; Write-Host 'React Frontend stopped' -ForegroundColor Red"

Write-Host ""
Write-Host "[SUCCESS] Application is starting!" -ForegroundColor Green
Write-Host ""
Write-Host "* Backend API: http://localhost:5000/api" -ForegroundColor Yellow
Write-Host "* Frontend UI: http://localhost:3000" -ForegroundColor Yellow
Write-Host ""
Write-Host "Database: Firebase Firestore" -ForegroundColor Cyan
Write-Host ""
Write-Host "Note: Make sure Firebase is configured (see FIREBASE_SETUP.md)" -ForegroundColor Yellow
Write-Host ""
Write-Host "Press Ctrl+C in the terminal windows to stop the servers." -ForegroundColor Gray
