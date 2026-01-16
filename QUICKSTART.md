# 🚀 Expense Tracker - Quick Start Guide

## Prerequisites
- ✅ PHP 7.4+ installed
- ✅ MySQL 8.0 running (password: 2003)
- ✅ Node.js installed
- ✅ Database created

## Quick Start

### Option 1: Start Everything (Easiest)
```powershell
.\start.ps1
```
This will start both PHP backend and React frontend automatically.

### Option 2: Start Separately
```powershell
# Terminal 1 - PHP Backend
.\start-backend.ps1

# Terminal 2 - React Frontend
.\start-frontend.ps1
```

### Option 3: Manual Start
```powershell
# Terminal 1 - PHP Backend
cd server-php
php -S localhost:8000

# Terminal 2 - React Frontend
cd client
npm start
```

## Access the Application
- 🌐 Frontend: http://localhost:3000
- 🔌 Backend API: http://localhost:8000/api

## Default Login
- **Email:** user@expense-tracker.com
- **Password:** any password (demo mode)

## API Endpoints
All endpoints require JWT authentication (except login/register):
```
POST   /api/auth/login
POST   /api/auth/register
GET    /api/auth/me
PUT    /api/auth/profile

GET    /api/transactions
POST   /api/transactions
PUT    /api/transactions/{id}
DELETE /api/transactions/{id}

GET    /api/categories
POST   /api/categories
PUT    /api/categories/{id}
DELETE /api/categories/{id}

GET    /api/accounts
POST   /api/accounts
PUT    /api/accounts/{id}
DELETE /api/accounts/{id}

GET    /api/budgets
POST   /api/budgets
PUT    /api/budgets/{id}
DELETE /api/budgets/{id}

GET    /api/analytics/summary
GET    /api/analytics/trends
```

## Configuration
- **Backend:** server-php/config/database.php (MySQL credentials)
- **Frontend:** client/src/utils/api.js (API URL)

## Troubleshooting

### Port Already in Use
```powershell
# Kill process on port 8000
Stop-Process -Id (Get-NetTCPConnection -LocalPort 8000).OwningProcess -Force

# Kill process on port 3000
Stop-Process -Id (Get-NetTCPConnection -LocalPort 3000).OwningProcess -Force
```

### MySQL Connection Error
- Check MySQL service is running: `Get-Service MySQL80`
- Start MySQL: `Start-Service MySQL80`
- Verify password in server-php/config/database.php

### Database Tables Missing
```powershell
# Run setup script
cd "C:\Program Files\MySQL\MySQL Server 8.0\bin"
.\mysql.exe -u root -p2003 expense_tracker < "C:\Users\ranas\Desktop\Tharindu\Expense Tracker\setup_database.sql"
```

## Tech Stack
- **Backend:** PHP 7.4+ with PDO
- **Frontend:** React 18 with Tailwind CSS
- **Database:** MySQL 8.0
- **Auth:** JWT tokens
