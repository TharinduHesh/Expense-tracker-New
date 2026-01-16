@echo off
echo Testing PHP Backend Endpoints...
echo.

echo [1] Testing Login...
curl -X POST http://localhost:8000/api/auth/login -H "Content-Type: application/json" -d "{\"email\":\"user@expense-tracker.com\",\"password\":\"test\"}"
echo.
echo.

echo [2] Getting token and testing categories...
for /f "tokens=*" %%a in ('curl -s -X POST http://localhost:8000/api/auth/login -H "Content-Type: application/json" -d "{\"email\":\"user@expense-tracker.com\",\"password\":\"test\"}" ^| jq -r .data.token') do set TOKEN=%%a
curl -H "Authorization: Bearer %TOKEN%" http://localhost:8000/api/categories
echo.
echo.

echo Done!
pause
