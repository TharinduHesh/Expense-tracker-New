# Quick Start Commands

# 1. Install all dependencies
Write-Host "📦 Installing dependencies..." -ForegroundColor Cyan
npm install
Set-Location client
npm install
Set-Location ..

# 2. Create .env file if it doesn't exist
if (-not (Test-Path .env)) {
    Write-Host "📝 Creating .env file..." -ForegroundColor Cyan
    Copy-Item .env.example .env
    Write-Host "⚠️  Please update .env with your MongoDB URI and other settings!" -ForegroundColor Yellow
} else {
    Write-Host "✅ .env file already exists" -ForegroundColor Green
}

# 3. Seed default categories
Write-Host "`n🌱 Seeding default categories..." -ForegroundColor Cyan
npm run seed

# 4. Start the application
Write-Host "`n🚀 Starting the application..." -ForegroundColor Green
Write-Host "Frontend: http://localhost:3000" -ForegroundColor Cyan
Write-Host "Backend:  http://localhost:5000" -ForegroundColor Cyan
Write-Host "`nPress Ctrl+C to stop`n" -ForegroundColor Yellow

npm run dev
