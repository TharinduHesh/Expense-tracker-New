# Test PHP Backend API
Write-Host "Testing PHP Backend..." -ForegroundColor Cyan
Write-Host ""

# Test 1: Login
Write-Host "[1] Testing Login..." -ForegroundColor Yellow
try {
    $loginResponse = Invoke-RestMethod -Uri "http://localhost:8000/api/auth/login" `
        -Method Post `
        -ContentType "application/json" `
        -Body '{"email":"user@expense-tracker.com","password":"test"}'
    
    Write-Host "[OK] Login successful!" -ForegroundColor Green
    $token = $loginResponse.data.token
    Write-Host "Token: $($token.Substring(0,20))..." -ForegroundColor Gray
} catch {
    Write-Host "[ERROR] Login failed: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "Make sure PHP backend is running on port 8000" -ForegroundColor Yellow
    exit 1
}

Write-Host ""

# Test 2: Get Categories
Write-Host "[2] Testing Categories..." -ForegroundColor Yellow
try {
    $headers = @{
        "Authorization" = "Bearer $token"
        "Content-Type" = "application/json"
    }
    $categories = Invoke-RestMethod -Uri "http://localhost:8000/api/categories" `
        -Method Get `
        -Headers $headers
    
    Write-Host "[OK] Found $($categories.data.Count) categories" -ForegroundColor Green
    $categories.data | Format-Table -Property name, type, color
} catch {
    Write-Host "[ERROR] Failed to get categories: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host ""

# Test 3: Get Accounts
Write-Host "[3] Testing Accounts..." -ForegroundColor Yellow
try {
    $accounts = Invoke-RestMethod -Uri "http://localhost:8000/api/accounts" `
        -Method Get `
        -Headers $headers
    
    Write-Host "[OK] Found $($accounts.data.Count) accounts" -ForegroundColor Green
    $accounts.data | Format-Table -Property name, type, balance
} catch {
    Write-Host "[ERROR] Failed to get accounts: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host ""

# Test 4: Get Transactions
Write-Host "[4] Testing Transactions..." -ForegroundColor Yellow
try {
    $transactions = Invoke-RestMethod -Uri "http://localhost:8000/api/transactions" `
        -Method Get `
        -Headers $headers
    
    Write-Host "[OK] Found $($transactions.data.Count) transactions" -ForegroundColor Green
} catch {
    Write-Host "[ERROR] Failed to get transactions: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host ""
Write-Host "Testing complete!" -ForegroundColor Green
